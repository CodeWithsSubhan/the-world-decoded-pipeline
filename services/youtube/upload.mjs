import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getAuthorizedYouTubeClient, redactError, ROOT_DIR } from './env.mjs';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const t = argv[i];
    if (t.startsWith('--')) {
      const k = t.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[k] = true;
      } else {
        args[k] = next;
        i += 1;
      }
    }
  }
  return args;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  try {
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

async function withRetry(label, fn, maxAttempts = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.code || err?.response?.status;
      const recoverable = !status || status >= 500 || status === 429;
      if (!recoverable || attempt === maxAttempts) throw err;
      const delayMs = 2000 * 2 ** (attempt - 1);
      console.warn(`[${label}] Recoverable error (attempt ${attempt}/${maxAttempts}), retrying in ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

const args = parseArgs(process.argv.slice(2));
const episodeId = args.episode;
if (!episodeId) {
  console.error('Usage: node services/youtube/upload.mjs --episode <episode-id> [--privacy private|unlisted]');
  process.exit(1);
}

// Safety lock: NEVER allow direct public upload via upload.mjs
const requestedPrivacy = args.privacy === 'unlisted' ? 'unlisted' : 'private';
if (args.privacy === 'public') {
  console.error('BLOCKED: Initial uploads must be private or unlisted. Use publish.mjs after reviewing the private upload.');
  process.exit(1);
}

const epDir = path.join(ROOT_DIR, 'episodes', episodeId);
const metaPath = path.join(epDir, 'metadata', 'metadata.json');
const videoPath = path.join(epDir, 'output', 'episode.mp4');
const thumbPath = path.join(epDir, 'thumbnail', 'thumbnail.jpg');
const srtPath = path.join(epDir, 'subtitles', 'episode.srt');

for (const reqFile of [metaPath, videoPath, thumbPath]) {
  if (!fs.existsSync(reqFile)) {
    console.error(`Missing required production file: ${reqFile}`);
    process.exit(1);
  }
}

const metadata = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const videoBytes = fs.statSync(videoPath).size;
const videoHash = sha256File(videoPath);

// Duplicate upload protection via SQLite
const dbPath = path.join(ROOT_DIR, 'database', 'world-decoded.db');
const db = new DatabaseSync(dbPath);
const existing = db
  .prepare('SELECT youtube_video_id, privacy_status, created_at FROM youtube_uploads WHERE video_sha256 = ?')
  .get(videoHash);

if (existing && !args.force) {
  console.error(
    JSON.stringify(
      {
        ok: false,
        reason: 'DUPLICATE_UPLOAD_BLOCKED',
        message: 'This exact MP4 (matching SHA-256) was already uploaded.',
        existingUpload: existing,
      },
      null,
      2
    )
  );
  db.close();
  process.exit(1);
}

try {
  const { youtube } = getAuthorizedYouTubeClient();

  console.log(`Uploading "${metadata.selectedTitle}" (${(videoBytes / 1e6).toFixed(2)} MB) as ${requestedPrivacy.toUpperCase()}...`);

  const uploadRes = await withRetry('videos.insert', () =>
    youtube.videos.insert(
      {
        part: ['snippet', 'status'],
        notifySubscribers: false,
        requestBody: {
          snippet: {
            title: metadata.selectedTitle,
            description: metadata.description,
            tags: metadata.tags,
            categoryId: String(metadata.categoryId || '27'),
            defaultLanguage: metadata.defaultLanguage || 'en-GB',
            defaultAudioLanguage: metadata.defaultAudioLanguage || 'en-GB',
          },
          status: {
            privacyStatus: requestedPrivacy,
            selfDeclaredMadeForKids: false,
          },
        },
        media: {
          mimeType: 'video/mp4',
          body: fs.createReadStream(videoPath),
        },
      },
      {
        onUploadProgress: (evt) => {
          const pct = Math.min(100, Math.round((evt.bytesRead / videoBytes) * 100));
          process.stdout.write(`  Upload progress: ${pct}%\r`);
        },
      }
    )
  );

  const videoId = uploadRes.data.id;
  if (!videoId) throw new Error('YouTube API did not return a video ID');
  console.log(`\nVideo uploaded (ID: ${videoId}). Uploading custom thumbnail...`);

  let thumbnailUploaded = false;
  try {
    await withRetry('thumbnails.set', () =>
      youtube.thumbnails.set({
        videoId,
        media: {
          mimeType: 'image/jpeg',
          body: fs.createReadStream(thumbPath),
        },
      })
    );
    thumbnailUploaded = true;
    console.log('Custom 1280x720 thumbnail uploaded.');
  } catch (err) {
    console.warn(`Thumbnail upload warning (verify channel phone verification if 403): ${redactError(err)}`);
  }

  let captionsUploaded = false;
  if (fs.existsSync(srtPath)) {
    try {
      await withRetry('captions.insert', () =>
        youtube.captions.insert({
          part: ['snippet'],
          requestBody: {
            snippet: {
              videoId,
              language: 'en-GB',
              name: 'English (UK)',
              isDraft: false,
            },
          },
          media: {
            mimeType: 'application/octet-stream',
            body: fs.createReadStream(srtPath),
          },
        })
      );
      captionsUploaded = true;
      console.log('SRT captions uploaded.');
    } catch (err) {
      console.warn(`Caption upload warning: ${redactError(err)}`);
    }
  }

  // Mandatory Upload Verification via videos.list
  const verifyRes = await youtube.videos.list({
    part: ['status', 'processingDetails'],
    id: [videoId],
  });
  const verifiedItem = verifyRes.data.items?.[0];
  if (!verifiedItem) {
    throw new Error(`Upload verification failed: video ${videoId} not found in videos.list`);
  }

  const nowIso = new Date().toISOString();
  // Ensure episode row exists in SQLite before inserting upload record
  db.prepare(
    `INSERT OR IGNORE INTO episodes (id, slug, title, category, format, status, folder_path, selected_title)
     VALUES (?, ?, ?, ?, 'long_form', 'uploaded_privately', ?, ?)`
  ).run(episodeId, episodeId, metadata.selectedTitle, metadata.suggestedPlaylist || 'Mysteries', epDir, metadata.selectedTitle);

  db.prepare(
    `UPDATE episodes
     SET status = 'uploaded_privately', youtube_video_id = ?, youtube_privacy_status = ?, video_sha256 = ?, updated_at = ?
     WHERE id = ?`
  ).run(videoId, verifiedItem.status?.privacyStatus || requestedPrivacy, videoHash, nowIso, episodeId);

  db.prepare(
    `INSERT OR REPLACE INTO youtube_uploads
     (episode_id, video_sha256, youtube_video_id, privacy_status, thumbnail_uploaded, captions_uploaded, verified_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    episodeId,
    videoHash,
    videoId,
    verifiedItem.status?.privacyStatus || requestedPrivacy,
    thumbnailUploaded ? 1 : 0,
    captionsUploaded ? 1 : 0,
    nowIso
  );

  // Log YouTube API quota units consumed (upload=1600, thumbnail=50, captions=400, verify=1)
  const units = 1601 + (thumbnailUploaded ? 50 : 0) + (captionsUploaded ? 400 : 0);
  db.prepare(
    `INSERT INTO api_quota_log (service_name, operation, units, episode_id) VALUES ('youtube', 'resumable_upload_bundle', ?, ?)`
  ).run(units, episodeId);

  // Update episode.json
  const epManifestPath = path.join(epDir, 'episode.json');
  if (fs.existsSync(epManifestPath)) {
    const epManifest = JSON.parse(fs.readFileSync(epManifestPath, 'utf8'));
    epManifest.status = 'uploaded_privately';
    epManifest.youtubeUpload = {
      configured: true,
      videoId,
      studioUrl: `https://studio.youtube.com/video/${videoId}/edit`,
      watchUrl: `https://youtu.be/${videoId}`,
      privacyStatus: verifiedItem.status?.privacyStatus,
      uploadStatus: verifiedItem.status?.uploadStatus,
      thumbnailUploaded,
      captionsUploaded,
      verifiedAt: nowIso,
    };
    fs.writeFileSync(epManifestPath, `${JSON.stringify(epManifest, null, 2)}\n`, 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        videoId,
        studioUrl: `https://studio.youtube.com/video/${videoId}/edit`,
        privacyStatus: verifiedItem.status?.privacyStatus,
        uploadStatus: verifiedItem.status?.uploadStatus,
        thumbnailUploaded,
        captionsUploaded,
        quotaUnitsUsed: units,
      },
      null,
      2
    )
  );
} catch (err) {
  console.error(`YouTube upload failed: ${redactError(err)}`);
  process.exit(1);
} finally {
  db.close();
}
