-- The World Decoded — SQLite Production State Schema
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS episodes (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('long_form', 'short')),
  status TEXT NOT NULL CHECK (status IN (
    'topic_proposed',
    'research_completed',
    'script_completed',
    'storyboard_completed',
    'visuals_generated',
    'voiceover_completed',
    'video_rendered',
    'thumbnail_generated',
    'metadata_generated',
    'awaiting_approval',
    'uploaded_privately',
    'approved_for_public_publishing',
    'published'
  )),
  folder_path TEXT NOT NULL,
  topic_score REAL,
  selected_thumbnail TEXT,
  selected_title TEXT,
  youtube_video_id TEXT,
  youtube_privacy_status TEXT CHECK (youtube_privacy_status IN ('private', 'unlisted', 'public')),
  video_sha256 TEXT,
  last_failed_stage TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS topics_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  normalized_title TEXT UNIQUE NOT NULL,
  raw_title TEXT NOT NULL,
  category TEXT NOT NULL,
  keywords_json TEXT NOT NULL,
  curiosity_score REAL NOT NULL,
  credibility_score REAL NOT NULL,
  visual_score REAL NOT NULL,
  audience_score REAL NOT NULL,
  total_score REAL NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0,
  episode_id TEXT REFERENCES episodes(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS stage_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  stage_name TEXT NOT NULL,
  attempt INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('running', 'succeeded', 'failed')),
  artifact_path TEXT,
  qc_summary_json TEXT,
  error_message TEXT,
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  finished_at TEXT
);

CREATE TABLE IF NOT EXISTS research_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  publisher TEXT,
  title TEXT,
  source_type TEXT NOT NULL CHECK (source_type IN ('primary', 'reputable_secondary', 'archive', 'official_report')),
  retrieved_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(episode_id, url)
);

CREATE TABLE IF NOT EXISTS youtube_uploads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  video_sha256 TEXT UNIQUE NOT NULL,
  youtube_video_id TEXT UNIQUE NOT NULL,
  privacy_status TEXT NOT NULL CHECK (privacy_status IN ('private', 'unlisted', 'public')),
  thumbnail_uploaded INTEGER NOT NULL DEFAULT 0,
  captions_uploaded INTEGER NOT NULL DEFAULT 0,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS api_quota_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_name TEXT NOT NULL,
  operation TEXT NOT NULL,
  units INTEGER NOT NULL,
  episode_id TEXT REFERENCES episodes(id) ON DELETE SET NULL,
  recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_episodes_status ON episodes(status);
CREATE INDEX IF NOT EXISTS idx_stage_runs_episode ON stage_runs(episode_id, stage_name);
CREATE INDEX IF NOT EXISTS idx_quota_service_date ON api_quota_log(service_name, recorded_at);
