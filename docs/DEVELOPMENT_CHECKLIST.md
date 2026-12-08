# The World Decoded — Phased Development Checklist

Progress tracker across all 8 development phases. Each phase has explicit deliverables and verification gates.

---

## PHASE 1: Environment, Project Structure, Architecture & Foundation
- [x] Inspect local development environment (Node.js v24.15.0, npm 11.13.0, Python 3.14.5, FFmpeg 9.0.2, Chrome, 100.78 GB free disk).
- [x] Create `world-decoded/` modular directory structure (`dashboard/`, `engine/`, `services/`, `episodes/`, `assets/`, `database/`, `config/`, `scripts/`, `docs/`).
- [x] Write `docs/ARCHITECTURE.md` with full 8-stage pipeline spec, state machine, QC gates, and security guardrails.
- [x] Write `docs/APIS_AND_SERVICES.md` classifying Free vs Freemium vs Paid APIs and estimated per-episode cost.
- [x] Write `docs/DEVELOPMENT_CHECKLIST.md` (this file).
- [x] Create `.env.example`, `.gitignore`, root `package.json` (workspace/scripts), `tsconfig.json`.
- [x] Create `config/brand.json` (colour palette, typography, video/thumbnail specs) and `config/pipeline.json`.
- [x] Create `database/schema.sql` (episodes, topics, stages, assets, uploads, quota logs) and `scripts/init-episode.mjs` (scaffolds episode directory tree).
- [x] Run environment & structure verification script (`scripts/check-env.mjs`).

**Phase 1 Exit Gate**: `node scripts/check-env.mjs` exits `0` with all directories, configs, schemas, and local runtimes verified.

---

## PHASE 2: Remotion Animation Engine & Reusable 2D Components
- [x] Initialize `engine/remotion/` with Remotion, React, TypeScript, and Google Fonts (`Manrope`, `Inter`, `IBM Plex Mono`).
- [x] Implement brand theme provider reading from `config/brand.json`.
- [x] Build reusable 2D editorial components in `engine/components/`:
  - [x] `AnimatedMap` (SVG world/regional map, animated pin drops, curved route arcs)
  - [x] `AnimatedTimeline` (chronological scrubber, milestone cards)
  - [x] `DataChart` (animated bar, line, and comparison charts)
  - [x] `KineticTypography` (chapter titles, pull quotes, emphasis reveals)
  - [x] `ParallaxScene` (layered illustration with Ken Burns / pan / zoom camera)
  - [x] `EditorialCharacter` (minimalist vector figures/silhouettes)
  - [x] `LowerThird` & `SourceCitationBadge`
- [x] Build reusable transitions & camera helpers in `engine/animations/`.
- [x] Build master `<DocumentaryEpisode />` Remotion composition driven by `storyboard.json` + `timestamps.json` (supports both 16:9 `1920x1080` and 9:16 `1080x1920`) plus `<ThumbnailStill />` (`1280x720`).
- [x] Verify Remotion bundling, `tsc --noEmit`, and render a 5-second `1920x1080` 30fps smoke-test clip + `1280x720` thumbnail still.

---

## PHASE 3: Research, Scripting, Storyboard & Voiceover Modules
- [ ] Implement shared logger (with secret redaction), SQLite state store, and schema validators in `services/shared/`.
- [ ] Implement Stage A (`services/topic-discovery/`): topic discovery, scoring, duplicate detection, SQLite persistence.
- [ ] Implement Stage B (`services/research/`): source fetching, URL preservation, chronological timeline, fact vs allegation separation, `report.json` + `report.md`.
- [ ] Implement Stage C (`services/scripting/`): British English documentary script generator (hook, acts, transitions, scene segments, duration targets).
- [ ] Implement Stage D1 (`services/storyboard/`): script-to-storyboard converter with camera moves, animation specs, on-screen text, and asset manifest.
- [ ] Implement Stage E (`services/voiceover/`): provider-agnostic British English TTS (`edge-tts` free adapter + optional ElevenLabs/Google Cloud adapter), pronunciation overrides, WAV concatenation, and exact `timestamps.json`.
- [ ] Run unit and integration tests for Stages A–E on a mock/sample topic.

