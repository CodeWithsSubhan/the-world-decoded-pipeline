# Required APIs & External Services — Cost & Configuration Matrix

This document identifies every external API and service required by **The World Decoded**, clearly separating **Free / Open-Source** options from **Freemium** and **Paid** services.

> **Approval Policy**: No paid API will be called, no external billing account will be created, and your YouTube account will not be connected without your explicit approval.

---

## 1. Service Matrix (Free vs Paid)

| Pipeline Capability | Primary / Recommended Option | Cost Tier | Free Alternative (Dev / Zero-Cost Mode) | Notes & Quotas |
|---|---|---|---|---|
| **LLM (Research synthesis, British English Scripting, Storyboarding, Metadata)** | **Google Gemini API** (`gemini-2.5-pro` / `gemini-2.5-flash`) | **Freemium** (Free tier available in AI Studio; pay-as-you-go for higher RPM/RPD) | Gemini API Free Tier, or local **Ollama** (100% Free) | OpenAI (`gpt-4o`) or Anthropic (`claude-sonnet`) are supported as optional paid adapters. |
| **Web Research & Fact Verification** | **Wikipedia REST API + Wikidata + RSS/Atom Feeds + Wikimedia Commons** | **100% Free** | Built-in free HTTP fetchers | Optional paid/freemium search APIs: **Tavily** (1,000 free searches/mo) or **Brave Search API** (free tier). |
| **British English Voiceover (TTS)** | **ElevenLabs** (British documentary voices) OR **Google Cloud Text-to-Speech (Neural2 / Studio en-GB)** | **Paid** (ElevenLabs ~$5–$22/mo; Google Cloud TTS has 1M Neural2 chars/mo free tier) | **Microsoft Edge TTS (`edge-tts`)** (`en-GB-RyanNeural`, `en-GB-SoniaNeural`) — **100% Free** | Adapter architecture lets us build and test the entire pipeline for free using `edge-tts`, then switch to ElevenLabs or Google Cloud TTS for final broadcast quality. |
| **2D Documentary Illustrations** | **Google Imagen 3 / Gemini Image Generation** OR **OpenAI `gpt-image-1`** OR **Flux (Replicate / fal.ai)** | **Paid** (~$0.02–$0.06 per image; ~15–25 images/episode = ~$0.40–$1.50/ep) | **Local Procedural SVG Engine** (maps, timelines, charts, icons, kinetic type, vector silhouettes) + **Wikimedia Public Domain / CC0 archives** — **100% Free** | Core editorial graphics (maps, timelines, charts, typography) are generated locally as React/SVG in Remotion at zero cost. Paid image generation is only needed for bespoke historical/scene illustrations. |
| **Video Composition & Animation** | **Remotion** (React + Chromium) | **Free** for individuals & small teams (<= 3 people under Remotion Company License) | 100% Local | Runs on your existing Node.js v24 + local Chrome installation. |
| **Audio/Video Encoding & Subtitles** | **FFmpeg 9.0.2** | **100% Free** (Local) | Already installed at `D:\Dev\ffmpeg\bin\ffmpeg.exe` | Handles loudness normalization (`-14 LUFS`), music ducking, H.264/AAC encoding, and QC probing (`ffprobe`). |
| **Thumbnail Generation** | **Remotion Still / Local SVG + Illustration Compositor** | **100% Free** (Local) | Uses local fonts + episode visuals | Optional: 1–3 generated hero backgrounds if using paid image provider. |
| **YouTube Upload & Metadata** | **YouTube Data API v3 + Google OAuth 2.0** | **100% Free** (Google Cloud Project required, no credit card needed for standard quota) | N/A (Official API only) | Default free quota: **10,000 units/day**. Video upload = ~1,600 units, thumbnail = 50 units, caption = 400 units (~4–5 uploads/day max within free quota). |
| **Background Music** | **Royalty-free local library (`assets/music/`)** (e.g. YouTube Audio Library / CC0 ambient documentary beds) | **100% Free** | Local WAV/MP3 files | Placed manually in `assets/music/` to guarantee zero copyright claims. |
| **Fonts** | **Google Fonts** (`Manrope`, `Inter`, `IBM Plex Mono`) | **100% Free** (OFL) | Downloaded locally into `assets/fonts/` | Bundled locally so Remotion renders deterministically offline. |
| **State Database** | **SQLite** (`better-sqlite3` or Node built-in `node:sqlite`) | **100% Free** (Local file) | Zero external server required | Stored in `database/world-decoded.db`. |

---

## 2. Estimated Cost Per 10-Minute Episode

### Mode 1: Zero-Cost / Free Tier Mode (Recommended for Phases 1–8 Testing)
- LLM: Gemini API Free Tier — **$0.00**
- Research: Wikipedia / RSS / Public archives — **$0.00**
- TTS: `edge-tts` (`en-GB-RyanNeural`) — **$0.00**
- Visuals: Procedural Remotion SVG (maps, charts, timelines, kinetic type, vector illustrations) — **$0.00**
- Rendering & Thumbnails: Local Remotion + FFmpeg — **$0.00**
- YouTube Upload: YouTube Data API v3 Free Quota — **$0.00**
- **Total**: **$0.00 / episode**

### Mode 2: Production Broadcast Mode (Optional Upgrade After Testing)
- LLM (Gemini 2.5 Pro / Claude / GPT-4o): **~$0.15 – $0.40**
- Voiceover (ElevenLabs ~1,800 words / ~10,000 chars): **~$1.50 – $2.50** (or **$0.00** under Google Cloud TTS 1M char/mo free tier)
- Bespoke 2D Editorial Illustrations (15–20 images @ $0.03–$0.04): **~$0.50 – $0.80**
- Rendering, FFmpeg, YouTube API: **$0.00**
- **Total**: **~$0.65 – $3.70 / episode**

---

## 3. Required Credentials & OAuth Scopes

All credentials live in `world-decoded/.env` (never committed).

1. **LLM Provider** (choose one):
   - `GEMINI_API_KEY` (Free tier via Google AI Studio)
   - `OPENAI_API_KEY` (Optional paid)
   - `ANTHROPIC_API_KEY` (Optional paid)
2. **TTS Provider**:
   - `TTS_PROVIDER=edge-tts` (Free, no key required)
   - `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID` (Optional paid)
   - `GOOGLE_CLOUD_TTS_KEY` (Optional freemium)
3. **Image Generation Provider**:
   - `IMAGE_PROVIDER=svg-local` (Free, no key required)
   - `GEMINI_IMAGE_MODEL` / `OPENAI_API_KEY` / `REPLICATE_API_TOKEN` (Optional paid)
4. **YouTube Data API v3 (Phase 6 — Requires User Approval)**:
   - `YOUTUBE_CLIENT_ID`
   - `YOUTUBE_CLIENT_SECRET`
   - `YOUTUBE_REDIRECT_URI=http://localhost:3000/api/youtube/oauth/callback`
   - Required OAuth 2.0 Scopes:
     - `https://www.googleapis.com/auth/youtube.upload` (upload video, set metadata, set thumbnail)
     - `https://www.googleapis.com/auth/youtube.force-ssl` (upload SRT captions, update privacy status from private to public)
     - `https://www.googleapis.com/auth/youtube.readonly` (verify upload status and channel identity)
