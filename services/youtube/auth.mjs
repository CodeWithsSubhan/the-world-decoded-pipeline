import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { exec } from 'node:child_process';
import { google } from 'googleapis';
import {
  createOAuthClient,
  getTokenStorePath,
  redactError,
  YOUTUBE_SCOPES,
} from './env.mjs';

const oauth2Client = createOAuthClient();
const redirectUri =
  process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/api/youtube/oauth/callback';
const parsedRedirect = new URL(redirectUri);
const port = Number(parsedRedirect.port || 3000);
const callbackPath = parsedRedirect.pathname;

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent',
  scope: YOUTUBE_SCOPES,
});

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
    if (reqUrl.pathname !== callbackPath) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    const errorParam = reqUrl.searchParams.get('error');
    if (errorParam) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end('<h2>Authorization cancelled or denied.</h2><p>You may close this tab.</p>');
      console.error(`OAuth authorization denied: ${errorParam}`);
      server.close();
      process.exit(1);
    }

    const code = reqUrl.searchParams.get('code');
    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Missing authorization code');
      return;
    }

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const tokenPath = getTokenStorePath();
    fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
    fs.writeFileSync(tokenPath, `${JSON.stringify(tokens, null, 2)}\n`, 'utf8');

    // Verify connected YouTube channel identity
    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
    const chRes = await youtube.channels.list({
      part: ['snippet', 'statistics'],
      mine: true,
    });
    const channel = chRes.data.items?.[0];
    const channelTitle = channel?.snippet?.title || 'Connected Google Account (no channel returned)';
    const channelId = channel?.id || 'N/A';

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
      `<!doctype html><html><body style="font-family:sans-serif;background:#101B2D;color:#F4F0E7;padding:48px;">` +
        `<h1 style="color:#F26B38;">The World Decoded — YouTube Connected</h1>` +
        `<p>Authorized channel: <strong>${channelTitle}</strong> (${channelId})</p>` +
        `<p>OAuth token saved locally to <code>config/.youtube-tokens.json</code>. You may close this window.</p>` +
        `</body></html>`
    );

    console.log(
      JSON.stringify(
        {
          ok: true,
          channelTitle,
          channelId,
          tokenSavedTo: tokenPath,
          hasRefreshToken: Boolean(tokens.refresh_token),
        },
        null,
        2
      )
    );

    setTimeout(() => {
      server.close();
      process.exit(0);
    }, 500);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Authorization failed. Check terminal output.');
    console.error(`OAuth error: ${redactError(err)}`);
    server.close();
    process.exit(1);
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Listening for Google OAuth callback on http://localhost:${port}${callbackPath}`);
  console.log('\nOpening Google sign-in in your default browser...');
  console.log(`If it does not open automatically, visit:\n${authUrl}\n`);
  exec(`start "" "${authUrl}"`);
});
