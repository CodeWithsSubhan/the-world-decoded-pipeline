import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getAuthorizedYouTubeClient, redactError, ROOT_DIR } from './env.mjs';

const args = process.argv.slice(2);
const epIdx = args.indexOf('--episode');
const episodeId = epIdx !== -1 ? args[epIdx + 1] : null;
const confirmed = args.includes('--confirm-public');

if (!episodeId || !confirmed) {
  console.error('Safety gate: Publishing publicly requires explicit confirmation:');
  console.error('  node services/youtube/publish.mjs --episode <episode-id> --confirm-public');
  process.exit(1);
}

const db = new DatabaseSync(path.join(ROOT_DIR, 'database', 'world-decoded.db'));
const row = db
  .prepare('SELECT youtube_video_id, privacy_status FROM youtube_uploads WHERE episode_id = ? ORDER BY id DESC LIMIT 1')
  .get(episodeId);

if (!row?.youtube_video_id) {
  console.error(`No verified private upload found in SQLite for episode "${episodeId}".`);
  db.close();
  process.exit(1);
}

try {
  const { youtube } = getAuthorizedYouTubeClient();
  const res = await youtube.videos.update({
    part: ['status'],
    requestBody: {
      id: row.youtube_video_id,
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false,
      },
    },
  });

  const privacy = res.data.status?.privacyStatus;
  if (privacy !== 'public') {
    throw new Error(`Expected privacyStatus "public" after update, got "${privacy}"`);
  }

  const nowIso = new Date().toISOString();
  db.prepare(`UPDATE episodes SET status = 'published', youtube_privacy_status = 'public', updated_at = ? WHERE id = ?`).run(nowIso, episodeId);
  db.prepare(`UPDATE youtube_uploads SET privacy_status = 'public' WHERE youtube_video_id = ?`).run(row.youtube_video_id);
  db.prepare(`INSERT INTO api_quota_log (service_name, operation, units, episode_id) VALUES ('youtube', 'publish_public', 50, ?)`).run(episodeId);

  const epManifestPath = path.join(ROOT_DIR, 'episodes', episodeId, 'episode.json');
  if (fs.existsSync(epManifestPath)) {
    const m = JSON.parse(fs.readFileSync(epManifestPath, 'utf8'));
    m.status = 'published';
    if (m.youtubeUpload) m.youtubeUpload.privacyStatus = 'public';
    fs.writeFileSync(epManifestPath, `${JSON.stringify(m, null, 2)}\n`, 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        episodeId,
        videoId: row.youtube_video_id,
        watchUrl: `https://youtu.be/${row.youtube_video_id}`,
        privacyStatus: privacy,
      },
      null,
      2
    )
  );
} catch (err) {
  console.error(`Publish failed: ${redactError(err)}`);
  process.exit(1);
} finally {
  db.close();
}
