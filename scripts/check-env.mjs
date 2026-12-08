import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const requiredDirs = [
  'dashboard',
  'engine/remotion',
  'engine/animations',
  'engine/components',
  'engine/rendering',
  'services/topic-discovery',
  'services/research',
  'services/scripting',
  'services/storyboard',
  'services/voiceover',
  'services/image-generation',
  'services/thumbnail',
  'services/metadata',
  'services/youtube',
  'services/pipeline',
  'services/shared',
  'episodes',
  'assets/fonts',
  'assets/music',
  'assets/illustrations',
  'assets/maps',
  'assets/characters',
  'database',
  'config',
  'scripts',
  'docs'
];

const requiredFiles = [
  '.env.example',
  '.gitignore',
  'package.json',
  'tsconfig.json',
  'README.md',
  'config/brand.json',
  'config/pipeline.json',
  'database/schema.sql',
  'docs/ARCHITECTURE.md',
  'docs/APIS_AND_SERVICES.md',
  'docs/DEVELOPMENT_CHECKLIST.md'
];

function checkBinary(cmd, args) {
  try {
    const out = execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, version: out.trim().split(/\r?\n/)[0] };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

const missingDirs = requiredDirs.filter((d) => !fs.existsSync(path.join(rootDir, d)));
const missingFiles = requiredFiles.filter((f) => !fs.existsSync(path.join(rootDir, f)));

let brandValid = false;
let pipelineValid = false;
try {
  const brand = JSON.parse(fs.readFileSync(path.join(rootDir, 'config/brand.json'), 'utf8'));
  brandValid =
    brand.palette?.midnightNavy === '#101B2D' &&
    brand.palette?.paperCream === '#F4F0E7' &&
    brand.palette?.signalOrange === '#F26B38' &&
    brand.palette?.dataTeal === '#54B8C5';
} catch {
  brandValid = false;
}

try {
  const pipeline = JSON.parse(fs.readFileSync(path.join(rootDir, 'config/pipeline.json'), 'utf8'));
  pipelineValid = Array.isArray(pipeline.statuses) && pipeline.statuses.length === 13;
} catch {
  pipelineValid = false;
}

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];
const detectedBrowsers = chromeCandidates.filter((p) => fs.existsSync(p));

const runtimes = {
  node: { ok: true, version: process.version },
  ffmpeg: checkBinary('ffmpeg', ['-version']),
  ffprobe: checkBinary('ffprobe', ['-version']),
  python: checkBinary('python', ['--version']),
  git: checkBinary('git', ['--version']),
  browser: { ok: detectedBrowsers.length > 0, paths: detectedBrowsers }
};

const envConfigured = fs.existsSync(path.join(rootDir, '.env'));

const report = {
  phase: 1,
  rootDir,
  structure: {
    ok: missingDirs.length === 0 && missingFiles.length === 0,
    totalDirsChecked: requiredDirs.length,
    missingDirs,
    totalFilesChecked: requiredFiles.length,
    missingFiles
  },
  configs: {
    brandValid,
    pipelineValid
  },
  runtimes,
  credentials: {
    dotEnvPresent: envConfigured,
    note: envConfigured
      ? '.env detected (values not inspected or logged)'
      : '.env not yet created — copy .env.example after approving providers'
  }
};

console.log(JSON.stringify(report, null, 2));

const passed =
  report.structure.ok &&
  report.configs.brandValid &&
  report.configs.pipelineValid &&
  runtimes.ffmpeg.ok &&
  runtimes.ffprobe.ok &&
  runtimes.browser.ok;

if (!passed) {
  process.exit(1);
}
