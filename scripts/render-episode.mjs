import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const remotionDir = path.join(rootDir, 'engine', 'remotion');

const args = process.argv.slice(2);
const epIdx = args.indexOf('--episode');
const episodeId = epIdx !== -1 ? args[epIdx + 1] : null;
if (!episodeId) {
  console.error('Usage: node scripts/render-episode.mjs --episode <episode-id>');
  process.exit(1);
}

// 1. Hard Pre-Render Gate: enforce >= 45% real/AI images & no missing media files
execFileSync(
  process.execPath,
  [path.join(rootDir, 'scripts', 'validate-storyboard-visuals.mjs'), '--episode', episodeId],
  { stdio: 'inherit' }
);

const epDir = path.join(rootDir, 'episodes', episodeId);
const shotsDir = path.join(epDir, 'output', 'shots');
fs.mkdirSync(shotsDir, { recursive: true });

const storyboard = JSON.parse(fs.readFileSync(path.join(epDir, 'storyboard', 'storyboard.json'), 'utf8'));
const timestamps = JSON.parse(fs.readFileSync(path.join(epDir, 'narration', 'timestamps.json'), 'utf8'));

const requireFromRemotion = createRequire(path.join(remotionDir, 'package.json'));
const { bundle } = requireFromRemotion('@remotion/bundler');
const { renderMedia, selectComposition } = requireFromRemotion('@remotion/renderer');

const FPS = 30;
const CHROME_PATH =
  process.env.CHROME_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const timingByShot = new Map(timestamps.shots.map((s) => [s.shotNumber, s]));
const rawShots = storyboard.shots || storyboard.scenes || [];

console.log(`Bundling Remotion DocumentaryEpisode-16x9 for ${episodeId}...`);
const serveUrl = await bundle({
  entryPoint: path.join(remotionDir, 'src', 'index.ts'),
});

const fullShotFiles = [];

for (const shot of rawShots) {
  const num = shot.shotNumber || shot.sceneNumber;
  const ts = timingByShot.get(num);
  if (!ts) throw new Error(`Missing timestamp for shot ${num}`);

  const numStr = String(num).padStart(2, '0');
  const animMp4 = path.join(shotsDir, `shot_${numStr}_anim.mp4`);
  const holdMp4 = path.join(shotsDir, `shot_${numStr}_hold.mp4`);
  const lastPng = path.join(shotsDir, `shot_${numStr}_last.png`);
  const fullMp4 = path.join(shotsDir, `shot_${numStr}_full.mp4`);
  fullShotFiles.push(fullMp4);

  if (fs.existsSync(fullMp4) && fs.statSync(fullMp4).size > 20000) {
    console.log(`Shot ${numStr}/${rawShots.length} cached, skipping.`);
    continue;
  }

  const totalFrames = Math.max(60, Math.round(ts.durationSec * FPS));
  const animSec = shot.visualType === 'studio_photo_edit' || shot.visualType === 'premade_image' ? 5.0 : 3.5;
  const animFrames = Math.min(totalFrames, Math.round(animSec * FPS));
  const holdFrames = Math.max(0, totalFrames - animFrames);

  const normalizedScene = {
    sceneNumber: num,
    chapterTitle: shot.chapterTitle,
    narration: shot.narration || '',
    visualType: shot.visualType,
    cameraMovement: shot.cameraMovement || 'ken_burns_in',
    transition: 'editorial_cut',
    onScreenText: shot.onScreenText,
    sourceCitation: shot.sourceCitation || shot.evidenceRef,
    durationInSeconds: animFrames / FPS,
    studioPhotoData: shot.studioPhotoData || (shot.visualType === 'studio_photo_edit' || shot.visualType === 'premade_image' ? shot.sceneData : undefined),
    mapData: shot.mapData || (shot.visualType === 'map' ? shot.sceneData : undefined),
    timelineData: shot.timelineData || (shot.visualType === 'timeline' ? shot.sceneData : undefined),
    chartData: shot.chartData || (shot.visualType === 'chart' ? shot.sceneData : undefined),
    kineticData: shot.kineticData || (shot.visualType === 'kinetic_type' ? shot.sceneData : undefined),
    parallaxData: shot.parallaxData || (shot.visualType === 'parallax_illustration' ? shot.sceneData : undefined),
    characterData: shot.characterData || (shot.visualType === 'character_scene' ? shot.sceneData : undefined),
  };

  const inputProps = {
    episodeId,
    title: storyboard.title || episodeId,
    category: storyboard.category || 'Documentary',
    format: 'long_form',
    fps: FPS,
    showSubtitles: false,
    scenes: [normalizedScene],
  };

  const composition = await selectComposition({
    serveUrl,
    id: 'DocumentaryEpisode-16x9',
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

  if (holdFrames === 0) {
    fs.copyFileSync(animMp4, fullMp4);
  } else {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-sseof', '-0.1', '-i', animMp4, '-vframes', '1', lastPng]);
    const isZoomOut = normalizedScene.studioPhotoData?.editStyle === 'closeup_zoom_out_reveal' || shot.cameraMovement === 'ken_burns_out';
    const zoomExpr = isZoomOut
      ? `max(1.0,1.08-0.08*on/${holdFrames})`
      : `min(1.08,1.0+0.08*on/${holdFrames})`;
    const xExpr = num % 2 === 0 ? `(iw-iw/zoom)*on/${holdFrames}` : `(iw-iw/zoom)*(1-on/${holdFrames})`;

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
  }
  console.log(`Rendered shot ${numStr}/${rawShots.length} [${shot.visualType}]`);
}

const masterList = path.join(epDir, 'output', 'all_shots_concat.txt');
fs.writeFileSync(
  masterList,
  fullShotFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n',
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
    avDriftMs <= 350 &&
    blackLines.length === 0,
  episodeId,
  finalMp4,
  video: { codec: vStream?.codec_name, width: vStream?.width, height: vStream?.height, fps: vStream?.r_frame_rate, durationSec: Number(vDur.toFixed(2)) },
  audio: { codec: aStream?.codec_name, sampleRate: Number(aStream?.sample_rate), channels: aStream?.channels, durationSec: Number(aDur.toFixed(2)) },
  avDriftMs,
  unintendedBlackSegmentsOver1s: blackLines.length,
};

fs.writeFileSync(path.join(epDir, 'output', 'qc_report.json'), `${JSON.stringify(qcReport, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(qcReport, null, 2));
if (!qcReport.ok) process.exit(1);
