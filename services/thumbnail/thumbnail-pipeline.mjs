import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const styleGuide = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'config', 'thumbnail-style-guide.json'), 'utf8')
);

/**
 * Builds 3 distinct cinematic AI key-art prompts trained on The World Decoded's
 * reference thumbnail style guide (right-heavy focal subject, dark left negative space,
 * Midnight Navy shadows + warm Signal Orange practical light, zero embedded text).
 */
export function buildThumbnailPrompts({ topicTitle, visualSubject, setting, secondaryElement }) {
  return styleGuide.conceptArchetypes.map((arch, idx) => {
    let sceneDesc = '';
    if (idx === 0) {
      sceneDesc = `${arch.angle} Specifically: ${visualSubject} in ${setting}, with ${secondaryElement} visible in the stormy night sky`;
    } else if (idx === 1) {
      sceneDesc = `${arch.angle} Specifically: dramatic wide view of ${setting} featuring ${visualSubject} and ${secondaryElement}`;
    } else {
      sceneDesc = `${arch.angle} Specifically: moody spotlight close-up of ${visualSubject} with subtle atmospheric echoes of ${setting}`;
    }

    return {
      id: arch.id,
      name: arch.name,
      topicTitle,
      prompt: styleGuide.masterPromptTemplate.replace('{{SCENE_DESCRIPTION}}', sceneDesc),
      negativePrompt: styleGuide.negativePrompt,
    };
  });
}

/**
 * Composites an AI-generated text-free key-art image through Remotion's CinemaThumbnail
 * to produce a razor-sharp 1280x720 YouTube thumbnail JPEG (<= 2 MB).
 */
export function compositeCinemaThumbnail({
  backgroundImagePath,
  outputJpgPath,
  topWord,
  bottomWord,
  scrimStrength = 0.48,
}) {
  const remotionDir = path.join(rootDir, 'engine', 'remotion');
  const publicThumbDir = path.join(remotionDir, 'public', 'thumbnails');
  fs.mkdirSync(publicThumbDir, { recursive: true });
  fs.mkdirSync(path.dirname(outputJpgPath), { recursive: true });

  const stagedName = path.basename(backgroundImagePath);
  const stagedDest = path.join(publicThumbDir, stagedName);
  fs.copyFileSync(backgroundImagePath, stagedDest);

  const propsPath = path.join(path.dirname(outputJpgPath), `${path.parse(outputJpgPath).name}_props.json`);
  fs.writeFileSync(
    propsPath,
    JSON.stringify({
      backgroundPublicPath: `thumbnails/${stagedName}`,
      topWord,
      bottomWord,
      accentSlash: true,
      scrimStrength,
    }),
    'utf8'
  );

  execFileSync(
    process.execPath,
    [
      path.join(remotionDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
      'still',
      'src/index.ts',
      'CinemaThumbnail',
      outputJpgPath,
      `--props=${propsPath}`,
      '--image-format=jpeg',
      '--jpeg-quality=92',
      '--overwrite',
    ],
    { cwd: remotionDir, stdio: 'inherit' }
  );

  const probe = JSON.parse(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', outputJpgPath],
      { encoding: 'utf8' }
    )
  );
  const st = probe.streams?.[0];
  const bytes = fs.statSync(outputJpgPath).size;
  const ok = st?.width === 1280 && st?.height === 720 && bytes <= 2097152;
  if (!ok) {
    throw new Error(`Thumbnail QC failed for ${outputJpgPath}: ${st?.width}x${st?.height}, ${bytes} bytes`);
  }

  return { ok, outputJpgPath, width: st.width, height: st.height, bytes };
}

/**
 * Generates AI key art via configured HTTP provider (OpenAI / Gemini Imagen) if API keys are set,
 * or accepts pre-generated key art from Antigravity's image-generator subagent / Google Flow.
 */
export async function generateBackgroundViaApi({ prompt, outputPath }) {
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt,
        size: '1536x1024',
        quality: 'high',
      }),
    });
    if (!res.ok) throw new Error(`OpenAI Image API HTTP ${res.status}`);
    const data = await res.json();
    const b64 = data.data?.[0]?.b64_json;
    if (!b64) throw new Error('OpenAI Image API returned no image data');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, Buffer.from(b64, 'base64'));
    return outputPath;
  }

  throw new Error(
    'No paid image API key configured in .env. Generate text-free key art via Antigravity image-generator subagent or Google Flow, then pass backgroundImagePath to compositeCinemaThumbnail().'
  );
}
