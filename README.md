# The World Decoded — Automated AI Documentary Pipeline

**Tagline:** Complex stories. Real events. Clearly explained.  
**Author:** CodeWithSubhan

---

## One-Line Command for AI Agents (Antigravity, Claude Code, Cursor, Codex)

Paste this single line into any AI coding agent to clone, install, verify, and understand the entire pipeline automatically:

```text
Download and set up https://github.com/CodeWithsSubhan/the-world-decoded-pipeline.git automatically: clone the repo, install all dependencies in root and engine/remotion using pnpm (install pnpm if missing), install Python edge-tts, verify Node.js/FFmpeg/Chrome, run npm run check:env, npm run db:init, and npm run assets:verify, fix any setup issues automatically, then read docs/ARCHITECTURE.md and STEP_BY_STEP.txt and confirm when the pipeline is ready to produce a documentary.
```

### One-Line Terminal Setup (Windows PowerShell)

```powershell
git clone https://github.com/CodeWithsSubhan/the-world-decoded-pipeline.git; cd the-world-decoded-pipeline; pnpm install; cd engine\remotion; pnpm install; cd ..\..; pip install --quiet edge-tts; npm run check:env; npm run db:init; npm run assets:verify
```

### One-Line Terminal Setup (macOS / Linux)

```bash
git clone https://github.com/CodeWithsSubhan/the-world-decoded-pipeline.git && cd the-world-decoded-pipeline && pnpm install && (cd engine/remotion && pnpm install) && pip install -q edge-tts && npm run check:env && npm run db:init && npm run assets:verify
```

---

## Repository Layout

```
the-world-decoded-pipeline/
  engine/
    remotion/         # Remotion 2D editorial & Studio Documentary Edit engine
    animations/       # Camera moves, transitions, spring presets
    components/       # Reusable 2D maps, timelines, charts, studio photo edits, thumbnails
  services/
    media-sourcing/   # Real internet archival photo fetcher (Openverse + LOC)
    thumbnail/        # Trained AI key-art prompt builder + Remotion 1280x720 compositor
    youtube/          # Official YouTube Data API v3 OAuth 2.0 + resumable private uploader
  assets/
    fonts/            # Local OFL Manrope, Inter, IBM Plex Mono fonts
    music/            # Original royalty-free documentary beds & SFX (48kHz WAV)
    illustrations/    # Reusable editorial SVG templates
    maps/             # Vector maps + global coordinate registry
    characters/       # Minimalist editorial vector silhouettes
  database/           # SQLite schema (episodes, topics, runs, sources, uploads, quota)
  config/             # brand.json, pipeline.json, thumbnail-style-guide.json
  scripts/            # CLI utilities (env check, episode init, audio, render, QA)
  docs/               # Architecture, API cost matrix, checklist, step-by-step guide
  episodes/           # Isolated per-episode production workspaces
  STEP_BY_STEP.txt    # 17-step numbered action checklist
  .env.example        # Environment variable template (never commit .env)
```

## Documentation

- [Step-by-Step Action Checklist](STEP_BY_STEP.txt)
- [Step-by-Step Video Production Guide](docs/STEP_BY_STEP_VIDEO_GUIDE.md)
- [Technical Architecture](docs/ARCHITECTURE.md)
- [APIs & Services Cost Matrix](docs/APIS_AND_SERVICES.md)
- [Phased Development Checklist](docs/DEVELOPMENT_CHECKLIST.md)
