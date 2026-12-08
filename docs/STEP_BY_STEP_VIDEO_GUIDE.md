# The World Decoded — Complete Step-by-Step Guide

This guide walks through the entire **The World Decoded** automated documentary production and YouTube publishing pipeline from fresh unzip to private YouTube upload.

---

## Prerequisites

Install these free tools before starting:
1. **Node.js v20+** (tested on Node v24.15.0) + **pnpm** (`npm i -g pnpm`)
2. **Python 3.10+** + **edge-tts** (`pip install edge-tts`)
3. **FFmpeg & FFprobe** (added to system PATH)
4. **Google Chrome** (used by Remotion for headless 1080p rendering)

---

## Step 1: Unzip & Install Dependencies

```powershell
cd world-decoded

# 1. Install root dependencies (YouTube Data API v3 SDK)
pnpm install

# 2. Install Remotion 2D animation engine dependencies
cd engine\remotion
pnpm install
cd ..\..

# 3. Verify environment, brand configs, and all 32 base assets
npm run check:env
npm run db:init
npm run assets:verify
```

Expected output: all 3 scripts exit `0` with `"ok": true`.

---

## Step 2: Scaffold a New Documentary Episode

```powershell
node scripts/init-episode.mjs --id ep-002-your-topic --title "Your Documentary Title" --category "Mysteries and investigations" --format long_form
```

This creates an isolated production workspace under `episodes/ep-002-your-topic/`:
- `research/` — Fact-checked claims, source URLs, confidence levels
- `script/` — Complete British English narration script
- `storyboard/` — Shot-by-shot visual, camera, and audio plan
- `visuals/` — Real archival internet photos & pre-made artwork
- `narration/` — Clean voiceover WAV, soundscape mix, exact timestamps
- `subtitles/` — Timed `episode.srt`
- `thumbnail/` — 3 concepts + final `1280x720` `thumbnail.jpg`
- `metadata/` — 5 titles, chapter-accurate description, tags (`metadata.json`)
- `output/` — Final `1920x1080` 30 FPS H.264/AAC `episode.mp4` + `qc_report.json`

---

## Step 3: Research, Script & Storyboard

1. Populate `research/research_report.json` and `research/sources.json` with primary sources and verified facts (clearly separating facts from theories).
2. Write the 9–12 minute British English script (`~1,450–1,650 words`) and shot-by-shot `storyboard/storyboard.json` using any mix of:
   - `studio_photo_edit` (real internet archival photos with `wide_to_closeup_cut`, `closeup_zoom_out_reveal`, `split_photo_and_dossier`, `archival_ken_burns`)
   - `premade_image` (custom illustrations/photos with studio camera moves)
   - Coded 2D motion graphics (`map`, `timeline`, `chart`, `kinetic_type`, `parallax_illustration`, `character_scene`)

---

## Step 4: Fetch Real Internet Archival Photos

Use the reusable Openverse + Library of Congress media sourcing service (`services/media-sourcing/fetch-archival-media.mjs`):

```powershell
node scripts/fetch-cooper-media.mjs
```

- Downloads high-resolution CC0 / Public Domain / CC-BY photography
- Probes dimensions with `ffprobe`
- Stages photos into `episodes/<id>/visuals/archival/` and `engine/remotion/public/archival/`
- Saves full license & creator attribution in `media_manifest.json`

---

## Step 5: Generate British English Voiceover, Subtitles & Soundscape

```powershell
python scripts/build-cooper-audio.py
```

- Synthesizes every shot using consistent British English neural narrator (`en-GB-RyanNeural`, rate `-5%`)
- Measures exact per-shot duration with `ffprobe` and saves `narration/timestamps.json`
- Generates timed `subtitles/episode.srt`
- Exports clean `narration/master_narration.wav`
- Mixes narration + royalty-free documentary music beds (`assets/music/`) + custom ambience (aircraft, wind, radio) normalized to YouTube broadcast standard **`-14 LUFS`** (`narration/master_mix.wav`)

---

## Step 6: Generate Cinematic AI + Studio Typography Thumbnails (`1280x720`)

1. Use `buildThumbnailPrompts()` in `services/thumbnail/thumbnail-pipeline.mjs` (trained on `config/thumbnail-style-guide.json`) to create 3 text-free cinematic key-art prompts (right-heavy focal subject, dark Midnight Navy left negative space, warm Signal Orange practical light).
2. Generate the text-free key art with Antigravity `image-generator`, Google Flow, or `OPENAI_API_KEY`.
3. Composite crisp, zero-garble studio typography (`Paper Cream` top word + `Signal Orange` bottom word + painted orange underline) via Remotion `CinemaThumbnail`:

```powershell
node -e "import('./services/thumbnail/thumbnail-pipeline.mjs').then(m => console.log(m.compositeCinemaThumbnail({ backgroundImagePath: 'episodes/ep-001-db-cooper/thumbnail/ai_bg_concept1.jpg', outputJpgPath: 'episodes/ep-001-db-cooper/thumbnail/thumbnail.jpg', topWord: 'HE', bottomWord: 'VANISHED' })))"
```

---

## Step 7: Render 1080p 30 FPS Documentary Video & Run Automated QA

```powershell
node scripts/render-cooper-episode.mjs
node scripts/assemble-cooper-episode.mjs
```

Automated QA checks (`output/qc_report.json`):
- Video: `1920x1080`, `30 FPS`, H.264 (`yuv420p`)
- Audio: AAC stereo `48 kHz` @ `192 kbps`
- A/V sync drift `<= 250 ms`
- Zero unintended black segments (`blackdetect`)
- Thumbnail `1280x720` (`<= 2 MB`) and valid SRT cues

---

## Step 8: Generate Chapter-Accurate YouTube Metadata

```powershell
node scripts/generate-cooper-metadata.mjs
```

Creates `metadata/metadata.json` and `metadata/youtube_description.txt` containing:
- 5 title variations + selected title (`<= 100 chars`)
- Full SEO description (`<= 5,000 chars`) with exact chapters computed from `timestamps.json` and primary source URLs
- Non-spammy tags (`<= 500 chars`)

---

## Step 9: Connect YouTube OAuth 2.0 & Upload Privately

1. Copy `.env.example` to `.env` and add your Google Cloud OAuth 2.0 `YOUTUBE_CLIENT_ID` and `YOUTUBE_CLIENT_SECRET` (with redirect URI `http://localhost:3000/api/youtube/oauth/callback`).
2. Authorize your YouTube channel once:
   ```powershell
   npm run youtube:auth
   ```
3. Upload as **Private** (with automatic thumbnail, SRT captions, metadata, duplicate SHA-256 protection, and `videos.list` verification):
   ```powershell
   npm run youtube:upload -- --episode ep-001-db-cooper
   ```
4. Review in YouTube Studio, then explicitly publish only when approved:
   ```powershell
   npm run youtube:publish -- --episode ep-001-db-cooper --confirm-public
   ```
