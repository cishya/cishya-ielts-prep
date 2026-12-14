# Cishya IELTS Prep

AI-powered **IELTS preparation platform** combining structured Speaking, Reading, Listening, and Writing practice, full Mock Exams, Cross-Skill Intelligence, an interactive WebGL/Three.js **3D Examiner** (`Dr. Evelyn Reed`) and procedural **3D Cishya Companion**, multilingual UI (`en`, `uz`, `ru`), and an audio assessment pipeline built on Gemini Flash, `faster-whisper`, and Silero VAD.

> **Deployment & Environment Posture:**
> - Configured for **Vite + React** frontend (`:5173`), **Express API backend** (`:3001`), optional **Python FastAPI speech/VAD worker** (`:8001`), **Firebase Auth + Firestore**, and **Capacitor** Android packaging (`capacitor.config.json`, `android/`).
> - No live external deployment URLs, private keys, or sensitive endpoints are committed to this repository. Copy [.env.example](./.env.example) and [backend/.env.example](./backend/.env.example) locally when running services.

---

## Documentation & Antigravity Project Index

| Document | Scope |
|---|---|
| [ANTIGRAVITY_HANDOVER.md](./ANTIGRAVITY_HANDOVER.md) | Master architecture, 3D ocean/bubbles physics, test invariants, localization (`en`, `uz`, `ru`), and handover notes |
| [PROJECT_STATE.md](./PROJECT_STATE.md) | Current module summary, runtime ports (`5173`, `3001`), and project status |
| [docs/INVESTOR_DECK.md](./docs/INVESTOR_DECK.md) | Platform vision, product strategy, and market/investor overview |
| [docs/DAILY_PLAN_BLUEPRINT.md](./docs/DAILY_PLAN_BLUEPRINT.md) | Onboarding funnel, unified AI Diagnostics Layer (`weakPoints`), and Daily Plan engine |
| [docs/AUDIO_ASSESSMENT.md](./docs/AUDIO_ASSESSMENT.md) | Parallel MediaRecorder + Gemini audio scoring + `faster-whisper` + Silero VAD architecture |
| [docs/COMPANION_3D.md](./docs/COMPANION_3D.md) | Procedural Three.js 3D Cishya Companion anatomical breakdown & interactive behaviors |
| [docs/ANTIGRAVITY_MASTER.md](./docs/ANTIGRAVITY_MASTER.md) | Speech recognition and bilingual single-voice repair specification (v3) |
| [firestore.rules](./firestore.rules) | Strict Firestore security rules isolating profiles from server-only entitlements |

---

## Screenshots & Previews

| Live Platform Landing & Interactive Stepper | Liquid Glass Auth & Guest Flow |
|---|---|
| ![Live Landing Preview](./docs/previews/live-landing.png) | ![Liquid Glass Auth Modal](./docs/previews/auth-liquid-glass.png) |

| 3D Examiner Scene (`Dr. Evelyn Reed`) | 3D Procedural Cishya Companion Turnaround |
|---|---|
| ![3D Examiner Preview](./docs/previews/examiner-evelyn-3d.png) | ![3D Companion Turnaround](./docs/previews/companion-3d-turnaround.png) |

<details>
<summary>Visual Design System & Ocean Glass Concept Preview</summary>

![Bioluminescent Ocean Glass Backdrop](./docs/previews/ocean-glass-shader.jpg)

</details>

---

## Architecture Overview

```text
Browser (React + Vite :5173, Three.js / WebGL, Web Speech API + MediaRecorder)
  ├── Local Immediate Feedback Engine      -> src/utils/ieltsFeedbackEngine.js
  ├── 3D Examiner & Procedural Companion   -> src/examiner/* , src/features/companion/*
  ├── Four Skills, Mock Exam & Arcade      -> src/components/{speaking,reading,listening,writing,arcade}/*
  ├── Firebase Auth, Progress & Rules      -> src/firebase.js , firestore.rules
  │
  └── Backend Express API (:3001)          -> backend/server.js
        ├── /api/assess, /api/feedback     -> Gemini Flash multimodal rubric assessment
        ├── /api/transcribe, /api/vad      -> Proxies to Python FastAPI worker (:8001, faster-whisper + Silero VAD)
        ├── /api/voice, /api/practice-*    -> Sulafat / Edge TTS voice pipelines (cishya_voice/, voice_service/)
        └── /api/billing, /api/content     -> Server-enforced quota & entitlement boundaries
```

### Repository Structure

```text
cishya-ielts-prep/
├── src/                      # React application, hooks, locales (en/uz/ru), WebGL examiner & companion
├── backend/                  # Express server, routes, Gemini client, quota/entitlement stores, Python worker
├── cishya_voice/             # Python normalization, language contracts, and audio audit helpers
├── voice_service/            # Bilingual TTS normalization and platform voice service
├── tests/                    # Automated Node test suites (Stages 1–6, security, companions, localization)
├── public/                   # Static WebGL assets, fonts, companion poses, and media
├── docs/                     # Architectural specs, blueprints, investor deck, and visual previews
├── android/                  # Capacitor Android project scaffold (build outputs gitignored)
├── ANTIGRAVITY_HANDOVER.md   # Primary engineering handover reference
├── PROJECT_STATE.md          # Quick runtime & stack overview
└── vite.config.js            # Vite configuration + /api proxy to Express backend (:3001)
```

---

## Setup & Local Development

### Prerequisites
- Node.js (v20+ / v24 LTS tested) and `npm`
- Optional Python 3.10+ for local `faster-whisper`, Silero VAD, and `edge-tts` speech workers (`backend/python/`)

### 1. Install Dependencies
```bash
# Frontend & test runner
npm install

# Backend API server
cd backend
npm install
cd ..
```

### 2. Environment Configuration
Create your local environment files from the templates (never commit `.env` or `backend/.env`):
```bash
cp .env.example .env
cp backend/.env.example backend/.env
```
- Frontend build falls back cleanly to a local placeholder Firebase key in [src/firebase.js](./src/firebase.js) when `VITE_FIREBASE_*` vars are unset.
- Backend honors `PORT` (`3001` default) and `ALLOWED_ORIGIN` (`http://localhost:5173` default) in [backend/server.js](./backend/server.js), along with credentials configured in `backend/.env`.

### 3. Run Locally
```bash
# Terminal 1: Start Express API backend (http://localhost:3001)
cd backend && npm run dev

# Terminal 2: Start Vite React app (http://localhost:5173)
npm run dev
```

### 4. Build & Automated Tests
```bash
# Production Vite bundle
npm run build

# Automated Node test suite across shared engine, modules, entitlements, localization & QA stages
node --test --test-force-exit tests/*.test.js tests/*.test.mjs
```
