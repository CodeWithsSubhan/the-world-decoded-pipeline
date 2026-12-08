import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const remotionDir = path.join(rootDir, 'engine', 'remotion');
const epDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper');
const shotsDir = path.join(epDir, 'output', 'shots');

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
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const timingByShot = new Map(timestamps.shots.map((s) => [s.shotNumber, s]));

console.log('Bundling upgraded Studio Remotion composition...');
const serveUrl = await bundle({
  entryPoint: path.join(remotionDir, 'src', 'index.ts'),
});

const upgradedShots = storyboard.shots.filter((s) => s.visualType === 'studio_photo_edit');
console.log(`Re-rendering ${upgradedShots.length} upgraded real-photo studio-edit shots...`);

for (const shot of upgradedShots) {
  const ts = timingByShot.get(shot.shotNumber);
  const numStr = String(shot.shotNumber).padStart(2, '0');
  const animMp4 = path.join(shotsDir, `shot_${numStr}_anim.mp4`);
  const holdMp4 = path.join(shotsDir, `shot_${numStr}_hold.mp4`);
  const lastPng = path.join(shotsDir, `shot_${numStr}_last.png`);
  const fullMp4 = path.join(shotsDir, `shot_${numStr}_full.mp4`);

  const totalFrames = Math.max(60, Math.round(ts.durationSec * FPS));
  // Render 5.0 seconds (150 frames) of full multi-cut studio animation (wide -> close-up cut -> zoom-out)
  const animFrames = Math.min(totalFrames, Math.round(5.0 * FPS));
  const holdFrames = Math.max(0, totalFrames - animFrames);

  const inputProps = {
    fps: FPS,
    shots: [
      {
        shotNumber: shot.shotNumber,
        chapterNumber: shot.chapterNumber,
        chapterTitle: shot.chapterTitle,
        visualType: 'studio_photo_edit',
        cameraMovement: shot.cameraMovement,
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

  if (holdFrames > 0) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-sseof', '-0.1', '-i', animMp4, '-vframes', '1', lastPng]);

    // Smooth alternating close-up zoom-in / zoom-out camera drift across remainder of shot
    const isZoomOut = shot.sceneData?.editStyle === 'closeup_zoom_out_reveal';
    const zoomExpr = isZoomOut
      ? `max(1.0,1.08-0.08*on/${holdFrames})`
      : `min(1.08,1.0+0.08*on/${holdFrames})`;
    const xExpr = shot.shotNumber % 2 === 0
      ? `(iw-iw/zoom)*on/${holdFrames}`
      : `(iw-iw/zoom)*(1-on/${holdFrames})`;

    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-loop', '1', '-i', lastPng,
      '-vf', `zoompan=z='${zoomExpr}':x='${xExpr}':y='(ih-ih/zoom)/2':d=${holdFrames}:s=1920x1080:fps=${FPS},format=yuv420p`,
      '-frames:v', String(holdFrames),
      '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      holdMp4,
    ]);

    const fadeOutStart = Math.max(0.5, ts.durationSec - 0.35);
    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-i', animMp4,
      '-i', holdMp4,
      '-filter_complex',
      `[0:v]fps=${FPS},scale=1920:1080,format=yuv420p,setpts=PTS-STARTPTS[v0];` +
        `[1:v]fps=${FPS},scale=1920:1080,format=yuv420p,setpts=PTS-STARTPTS[v1];` +
        `[v0][v1]concat=n=2:v=1:a=0,fade=t=in:st=0:d=0.35,fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.35[v]`,
      '-map', '[v]',
      '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      '-video_track_timescale', '30000',
      '-r', String(FPS),
      fullMp4,
    ]);
  } else {
    fs.copyFileSync(animMp4, fullMp4);
  }

  console.log(`Upgraded studio shot ${numStr}/30 complete (${shot.sceneData.editStyle})`);
}

// Re-concatenate all 30 shots (11 real-photo studio shots + 19 coded motion-graphic shots)
const allFullFiles = timestamps.shots.map((ts) =>
  path.join(shotsDir, `shot_${String(ts.shotNumber).padStart(2, '0')}_full.mp4`)
);
const masterList = path.join(epDir, 'output', 'all_shots_concat.txt');
fs.writeFileSync(
  masterList,
  allFullFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n',
  'utf8'
);

const rawVideo = path.join(epDir, 'output', 'raw_video.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', masterList, '-c', 'copy', rawVideo]);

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

// Extract 3 visual QA frames from the upgraded real-photo studio scenes
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '00:00:24', '-i', finalMp4, '-vframes', '1', path.join(epDir, 'output', 'qa_studio_shot02.jpg')]);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '00:02:35', '-i', finalMp4, '-vframes', '1', path.join(epDir, 'output', 'qa_studio_shot08.jpg')]);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '00:02:55', '-i', finalMp4, '-vframes', '1', path.join(epDir, 'output', 'qa_studio_shot09.jpg')]);

// Full QA verification
const probe = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', finalMp4], { encoding: 'utf8' })
);
const vStream = probe.streams.find((s) => s.codec_type === 'video');
const aStream = probe.streams.find((s) => s.codec_type === 'audio');
const vDur = Number(vStream?.duration || probe.format.duration);
const aDur = Number(aStream?.duration || probe.format.duration);
const avDriftMs = Math.round(Math.abs(vDur - aDur) * 1000);
const bd = spawnSync('ffmpeg', ['-hide_banner', '-i', finalMp4, '-vf', 'blackdetect=d=1.0:pix_th=0.05', '-an', '-f', 'null', '-'], { encoding: 'utf8' });
const blackLines = (bd.stderr || '').split(/\r?\n/).filter((l) => l.includes('black_start'));

const qcReport = {
  ok:
    vStream?.codec_name === 'h264' &&
    vStream?.width === 1920 &&
    vStream?.height === 1080 &&
    vStream?.r_frame_rate === '30/1' &&
    aStream?.codec_name === 'aac' &&
    vDur >= 540 &&
    avDriftMs <= 350 &&
    blackLines.length === 0,
  pipelineMode: 'Hybrid Studio Documentary Edit (Real Archival Photos + Multi-Cut Close-Up/Zoom + Coded Motion Graphics)',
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
  unintendedBlackSegmentsOver1s: blackLines.length,
  realPhotoStudioShots: upgradedShots.length,
  codedMotionGraphicShots: storyboard.shots.length - upgradedShots.length,
};

fs.writeFileSync(path.join(epDir, 'output', 'qc_report.json'), `${JSON.stringify(qcReport, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(qcReport, null, 2));
if (!qcReport.ok) process.exit(1);
