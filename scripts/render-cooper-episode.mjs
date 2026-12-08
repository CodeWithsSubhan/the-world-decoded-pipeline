import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const remotionDir = path.join(rootDir, 'engine', 'remotion');
const epDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper');
const shotsDir = path.join(epDir, 'output', 'shots');
fs.mkdirSync(shotsDir, { recursive: true });

const requireFromRemotion = createRequire(path.join(remotionDir, 'package.json'));
const { bundle } = requireFromRemotion('@remotion/bundler');
const { renderMedia, selectComposition } = requireFromRemotion('@remotion/renderer');

const storyboard = JSON.parse(
  fs.readFileSync(path.join(epDir, 'storyboard', 'storyboard.json'), 'utf8')
);
const timestamps = JSON.parse(
  fs.readFileSync(path.join(epDir, 'narration', 'timestamps.json'), 'utf8')
);

const FPS = 30;
const ANIM_SEC = 3.5; // 105 frames of native 1080p 30fps Remotion animation per shot
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const timingByShot = new Map(timestamps.shots.map((s) => [s.shotNumber, s]));

console.log('Bundling Remotion composition once...');
const serveUrl = await bundle({
  entryPoint: path.join(remotionDir, 'src', 'index.ts'),
});

const shotFinalFiles = [];

for (const shot of storyboard.shots) {
  const ts = timingByShot.get(shot.shotNumber);
  if (!ts) throw new Error(`Missing timestamp for shot ${shot.shotNumber}`);

  const numStr = String(shot.shotNumber).padStart(2, '0');
  const animMp4 = path.join(shotsDir, `shot_${numStr}_anim.mp4`);
  const holdMp4 = path.join(shotsDir, `shot_${numStr}_hold.mp4`);
  const lastPng = path.join(shotsDir, `shot_${numStr}_last.png`);
  const fullMp4 = path.join(shotsDir, `shot_${numStr}_full.mp4`);
  shotFinalFiles.push(fullMp4);

  if (fs.existsSync(fullMp4) && fs.statSync(fullMp4).size > 20000) {
    console.log(`Shot ${numStr}/30 cached, skipping.`);
    continue;
  }

  const totalFrames = Math.max(60, Math.round(ts.durationSec * FPS));
  const animFrames = Math.min(totalFrames, Math.round(ANIM_SEC * FPS));
  const holdFrames = Math.max(0, totalFrames - animFrames);

  // 1. Render native 1920x1080 30fps Remotion entrance & active SVG animation
  const inputProps = {
    fps: FPS,
    shots: [
      {
        shotNumber: shot.shotNumber,
        chapterNumber: shot.chapterNumber,
        chapterTitle: shot.chapterTitle,
        visualType: shot.visualType,
        cameraMovement: 'static_parallax',
        transition: 'editorial_cut',
        onScreenText: shot.onScreenText,
        evidenceRef: shot.evidenceRef,
        durationInSeconds: animFrames / FPS,
        sceneData: shot.sceneData,
      },
    ],
  };

  const composition = await selectComposition({
    serveUrl,
    id: 'CooperDocumentary-16x9',
    inputProps,
    browserExecutable: CHROME_PATH,
  });

  if (!fs.existsSync(animMp4) || fs.statSync(animMp4).size < 10000) {
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      pixelFormat: 'yuv420p',
      crf: 18,
      imageFormat: 'jpeg',
      jpegQuality: 88,
      outputLocation: animMp4,
      inputProps,
      concurrency: 6,
      browserExecutable: CHROME_PATH,
    });
  }

  if (holdFrames === 0) {
    fs.copyFileSync(animMp4, fullMp4);
  } else {
    // 2. Extract exact final settled 1920x1080 frame from Remotion animation
    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-sseof', '-0.1',
      '-i', animMp4,
      '-vframes', '1',
      lastPng,
    ]);

    // 3. Apply smooth 30fps editorial Ken Burns / pan camera drift across holdFrames
    const zoomExpr =
      shot.cameraMovement === 'ken_burns_out'
        ? `max(1.0,1.06-0.06*on/${holdFrames})`
        : `min(1.06,1.0+0.06*on/${holdFrames})`;
    const xExpr =
      shot.cameraMovement === 'pan_left'
        ? `(iw-iw/zoom)*on/${holdFrames}`
        : shot.cameraMovement === 'pan_right'
        ? `(iw-iw/zoom)*(1-on/${holdFrames})`
        : `(iw-iw/zoom)/2`;

    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-loop', '1', '-i', lastPng,
      '-vf', `zoompan=z='${zoomExpr}':x='${xExpr}':y='(ih-ih/zoom)/2':d=${holdFrames}:s=1920x1080:fps=${FPS},format=yuv420p`,
      '-frames:v', String(holdFrames),
      '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      holdMp4,
    ]);

    // 4. Seamlessly join Remotion animation + smooth camera drift + gentle fade-in/out
    const fadeOutStart = Math.max(0.5, (totalFrames / FPS) - 0.35);
    const listFile = path.join(shotsDir, `shot_${numStr}_list.txt`);
    fs.writeFileSync(
      listFile,
      `file '${animMp4.replace(/\\/g, '/')}'\nfile '${holdMp4.replace(/\\/g, '/')}'\n`,
      'utf8'
    );
    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-f', 'concat', '-safe', '0', '-i', listFile,
      '-vf', `fade=t=in:st=0:d=0.35,fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.35`,
      '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      fullMp4,
    ]);
  }
  console.log(`Shot ${numStr}/30 complete (${(totalFrames / FPS).toFixed(2)}s, ${animFrames} Remotion + ${holdFrames} camera frames)`);
}

