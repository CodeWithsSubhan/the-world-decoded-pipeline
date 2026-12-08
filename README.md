# The World Decoded

**Tagline:** Complex stories. Real events. Clearly explained.

Automated faceless 2D animated documentary production and YouTube publishing platform controlled through Google Antigravity.

## Repository Layout

```
world-decoded/
  dashboard/        # Human approval web dashboard (Phase 7)
  engine/
    remotion/       # Remotion root, compositions, timeline assembly (Phase 2)
    animations/     # Camera moves, transitions, easing presets (Phase 2)
    components/     # Reusable 2D editorial SVG & motion components (Phase 2)
    rendering/      # FFmpeg post-processing, loudness, SRT, QC checks (Phase 4)
  services/
    topic-discovery/# Stage A: Topic discovery, scoring, deduplication (Phase 3)
    research/       # Stage B: Source verification, timeline, fact separation (Phase 3)
    scripting/      # Stage C: British English scene-by-scene scripts (Phase 3)
    storyboard/     # Stage D1: Scene specs, camera & asset manifests (Phase 3)
    voiceover/      # Stage E: British English TTS & timestamp alignment (Phase 3)
    image-generation/# Stage D2: Procedural SVG & editorial illustrations (Phase 4)
    thumbnail/      # 3-concept 1280x720 thumbnail generator & selector (Phase 5)
    metadata/       # 5 titles, chapter-accurate descriptions, tags (Phase 5)
    youtube/        # OAuth 2.0, resumable private uploads, verification (Phase 6)
    pipeline/       # Stage-gated orchestrator & retry engine (Phase 3-7)
    shared/         # Schemas, SQLite store, redacted logger, validators (Phase 3)
  episodes/         # Isolated per-episode production folders
  assets/
    fonts/          # Local Manrope, Inter, IBM Plex Mono fonts
    music/          # Royalty-free documentary background beds
    illustrations/  # Shared editorial visual templates
    maps/           # Base SVG map data
    characters/     # Vector character silhouettes & rigs
  database/         # SQLite schema & state database
  config/           # Brand tokens & pipeline configuration
  scripts/          # CLI utilities (env check, episode scaffolding)
  docs/             # Architecture, API matrix, development checklist
  .env.example      # Environment variable template (never commit .env)
```

## Documentation

- [Technical Architecture](docs/ARCHITECTURE.md)
- [APIs & Services Cost Matrix](docs/APIS_AND_SERVICES.md)
- [Phased Development Checklist](docs/DEVELOPMENT_CHECKLIST.md)

## Quick Commands (Phase 1)

```powershell
cd "d:\download\The world decoded\world-decoded"
node scripts/check-env.mjs
node scripts/init-episode.mjs --id ep-001-sample --title "Sample Episode"
```
