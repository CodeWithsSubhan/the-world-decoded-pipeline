import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const epDir = path.join(rootDir, 'episodes', 'ep-001-db-cooper');
const shotsDir = path.join(epDir, 'output', 'shots');
const timestamps = JSON.parse(
  fs.readFileSync(path.join(epDir, 'narration', 'timestamps.json'), 'utf8')
);

const FPS = 30;
const shotFullFiles = [];

for (const ts of timestamps.shots) {
  const numStr = String(ts.shotNumber).padStart(2, '0');
  const animMp4 = path.join(shotsDir, `shot_${numStr}_anim.mp4`);
  const holdMp4 = path.join(shotsDir, `shot_${numStr}_hold.mp4`);
  const fullMp4 = path.join(shotsDir, `shot_${numStr}_full.mp4`);
  shotFullFiles.push(fullMp4);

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

  const d = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', fullMp4],
      { encoding: 'utf8' }
    ).trim()
  );
  console.log(`Assembled shot ${numStr}/30 -> ${d.toFixed(2)}s (target ${ts.durationSec.toFixed(2)}s)`);
}

const masterList = path.join(epDir, 'output', 'all_shots_concat.txt');
fs.writeFileSync(
  masterList,
  shotFullFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n',
  'utf8'
);

const rawVideo = path.join(epDir, 'output', 'raw_video.mp4');
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-f', 'concat', '-safe', '0', '-i', masterList,
  '-c', 'copy',
  rawVideo,
]);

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

// Automated QA Suite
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

// Scan for unintended black segments >= 1.0s
const blackProc = execFileSync(
  'ffmpeg',
  ['-hide_banner', '-i', finalMp4, '-vf', 'blackdetect=d=1.0:pix_th=0.05', '-an', '-f', 'null', '-'],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
);
// Also grab stderr via powershell/spawnSync if needed
const { spawnSync } = await import('node:child_process');
const bd = spawnSync('ffmpeg', [
  '-hide_banner', '-i', finalMp4, '-vf', 'blackdetect=d=1.0:pix_th=0.05', '-an', '-f', 'null', '-',
], { encoding: 'utf8' });
const blackLines = (bd.stderr || '').split(/\r?\n/).filter((l) => l.includes('black_start'));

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
    vDur >= 540 &&
    vDur <= 750 &&
    avDriftMs <= 350 &&
    blackLines.length === 0 &&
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
  unintendedBlackSegmentsOver1s: blackLines.length,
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
