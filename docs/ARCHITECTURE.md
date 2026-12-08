# The World Decoded — Technical Architecture

## 1. System Overview

**The World Decoded** (*"Complex stories. Real events. Clearly explained."*) is a modular, stage-gated automated documentary production and YouTube publishing platform orchestrated through Google Antigravity.

The platform is engineered around four architectural principles:

1. **Stage-Gated Persistence**: Every pipeline stage reads validated JSON/media artifacts from the previous stage and writes immutable outputs into an isolated episode directory. If any stage fails, all prior completed artifacts remain intact and the stage can be retried independently.
2. **Contract-First Data Flow**: Every inter-stage handoff is governed by strict TypeScript/JSON schemas (`services/shared/schemas.ts` and `database/schema.sql`).
3. **Hard Quality Control Gates**: No stage advances—and no video is uploaded or published—without passing programmatic validators (factual provenance, audio/video sync, SRT syntax, thumbnail dimensions, metadata completeness, and duplicate-upload guards).
4. **Human-in-the-Loop Governance**: Topic approval, thumbnail selection/regeneration, metadata edits, private upload authorization, and public publishing strictly require explicit human approval via the Dashboard.

---

## 2. Visual Identity System

All Remotion compositions, SVG graphics, thumbnails, and dashboard previews consume a single token source (`config/brand.json`):

| Token | Value | Usage |
|---|---|---|
| `color.bg.primary` | `#101B2D` (Midnight Navy) | Primary canvas, dark editorial backdrops, map oceans |
| `color.surface.paper` | `#F4F0E7` (Paper Cream) | Archival cards, light editorial panels, primary text on dark |
| `color.accent.signal` | `#F26B38` (Signal Orange) | Focal callouts, timeline markers, trajectory lines, primary highlights |
| `color.accent.data` | `#54B8C5` (Data Teal) | Secondary data series, geographic water/grid accents, annotations |
| `font.display` | `Manrope ExtraBold` | Titles, kinetic headlines, thumbnail typography |
| `font.body` | `Inter` | Subtitles, body copy, source citations, UI text |
| `font.mono` | `IBM Plex Mono` | Dates, coordinates, statistics, archival timestamps |

**Video Output Specification**:
- **Long-form**: `1920x1080` (16:9), `30 FPS`, H.264 (`libx264`, High profile, `yuv420p`, CRF 18), AAC stereo `48 kHz` @ `192 kbps`, loudness normalized to `-14 LUFS` (YouTube standard).
- **Shorts**: `1080x1920` (9:16), `30 FPS`, 30–60 seconds, same codec/loudness profile.
- **Thumbnail**: `1280x720` (16:9), JPEG (`<= 2 MB`), high-contrast mobile-readable editorial layout.

---

## 3. High-Level Architecture Diagram

```
+---------------------------------------------------------------------------+
|                     GOOGLE ANTIGRAVITY ORCHESTRATOR                       |
|                  + HUMAN APPROVAL DASHBOARD (Next.js)                     |
+------------------------------------+--------------------------------------+
                                     |
                                     v
+---------------------------------------------------------------------------+
|                    PIPELINE ORCHESTRATOR & STATE DB                       |
|               (services/pipeline + SQLite database/state.db)              |
+--+-------+-------+-------+-------+-------+-------+-------+-------+--------+
   |       |       |       |       |       |       |       |       |
   v       v       v       v       v       v       v       v       v
[Stage A][Stage B][Stage C][Stage D][Stage E][Stage F][Thumb][Meta][YouTube]
 Topic    Research Script  Storybd  British  Remotion  3-Opt  Title OAuth2
 Discov.  & Fact   (UK EN) & 2D     TTS +    + FFmpeg  + QA   Desc  Resum.
          Check            Visuals  Timing   + SRT     Pick   Tags  Private
   |       |       |       |       |       |       |       |       |
   +-------+-------+-------+-------+-------+-------+-------+-------+
                                     |
                                     v
             episodes/<episode-id>/  (Immutable Stage Artifacts)
```

---

## 4. Episode Lifecycle State Machine

Every episode transitions through deterministic states stored in SQLite (`database/world-decoded.db`):

1. `topic_proposed` — Stage A generated and scored a candidate topic.
2. `research_completed` — Stage B verified sources, timeline, and fact/claim separation.
3. `script_completed` — Stage C produced British English scene-by-scene narration script.
4. `storyboard_completed` — Stage D generated scene specs, camera moves, and asset manifest.
5. `visuals_generated` — Stage D generated all SVG/illustrations/maps/charts and passed missing-asset checks.
6. `voiceover_completed` — Stage E generated British English narration audio and word/scene timestamps.
7. `video_rendered` — Stage F rendered Remotion video, FFmpeg-encoded MP4, generated SRT, and passed A/V sync checks.
8. `thumbnail_generated` — Thumbnail service created 3 options, scored them, validated `1280x720`, and saved `thumbnail.jpg`.
9. `metadata_generated` — Metadata service created 5 titles, chapter-accurate description, tags, and `metadata.json`.
10. `awaiting_approval` — All production artifacts verified; queued for human review in Dashboard.
11. `uploaded_privately` — YouTube Data API v3 resumable upload completed with `privacyStatus: "private"` and verified via API read-back.
12. `approved_for_public_publishing` — Human explicitly clicked "Publish video" with confirmation.
13. `published` — YouTube video privacy updated to `public` and verified.

