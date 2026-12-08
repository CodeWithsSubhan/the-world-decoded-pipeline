# 🌍 The World Decoded

### Automated AI Documentary Production Pipeline

**Complex stories. Real events. Clearly explained.**

An automated documentary production pipeline built to transform real-world stories into professionally narrated, visually engaging documentaries — from research and storytelling to animation, thumbnail generation, and YouTube publishing.

<p align="center">
  <strong>Created by <a href="https://github.com/CodeWithsSubhan">CodeWithSubhan</a></strong>
</p>

---

## ✨ Overview

The World Decoded is a modular AI-powered documentary production system designed to streamline the entire video creation workflow.

It brings together:

- 🎬 **Documentary Production** — Structured episode creation and production workflows.
- 🎨 **2D Motion Graphics** — Remotion-powered animations, transitions, maps, and timelines.
- 🎙️ **AI Narration** — Automated text-to-speech using Edge TTS.
- 📰 **Media Sourcing** — Archival photography from Openverse and the Library of Congress.
- 🖼️ **Thumbnail Generation** — AI-assisted key art and automated thumbnail composition.
- 📺 **YouTube Publishing** — OAuth 2.0 authentication and resumable video uploads.
- 🗄️ **Production Database** — SQLite-powered episode, source, and upload tracking.

The goal is simple: automate repetitive production tasks while maintaining editorial quality, visual consistency, and factual accuracy.

---

## ⚡ Quick Start

Set up the complete pipeline using your preferred AI coding agent.

**Supported agents:** Antigravity · Claude Code · Cursor · Codex

### One-command setup instruction

Copy and paste this instruction into your AI coding agent:

```text
Download and set up https://github.com/CodeWithsSubhan/the-world-decoded-pipeline.git automatically: clone the repo, install all dependencies in root and engine/remotion using pnpm (install pnpm if missing), install Python edge-tts, verify Node.js/FFmpeg/Chrome, run npm run check:env, npm run db:init, and npm run assets:verify, fix any setup issues automatically, then read docs/ARCHITECTURE.md and STEP_BY_STEP.txt and confirm when the pipeline is ready to produce a documentary.
```

The agent should:

1. Clone the repository.
2. Install pnpm if required.
3. Install root and Remotion dependencies.
4. Install Python Edge TTS.
5. Verify Node.js, FFmpeg, and Chrome.
6. Run environment and database initialization.
7. Verify the required assets.
8. Read the architecture and production documentation.
9. Report setup status and any remaining issues.

---

## 🏗️ Repository Structure

```text
the-world-decoded-pipeline/
│
├── engine/
│   ├── remotion/              # Remotion animation & rendering engine
│   ├── animations/            # Camera moves, transitions & spring presets
│   └── components/            # Maps, timelines, charts & thumbnails
│
├── services/
│   ├── media-sourcing/        # Archival media fetching
│   ├── thumbnail/             # AI key-art & thumbnail compositor
│   └── youtube/               # YouTube Data API v3 integration
│
├── assets/
│   ├── fonts/                 # Manrope, Inter & IBM Plex Mono
│   ├── music/                 # Original documentary music & sound effects
│   ├── illustrations/         # Reusable editorial SVG templates
│   ├── maps/                  # Vector maps & coordinate registry
│   └── characters/            # Editorial vector silhouettes
│
├── database/                  # SQLite database schema
│
├── config/
│   ├── brand.json             # Channel branding configuration
│   ├── pipeline.json          # Pipeline configuration
│   └── thumbnail-style-guide.json
│
├── scripts/                   # CLI utilities & automation scripts
│
├── docs/                      # Technical & production documentation
│
├── episodes/                  # Individual documentary workspaces
│
├── STEP_BY_STEP.txt           # 17-step production checklist
├── .env.example               # Environment variable template
└── package.json               # Root package configuration
```

---

## 📚 Documentation

Explore the documentation to understand the architecture, configure services, and operate the production pipeline.

| Documentation | Description |
|---|---|
| [Step-by-Step Action Checklist](STEP_BY_STEP.txt) | 17-step production checklist |
| [Video Production Guide](docs/STEP_BY_STEP_VIDEO_GUIDE.md) | Complete documentary production workflow |
| [Technical Architecture](docs/ARCHITECTURE.md) | System architecture and internal design |
| [APIs & Services Cost Matrix](docs/APIS_AND_SERVICES.md) | External APIs, integrations, and costs |
| [Development Checklist](docs/DEVELOPMENT_CHECKLIST.md) | Phased development roadmap |

---

## 🎬 Production Workflow

The pipeline is organized around a structured documentary production process:

```text
Research & Topic Selection
          │
          ▼
   Script Development
          │
          ▼
    AI Voice Generation
          │
          ▼
    Archival Media Sourcing
          │
          ▼
    2D Animation & Editing
          │
          ▼
    Video Rendering
          │
          ▼
   Thumbnail Generation
          │
          ▼
    Quality Verification
          │
          ▼
    YouTube Publishing
```

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Animation & Rendering | Remotion |
| Runtime | Node.js |
| Package Management | pnpm |
| Narration | Python Edge TTS |
| Video Processing | FFmpeg |
| Browser Rendering | Chrome |
| Database | SQLite |
| Media Sources | Openverse & Library of Congress |
| Publishing | YouTube Data API v3 |
| Authentication | OAuth 2.0 |

---

## 🔐 Environment Configuration

Start by creating your local environment file from the provided template:

```bash
cp .env.example .env
```

Configure the required API credentials and environment variables according to the documentation.

**Important:** Never commit your `.env` file, OAuth credentials, API keys, or private tokens to GitHub.

---

## 📺 YouTube Channel

**The World Decoded**

*Complex stories. Real events. Clearly explained.*

A documentary channel exploring fascinating events, historical mysteries, major developments, and important stories from around the world — with a primary focus on the United States and Europe.

---

## 👨‍💻 Author

**CodeWithSubhan**

Building The World Decoded as an automated documentary production project.

- GitHub: [@CodeWithsSubhan](https://github.com/CodeWithsSubhan)

---

<p align="center">
  <strong>🌍 The World Decoded</strong><br/>
  <sub>Making complex stories easier to understand.</sub>
</p>
