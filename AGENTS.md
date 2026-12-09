# AGENTS.md — Mandatory Rules for AI Agents Operating The World Decoded Pipeline

When an AI agent (Google Antigravity, Claude Code, Cursor, Codex) produces a documentary in this repository, it MUST follow these non-negotiable visual and thumbnail rules:

## 1. Thumbnails MUST Use AI Key Art + Remotion CinemaThumbnail
- **NEVER** generate flat coded/SVG-only thumbnails.
- For every episode, generate **3 distinct text-free 16:9 cinematic key-art backgrounds** (`ai_bg_1.jpg`, `ai_bg_2.jpg`, `ai_bg_3.jpg`) using **Antigravity's built-in `image-generator` subagent** (or `google-flow` MCP / `OPENAI_API_KEY` if configured).
- Always build the 3 prompts from `config/thumbnail-style-guide.json` via `buildThumbnailPrompts()` in `services/thumbnail/thumbnail-pipeline.mjs`:
  - Right-heavy focal subject with warm Signal Orange (`#F26B38`) / amber practical glow.
  - Left 45–50% dark Midnight Navy (`#101B2D`) negative space for crisp typography.
  - **STRICTLY NO TEXT OR LETTERS** inside the AI image.
- Composite all 3 backgrounds through `compositeCinemaThumbnail()` (`engine/components/studio/CinemaThumbnail.tsx`) to produce `option_1.jpg`, `option_2.jpg`, `option_3.jpg`, and the winning `thumbnail.jpg` (`1280x720`, `<= 2 MB`).

## 2. Videos MUST Combine Real Images, AI Key Art, and Coded Graphics
- **NEVER** render a video made only of coded shapes/SVGs.
- At least **45% of all shots** in `storyboard.json` MUST be `visualType: "studio_photo_edit"` or `"premade_image"` backed by real high-resolution images staged in `engine/remotion/public/archival/` or `engine/remotion/public/ai-scenes/`:
  1. **Real Internet Archival Photographs**: Fetch licensed CC0/PD/CC-BY photos using `services/media-sourcing/fetch-archival-media.mjs`.
  2. **AI-Generated Cinematic Documentary Scenes**: Generate key historical/atmospheric illustrations via Antigravity's `image-generator` subagent (text-free, 16:9, documentary realism).
  3. **Coded 2D Motion Graphics**: Interleave `map`, `timeline`, `chart`, `kinetic_type`, and `character_scene` shots for maps, data, and chronologies.
- Use studio editor camera choreography (`wide_to_closeup_cut`, `closeup_zoom_out_reveal`, `split_photo_and_dossier`, `archival_ken_burns`) on image shots so every scene has close-ups, zoom-ins, and zoom-outs like a human documentary editor.

## 3. Mandatory Pre-Render Validation Gate
Before rendering any episode, run:
```powershell
node scripts/validate-storyboard-visuals.mjs --episode <episode-id>
```
Do not render if the validator fails (missing image files, `< 45%` real/AI image shots, or missing AI thumbnail key art).