// Concatenate all 30 shots losslessly
const masterList = path.join(epDir, 'output', 'all_shots_concat.txt');
fs.writeFileSync(
  masterList,
  shotFinalFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n',
  'utf8'
);

const rawVideo = path.join(epDir, 'output', 'raw_video.mp4');
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-f', 'concat', '-safe', '0', '-i', masterList,
  '-c', 'copy',
  rawVideo,
]);

// Mux video + broadcast-normalized master_mix.wav -> final H.264/AAC MP4
const audioMixPath = path.join(epDir, 'narration', 'master_mix.wav');
const finalMp4 = path.join(epDir, 'output', 'episode.mp4');
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-i', rawVideo,
  '-i', audioMixPath,
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
  '-movflags', '+faststart',
  '-shortest',
  finalMp4,
]);

// Automated Quality Assurance
const probe = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', finalMp4], {
    encoding: 'utf8',
  })
);
const vStream = probe.streams.find((s) => s.codec_type === 'video');
const aStream = probe.streams.find((s) => s.codec_type === 'audio');
const vDur = Number(vStream?.duration || probe.format.duration);
const aDur = Number(aStream?.duration || probe.format.duration);
const avDriftMs = Math.round(Math.abs(vDur - aDur) * 1000);

// Black frame scan via ffmpeg blackdetect (flag unintended black > 1.0s)
let blackDetections = [];
try {
  execFileSync('ffmpeg', ['-i', finalMp4, '-vf', 'blackdetect=d=1.0:pix_th=0.05', '-an', '-f', 'null', '-'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
} catch (e) {
  const stderr = e.stderr?.toString('utf8') || '';
  blackDetections = stderr.split(/\r?\n/).filter((l) => l.includes('black_start'));
}

const thumbPath = path.join(epDir, 'thumbnail', 'thumbnail.jpg');
const thumbProbe = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', thumbPath], {
    encoding: 'utf8',
  })
);
const srtPath = path.join(epDir, 'subtitles', 'episode.srt');
const srtBlocks = fs.readFileSync(srtPath, 'utf8').trim().split(/\r?\n\r?\n/).length;

const qcReport = {
  ok:
    vStream?.codec_name === 'h264' &&
    vStream?.width === 1920 &&
    vStream?.height === 1080 &&
    vStream?.r_frame_rate === '30/1' &&
    aStream?.codec_name === 'aac' &&
    avDriftMs <= 350 &&
    blackDetections.length === 0 &&
    thumbProbe.streams?.[0]?.width === 1280 &&
    thumbProbe.streams?.[0]?.height === 720 &&
    srtBlocks > 50,
  finalMp4,
  fileSizeMB: Number((fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2)),
  video: {
    codec: vStream?.codec_name,
    width: vStream?.width,
    height: vStream?.height,
    fps: vStream?.r_frame_rate,
    durationSec: Number(vDur.toFixed(2)),
    durationMin: Number((vDur / 60).toFixed(2)),
  },
  audio: {
    codec: aStream?.codec_name,
    sampleRate: Number(aStream?.sample_rate),
    channels: aStream?.channels,
    durationSec: Number(aDur.toFixed(2)),
  },
  avDriftMs,
  unintendedBlackSegmentsOver1s: blackDetections.length,
  thumbnail: {
    path: thumbPath,
    width: thumbProbe.streams?.[0]?.width,
    height: thumbProbe.streams?.[0]?.height,
    bytes: fs.statSync(thumbPath).size,
  },
  subtitles: {
    path: srtPath,
    cueCount: srtBlocks,
  },
};

fs.writeFileSync(
  path.join(epDir, 'output', 'qc_report.json'),
  `${JSON.stringify(qcReport, null, 2)}\n`,
  'utf8'
);

console.log(JSON.stringify(qcReport, null, 2));
if (!qcReport.ok) process.exit(1);