---

## PHASE 4: Visual Generation & FFmpeg Video Rendering
- [ ] Implement Stage D2 (`services/image-generation/`): local procedural SVG generator (maps, charts, timelines, editorial cards) + optional pluggable AI illustration provider adapter.
- [ ] Implement missing-asset detection and visual dimension/format validator.
- [ ] Implement Stage F (`engine/rendering/`):
  - [ ] Remotion headless render invocation synced to `timestamps.json`.
  - [ ] FFmpeg audio mixing (narration + ducked background music bed + `-14 LUFS` normalization).
  - [ ] H.264/AAC MP4 final export (`1920x1080`, `30 FPS`).
  - [ ] SRT subtitle generator & syntax validator (`subtitles/episode.srt`).
  - [ ] Post-render QC validator (resolution, FPS, codec, A/V duration drift `<= 250 ms`, audio loudness).
- [ ] Verify end-to-end render recovery when a single scene fails.

---

## PHASE 5: Automatic Thumbnail & Metadata Generation
- [ ] Implement `services/thumbnail/`:
  - [ ] Topic visual concept analyzer generating 3 distinct thumbnail concepts.
  - [ ] `1280x720` editorial renderer producing `option_1.jpg`, `option_2.jpg`, `option_3.jpg`.
  - [ ] Automated clarity, contrast, file-size (`<= 2 MB`), and dimension validator.
  - [ ] Candidate selector writing `thumbnail.jpg` + `report.json`.
- [ ] Implement `services/metadata/`:
  - [ ] 5 curiosity-driven, accurate title variations + top pick.
  - [ ] Full YouTube description with real chapters derived from `timestamps.json` + Stage B source links + channel branding.
  - [ ] Relevant tags, category ID, language (`en-GB`), playlist suggestion.
  - [ ] Metadata field-length validator and `metadata.json` writer.
- [ ] Verify generated thumbnail and metadata against YouTube API constraints.

---

## PHASE 6: YouTube OAuth 2.0 & Private Video Upload Integration
*(Requires explicit user approval before connecting YouTube account)*
- [ ] Implement OAuth 2.0 authorization flow (`services/youtube/auth.ts`) with secure local token storage and zero token logging.
- [ ] Implement resumable video uploader (`services/youtube/uploader.ts`) with progress tracking and retry on recoverable failures.
- [ ] Implement duplicate-upload protection (SHA-256 video hash check in SQLite).
- [ ] Implement custom thumbnail upload (`thumbnails.set`) and SRT caption upload (`captions.insert`).
- [ ] Enforce default `privacyStatus: "private"` and post-upload status verification (`videos.list`).
- [ ] Implement explicit human-gated publish action (`privacyStatus: "public"`).
- [ ] Track YouTube API daily quota usage in SQLite.

---

## PHASE 7: Human Approval Dashboard & Pipeline Recovery
- [ ] Build `dashboard/` web UI with episode list, 13-state status workflow, and stage logs.
- [ ] Implement all required controls:
  - [ ] Approve topic
  - [ ] Review/edit script
  - [ ] Regenerate thumbnail / pick among 3 options
  - [ ] Edit title & Edit description
  - [ ] Preview video with SRT captions
  - [ ] Approve upload (private)
  - [ ] Publish video (with explicit confirmation modal)
  - [ ] Retry failed stages
- [ ] Verify state preservation when any stage fails and recovers cleanly.

---

## PHASE 8: End-to-End Test with Short Sample Documentary
- [ ] Run full pipeline on a short (~60–90 second) real historical/science sample documentary.
- [ ] Verify all stage artifacts in `episodes/<sample-id>/`.
- [ ] Verify QC reports: MP4 specs, A/V sync, SRT alignment, 3 thumbnails + `thumbnail.jpg`, `metadata.json` with accurate timestamps.
- [ ] Verify Dashboard review workflow and (only if approved by user) private YouTube upload verification.
