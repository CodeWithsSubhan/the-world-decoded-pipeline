import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pipelineConfig = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'config', 'pipeline.json'), 'utf8')
);

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = val;
        i += 1;
      }
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const episodeId = args.id;
const title = args.title || 'Untitled Episode';
const category = args.category || 'History and forgotten events';
const format = args.format === 'short' ? 'short' : 'long_form';

if (!episodeId || !/^[a-z0-9-]+$/.test(episodeId)) {
  console.error('Usage: node scripts/init-episode.mjs --id <lowercase-slug> [--title "..."] [--category "..."] [--format long_form|short]');
  process.exit(1);
}

const episodeRoot = path.join(rootDir, 'episodes', episodeId);
if (fs.existsSync(episodeRoot)) {
  console.error(`Episode directory already exists: ${episodeRoot}`);
  process.exit(1);
}

for (const sub of pipelineConfig.episodeSubdirectories) {
  fs.mkdirSync(path.join(episodeRoot, sub), { recursive: true });
}

const manifest = {
  id: episodeId,
  title,
  category,
  format,
  status: 'topic_proposed',
  createdAt: new Date().toISOString(),
  stages: {}
};

fs.writeFileSync(
  path.join(episodeRoot, 'episode.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8'
);

console.log(JSON.stringify({ ok: true, episodeRoot, subdirectories: pipelineConfig.episodeSubdirectories }, null, 2));