Any stage failure sets `last_error`, logs structured diagnostics to `episodes/<id>/logs/`, and preserves the last valid state so `Retry failed stages` resumes cleanly without losing prior work.

---

## 5. Stage-by-Stage Specification

### Stage A — Topic Discovery (`services/topic-discovery/`)
- Queries configured discovery sources (Wikipedia Current Events / Featured Articles, RSS feeds from reputable news/history/science outlets, curated seed topics).
- Filters against the SQLite `episodes` and `topics` tables using normalized title + semantic keyword overlap to prevent duplicates.
- Scores each candidate across: Curiosity Hook (0–25), Source Credibility Availability (0–25), Visual Storytelling Potential (0–25), and Audience Fit for US/UK/EU/CA English viewers (0–25).
- Persists approved candidates in `database/world-decoded.db` and `episodes/<id>/research/topic.json`.

### Stage B — Research & Fact Checking (`services/research/`)
- Retrieves primary sources and reputable publications (archival records, official reports, established journalism, academic summaries).
- Enforces strict provenance: every factual statement links to a stored `source_url` and `retrieved_at` timestamp.
- Produces `episodes/<id>/research/report.json` and `report.md` containing:
  - `verified_facts[]` (with source IDs)
  - `allegations_and_disputes[]` (explicitly marked as disputed with competing viewpoints)
  - `chronological_timeline[]` (ISO dates + verified event descriptions)
  - `entities[]` (verified spellings of people, locations, organizations, and pronunciation hints for TTS)
- Hard rule: Zero fabricated quotes, dates, or citations.

### Stage C — Script Generation (`services/scripting/`)
- Consumes `research/report.json` only—no ungrounded factual claims permitted.
- Targets 8–14 minutes (~1,200–2,100 words at 145–155 WPM documentary pacing) for long-form, or 30–60 seconds (75–150 words) for Shorts.
- Enforces British English spelling and phrasing (`colour`, `organisation`, `programme`, `analyse`, natural UK cadence).
- Outputs `episodes/<id>/script/script.json` with:
  - Opening hook (first 30 seconds)
  - Act/chapter boundaries (used later to derive real YouTube chapters)
  - Scene-by-scene narration segments with estimated duration and pronunciation overrides.

### Stage D — Storyboard & Visual Generation (`services/storyboard/`, `services/image-generation/`)
- Converts `script/script.json` into `storyboard/storyboard.json`.
- Each scene specifies: `sceneNumber`, `narration`, `visualDescription`, `visualType` (`map` | `timeline` | `chart` | `illustration` | `kinetic_type` | `character_scene`), `animationInstructions`, `cameraMovement` (`ken_burns_in` | `pan_left` | `pan_right` | `zoom_focus` | `static_parallax`), `onScreenText`, `estimatedDurationSec`, and `requiredAssets[]`.
- Visual generator produces:
  - Parametric SVG maps, timelines, charts, and editorial vector graphics locally (zero API cost).
  - Editorial 2D documentary illustrations via configured image generation provider (`services/image-generation/`), styled to the `#101B2D` / `#F4F0E7` / `#F26B38` / `#54B8C5` palette.
- Validates that every `requiredAsset` exists on disk and meets resolution/format rules before marking `visuals_generated`.

### Stage E — Voiceover (`services/voiceover/`)
- Generates British English narration per scene using the configured TTS provider (adapter pattern supporting free `edge-tts` `en-GB-RyanNeural` / `en-GB-SoniaNeural` for development and ElevenLabs / Google Cloud Neural2 / OpenAI TTS for production).
- Applies pronunciation lexicon from Stage B (`entities[]`) so names and locations are pronounced accurately.
- Normalizes per-scene audio, inserts controlled editorial pauses (`0.4s`–`0.9s` between beats), concatenates master narration track (`narration/master_narration.wav`), and outputs exact frame-accurate timestamps (`narration/timestamps.json`).

### Stage F — Video Animation & Rendering (`engine/remotion/`, `engine/rendering/`)
- Syncs storyboard scene durations to actual measured voiceover durations from `narration/timestamps.json` (never relies on estimates for final render).
- Remotion (`engine/remotion/`) renders scenes using reusable 2D motion components (`engine/components/`):
  - `AnimatedMap` (SVG geo-paths, animated pins, arc trajectories)
  - `AnimatedTimeline` (chronological scrubbing bar, date callouts)
  - `DataChart` (animated bar/line/comparison editorial charts)
  - `KineticTypography` (Manrope ExtraBold pull-quotes and chapter cards)
  - `ParallaxScene` (multi-layer illustration + camera pan/zoom)
  - `EditorialCharacter` (minimalist vector silhouettes/figures)
  - `LowerThird` & `SourceCitationBadge`
