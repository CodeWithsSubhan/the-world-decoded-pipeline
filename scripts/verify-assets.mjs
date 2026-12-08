import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const assetsDir = path.join(rootDir, 'assets');

function validateSvgFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  const size = Buffer.byteLength(raw, 'utf8');
  const ok = raw.startsWith('<svg') && raw.endsWith('</svg>') && size > 100;
  return { file: path.basename(filePath), bytes: size, ok };
}

function validateAudioFile(filePath) {
  const stat = fs.statSync(filePath);
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels,duration', '-of', 'json', filePath],
    { encoding: 'utf8' }
  );
  const parsed = JSON.parse(out);
  const stream = parsed.streams?.[0];
  return {
    file: path.basename(filePath),
    bytes: stat.size,
    codec: stream?.codec_name,
    sampleRate: Number(stream?.sample_rate),
    channels: Number(stream?.channels),
    durationSec: Number(Number(stream?.duration || 0).toFixed(2)),
    ok: Boolean(stream && Number(stream.sample_rate) === 48000 && Number(stream.channels) === 2 && stat.size > 1000),
  };
}

// 1. Fonts
const fontManifest = JSON.parse(fs.readFileSync(path.join(assetsDir, 'fonts', 'manifest.json'), 'utf8'));
const fontChecks = fontManifest.families.flatMap((fam) =>
  fam.files.map((f) => {
    const p = path.join(assetsDir, 'fonts', f.file);
    const exists = fs.existsSync(p);
    const bytes = exists ? fs.statSync(p).size : 0;
    return { family: fam.family, file: f.file, bytes, ok: exists && bytes > 5000 };
  })
);

// 2. Music & SFX
const musicManifest = JSON.parse(fs.readFileSync(path.join(assetsDir, 'music', 'manifest.json'), 'utf8'));
const audioChecks = musicManifest.assets.map((a) =>
  validateAudioFile(path.join(assetsDir, 'music', a.file))
);

// 3. Maps
const mapManifest = JSON.parse(fs.readFileSync(path.join(assetsDir, 'maps', 'coordinates.json'), 'utf8'));
const mapChecks = mapManifest.maps.map((m) =>
  validateSvgFile(path.join(assetsDir, 'maps', m.file))
);

// 4. Illustrations
const illManifest = JSON.parse(fs.readFileSync(path.join(assetsDir, 'illustrations', 'manifest.json'), 'utf8'));
const illChecks = illManifest.illustrations.map((i) =>
  validateSvgFile(path.join(assetsDir, 'illustrations', i.file))
);

// 5. Characters
const charManifest = JSON.parse(fs.readFileSync(path.join(assetsDir, 'characters', 'manifest.json'), 'utf8'));
const charChecks = charManifest.characters.map((c) =>
  validateSvgFile(path.join(assetsDir, 'characters', c.file))
);

const allOk = [
  ...fontChecks,
  ...audioChecks,
  ...mapChecks,
  ...illChecks,
  ...charChecks,
].every((item) => item.ok);

const report = {
  ok: allOk,
  summary: {
    fonts: `${fontChecks.filter((x) => x.ok).length}/${fontChecks.length}`,
    audio: `${audioChecks.filter((x) => x.ok).length}/${audioChecks.length}`,
    maps: `${mapChecks.filter((x) => x.ok).length}/${mapChecks.length}`,
    illustrations: `${illChecks.filter((x) => x.ok).length}/${illChecks.length}`,
    characters: `${charChecks.filter((x) => x.ok).length}/${charChecks.length}`,
  },
  fonts: fontChecks,
  audio: audioChecks,
  maps: mapChecks,
  illustrations: illChecks,
  characters: charChecks,
};

console.log(JSON.stringify(report, null, 2));
if (!allOk) process.exit(1);
