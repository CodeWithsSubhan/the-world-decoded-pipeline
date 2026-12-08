import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.force-ssl',
  'https://www.googleapis.com/auth/youtube.readonly',
];

export function loadLocalEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('Missing world-decoded/.env. Copy .env.example and set YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET.');
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

export function getTokenStorePath() {
  const rel = process.env.YOUTUBE_TOKEN_STORE_PATH || './config/.youtube-tokens.json';
  return path.resolve(ROOT_DIR, rel);
}

export function createOAuthClient() {
  loadLocalEnv();
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const redirectUri =
    process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/api/youtube/oauth/callback';

  if (!clientId || !clientSecret) {
    throw new Error('YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET must be set in world-decoded/.env');
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function getAuthorizedYouTubeClient() {
  const oauth2Client = createOAuthClient();
  const tokenPath = getTokenStorePath();
  if (!fs.existsSync(tokenPath)) {
    throw new Error(
      'YouTube account not authorized yet. Run: npm run youtube:auth'
    );
  }
  const tokens = JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
  oauth2Client.setCredentials(tokens);

  // Persist refreshed tokens automatically without logging them
  oauth2Client.on('tokens', (newTokens) => {
    const merged = { ...tokens, ...newTokens };
    fs.writeFileSync(tokenPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  });

  return {
    oauth2Client,
    youtube: google.youtube({ version: 'v3', auth: oauth2Client }),
  };
}

export function redactError(err) {
  const msg = String(err?.message || err || 'Unknown error');
  return msg
    .replace(/GOCSPX-[A-Za-z0-9_-]+/g, '[REDACTED_SECRET]')
    .replace(/ya29\.[A-Za-z0-9._-]+/g, '[REDACTED_TOKEN]')
    .replace(/1\/\/[A-Za-z0-9._-]+/g, '[REDACTED_REFRESH_TOKEN]');
}
