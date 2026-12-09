import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pipelineCfg = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'config', 'pipeline.json'), 'utf8')
);

const args = process.argv.slice(2);
const epIdx = args.indexOf('--episode');
const episodeId = epIdx !== -1 ? args[epIdx + 1] : null;
const requireThumb = args.includes('--require-thumbnail');

if (!episodeId) {
  console.error('Usage: node scripts/validate-storyboard-visuals.mjs --episode <episode-id> [--require-thumbnail]');
  process.exit(1);
}

const epDir = path.join(rootDir, 'episodes', episodeId);
const sbPath = path.join(epDir, 'storyboard', 'storyboard.json');
const publicDir = path.join(rootDir, 'engine', 'remotion', 'public');

if (!fs.existsSync(sbPath)) {
  console.error(`Missing storyboard: ${sbPath}`);
  process.exit(1);
}

const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const shots = sb.shots || sb.scenes || [];
if (shots.length === 0) {
  console.error('Storyboard contains 0 shots.');
  process.exit(1);
}

const imageShotTypes = new Set(['studio_photo_edit', 'premade_image']);
let imageShots = 0;
const missingImages = [];

for (const shot of shots) {
  if (imageShotTypes.has(shot.visualType)) {
    imageShots += 1;
    const photoRel = shot.studioPhotoData?.photoPublicPath || shot.sceneData?.photoPublicPath;
    if (!photoRel) {
      missingImages.push(`Shot ${shot.shotNumber || shot.sceneNumber}: missing photoPublicPath`);
    } else {
      const fullImg = path.join(publicDir, photoRel);
      if (!fs.existsSync(fullImg) || fs.statSync(fullImg).size < 5000) {
        missingImages.push(`Shot ${shot.shotNumber || shot.sceneNumber}: file missing or too small -> ${photoRel}`);
      }
    }
  }
}

const ratio = imageShots / shots.length;
const minRatio = pipelineCfg.qualityGates?.minImageShotsRatio ?? 0.45;
const ratioOk = ratio >= minRatio;

// Check AI thumbnail key art if requested
let aiThumbOk = true;
const thumbDir = path.join(epDir, 'thumbnail');
let aiBgFiles = [];
if (fs.existsSync(thumbDir)) {
  aiBgFiles = fs.readdirSync(thumbDir).filter((f) => /^ai_bg_.*\.(jpg|jpeg|png)$/i.test(f));
}
if (requireThumb && pipelineCfg.qualityGates?.requireAiKeyArtThumbnail) {
  aiThumbOk = aiBgFiles.length > 0 && fs.existsSync(path.join(thumbDir, 'thumbnail.jpg'));
}

const ok = ratioOk && missingImages.length === 0 && aiThumbOk;

console.log(
  JSON.stringify(
    {
      ok,
      episodeId,
      totalShots: shots.length,
      realOrAiImageShots: imageShots,
      codedGraphicShots: shots.length - imageShots,
      imageShotRatio: Number(ratio.toFixed(2)),
      minRequiredRatio: minRatio,
      missingImages,
      aiThumbnailBackgroundsFound: aiBgFiles,
      aiThumbOk,
    },
    null,
    2
  )
);

if (!ok) {
  console.error(
    'VISUAL MIX GATE FAILED: Episodes must contain >= 45% real archival or Antigravity AI-generated image shots (studio_photo_edit / premade_image) and AI key-art thumbnails.'
  );
  process.exit(1);
}