- FFmpeg (`engine/rendering/`) performs:
  - Background music ducking (`sidechaincompress` under narration)
  - Loudness normalization (`loudnorm` to `-14 LUFS`, `-1 dBTP`)
  - Final H.264/AAC MP4 muxing (`output/episode.mp4`)
  - SRT subtitle generation (`subtitles/episode.srt`) from `timestamps.json`
- QC Validator checks: resolution (`1920x1080`), fps (`30`), codec (`h264`/`aac`), A/V duration drift (`<= 250 ms`), non-silent audio, valid SRT syntax, and scene-count match.

### Automatic Thumbnail Generation (`services/thumbnail/`)
1. Analyzes episode topic, hook, and primary visual subject.
2. Generates 3 distinct editorial thumbnail concepts (`concept_1`, `concept_2`, `concept_3`) with different visual metaphors and minimal headlines (2–4 words max).
3. Renders all 3 options at `1280x720` via Remotion still / HTML-to-image + illustration compositing (`thumbnail/option_1.jpg`, `option_2.jpg`, `option_3.jpg`).
4. Runs automated evaluation (contrast ratio, text-area ratio, mobile legibility downscale check, file size `<= 2 MB`, dimensions `1280x720`).
5. Selects strongest candidate and writes `thumbnail/thumbnail.jpg`, retaining all 3 options and rationale in `thumbnail/report.json`.

### Automatic Metadata Generation (`services/metadata/`)
- Generates 5 curiosity-driven, non-clickbait title variations (US/UK English) and selects the top recommendation.
- Builds complete YouTube description with:
  - Opening hook & summary
  - Exact chapters computed from `narration/timestamps.json` and final video duration (never invented)
  - Verified source references from Stage B
  - Channel branding (`The World Decoded — Complex stories. Real events. Clearly explained.`) and subscribe CTA
- Generates relevant tags, YouTube category ID (e.g., `27` Education / `25` News & Politics), language (`en-GB`), subtitle reference, thumbnail path, and playlist suggestion.
- Saves `metadata/metadata.json` and validates YouTube field limits (title `<= 100 chars`, description `<= 5000 chars`, tags `<= 500 chars`).

### YouTube Automatic Upload Integration (`services/youtube/`)
- Uses official `googleapis` SDK (YouTube Data API v3) with OAuth 2.0 (`https://www.googleapis.com/auth/youtube.upload`, `https://www.googleapis.com/auth/youtube.force-ssl`).
- Stores OAuth refresh token encrypted or in local gitignored credentials store (`config/.youtube-tokens.json`, never logged).
- Computes SHA-256 content hash of `output/episode.mp4` and checks SQLite `uploads` table to block duplicate uploads.
- Uses resumable upload protocol with exponential backoff for recoverable network/5xx errors.
- Always uploads initially with `privacyStatus: "private"`.
- Uploads `thumbnail/thumbnail.jpg` via `thumbnails.set` and `subtitles/episode.srt` via `captions.insert` (when scope permits).
- Verifies upload by calling `videos.list(part="status,processingDetails")` before reporting success.
- Public visibility (`videos.update` -> `privacyStatus: "public"`) is strictly gated behind explicit human confirmation in the Dashboard.

### Human Approval Dashboard (`dashboard/`)
- Local web application (Next.js / React + API routes connected to SQLite and `services/pipeline`).
- Displays all episodes with current status badge, stage progress bar, error diagnostics, and artifact previews.
- Action controls:
  - `Approve topic`
  - `Review script` (inline reader/editor)
  - `Regenerate thumbnail` (and switch between options 1–3)
  - `Edit title` & `Edit description`
  - `Preview video` (HTML5 video player with SRT captions)
  - `Approve upload` (triggers private upload)
  - `Publish video` (double-confirmed transition to public)
  - `Retry failed stages` (re-runs from failed stage only)

---

## 6. Episode Directory Contract

Every episode is isolated under `episodes/<episode-id>/`:

```
episodes/<episode-id>/
  research/       # topic.json, report.json, report.md, sources.json
  script/         # script.json, script.md
  storyboard/     # storyboard.json
  visuals/        # scene_001.svg, scene_002.png, maps/, charts/
  narration/      # scene_001.wav ..., master_narration.wav, timestamps.json
  subtitles/      # episode.srt
  thumbnail/      # option_1.jpg, option_2.jpg, option_3.jpg, thumbnail.jpg, report.json
  metadata/       # metadata.json
  output/         # raw_remotion.mp4, episode.mp4, qc_report.json
  logs/           # pipeline.jsonl
```

---

## 7. Security & Policy Guardrails

- All secrets loaded exclusively from `.env` (gitignored); `.env.example` commits only empty key names.
- Logger redacts `Authorization`, `access_token`, `refresh_token`, `client_secret`, and `*_API_KEY` fields automatically.
- No YouTube quota bypasses; daily quota consumption is tracked locally in SQLite (`api_quota_log` table).
- No scraping or copying of third-party channel assets.
