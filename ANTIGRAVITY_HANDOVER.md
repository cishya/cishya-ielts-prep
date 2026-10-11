# 🚀 CISHYA IELTS PREP — MASTER HANDOVER & DEVELOPMENT STATE

> **CRITICAL DIRECTIVE FOR ANY ANTIGRAVITY AGENT / AI PAIR PROGRAMMER:**  
> When the user opens a new session or switches Google accounts and asks you to:  
> *"read this handover file and continue development"*,  
> **READ THIS ENTIRE DOCUMENT CAREFULLY BEFORE WRITING A SINGLE LINE OF CODE.**  
> Do **NOT** rewrite, delete, or reset existing architecture. Do **NOT** guess or downgrade the IELTS scoring engine, the 3D visual system, or the multi-language localization. All 94 test suites must remain green (`npm test`).

---

## 📌 1. Project Overview & Identity

- **Project Name:** Cishya IELTS Prep
- **Repository Root:** `c:\Users\cishy\Documents\cishya IELTS prep`
- **Application Type:** Production-grade, full-stack IELTS Speaking preparation & mock assessment platform.
- **Core Philosophy:**
  - **100% Honest, Evidence-Based IELTS Scoring:** No inflated scores, no fake Band 8.5s for brief speech. Strict alignment with official British Council / Cambridge IELTS Speaking band descriptors.
  - **Acoustic Reality:** Pronunciation (PR) is never fabricated from transcripts; text-only speech leaves PR as null/provisional.
  - **Premium Experience:** Stunning liquid glass 3D ocean wave visuals (Three.js), multi-tier subscriptions (Free, Plus, Pro), multi-language support (English, Uzbek, Russian), and mobile-first PWA / Capacitor Android readiness.

---

## 🛠️ 2. Full Technology Stack & Ports

| Subsystem | Technologies | Port / Location | Notes |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 18, Vite 8.3, Tailwind CSS, Lucide Icons, Three.js (r128+) | `http://localhost:5173` | Root folder (`src/`) |
| **Backend** | Node.js (v18+), Express (ES Modules), Multer, `@google/generative-ai` | `http://localhost:3001` | `backend/` folder |
| **Audio Worker (Optional)** | Python FastAPI, faster-whisper, Silero VAD | `http://localhost:8001` | `backend/python/` folder |
| **Auth & Database** | Firebase Authentication, Cloud Firestore | Firebase Cloud | Protected via `firestore.rules` |
| **Testing** | Node.js native test runner (`node --test`) | `npm test` | 94 tests in `tests/*.test.js` |

---

## 🔒 3. Non-Negotiable Core Invariants (DO NOT BREAK)

### A. The 94-Test Suite Ground Truth
Every single change must pass all 94 automated tests. Run:
```bash
npm test -- --watchAll=false
```
If any test fails, your change has introduced a regression. Key protected test areas:
- `tests/auth_entitlements_security.test.js`: Server-side entitlement verification, quota isolation, concurrent request guards.
- `tests/marketing_homepage_and_release.test.js`: Marketing translations, feature release flags, legal disclaimers.
- `tests/uzbek_language_support.test.js`: Language gate (rejects non-English spoken speech), Uzbek UI translations, feedback explanations.
- `tests/visible_locked_features.test.js`: Locked feature states (Free vs Plus vs Pro), quota exhaustion warnings.
- `tests/ielts_feedback_engine.test.js`: Strict scoring logic, filler counting, discourse markers, syntax variety.

### B. Scoring Engine Rules (`src/utils/ieltsFeedbackEngine.js`)
1. **Never inflate scores.**
2. Speech < 10 words returns `cannot_assess`.
3. Off-topic responses are capped at **Band 3.5 max**; tangential responses capped at **Band 5.0–5.5**.
4. Spoken non-English speech (e.g. Uzbek) is gated and returns `cannot_assess`.
5. PR (Pronunciation) requires acoustic audio analysis; if only transcript text is provided, PR is `null` and overall band is labeled as `provisionalBand`.

### C. 3D Ocean Waves & Particle Physics (`src/components/landing/OceanWavesIeltsBackground.jsx`)
1. **Volumetric Gerstner Ocean Simulation:**
   - Ocean vertex shader uses Gerstner wave displacement coupled directly to scroll:  
     `float scrollPhase = uScrollProgress * 14.5;`  
     `float dynamicTime = uTime * 0.65 + scrollPhase;`
   - **Scroll Down:** Waves roll forward toward the camera synchronously.
   - **Scroll Up:** Waves roll backward toward the horizon synchronously.
   - **Idle:** Waves continue natural ambient swelling at `baseWaveRate = 0.52`.
   - **Scroll Velocity Boost:** Rapid scrolling dynamically raises swell amplitude (`swellAmp` scales with `uScrollVelocity`).
   - Responsive dampener: `easeDampener = 0.082`; camera dampener: `1.0 - Math.exp(-6.5 * delta)`.
2. **Particle System (Round Bubbles & Sparks):**
   - **Type 0 (Crystal Water Droplets / Bubbles):** Pure round 3D spheres with photorealistic liquid glass optics: razor-sharp anti-aliased subpixel outline (`edgeSoftness = mix(0.016, 0.14, vNearBokeh)`), ultra-clear transparent core (`0.15` base alpha so background waves show through with pristine clarity), high-definition 3D Fresnel meniscus rim (`pow(1.0 - zNorm, 2.8)`), subtle thin-film chromatic iridescence, dual diamond specular glints (power 96.0 primary + 130.0 inner wall), and internal caustic focus lens. Base sizes: close droplets `1.9–3.4px`, mid/far droplets `1.1–2.4px`. Projection multiplier `90.0`, clamped to max `32.0px`.
   - **Type 1 (Fiery Orange Sparks):** Warm bioluminescent embers along the horizon.
   - **Type 2 (Atmospheric Bokeh):** Soft out-of-focus discs in foreground and sky.
   - **Type 3 (Micro-Dots):** Tiny shimmering rain/mist specks in upper sky.
   - **Scroll-Physics:** Constant downward fall when idle (gentle rain); scrolling down immediately inverts velocity to upward float; scrolling up accelerates downward fall; smooth Lerp easing transitions back to idle.

### D. Multi-Language System (`src/context/LanguageContext.jsx`, `src/utils/i18n.js`, `src/utils/marketingI18n.js`)
- Supports **English (`en`)**, **Uzbek (`uz`)**, and **Russian (`ru`)**.
- User profile language selector toggles UI explanations and marketing copy.
- **Practice boundary:** IELTS practice prompts and candidate speech MUST remain in English, but UI labels, feedback explanations, and grammar corrections are translated into Uzbek/Russian for candidate comprehension.
- Responsive design in all components must accommodate longer Uzbek strings without overflowing or wrapping awkwardly.

---

## 📂 4. Project Directory Structure & Key Files

```
cishya IELTS prep/
├── .env.example                     # Example frontend environment variables
├── ANTIGRAVITY_HANDOVER.md          # ★ THIS MASTER HANDOVER FILE ★
├── PROJECT_STATE.md                 # Quick pointer to this handover file
├── README.md                        # Project readme pointing to this handover
├── package.json                     # Frontend scripts & dependencies
├── vite.config.js                   # Vite configuration (port 5173, proxy to :3001)
├── index.html                       # HTML template with mobile viewport tags
│
├── backend/                         # Node.js Express backend
│   ├── .env.example                 # Backend environment variables
│   ├── package.json                 # Backend dependencies (@google/generative-ai, express, etc.)
│   ├── server.js                    # Main server entrypoint (port 3001)
│   ├── data/
│   │   ├── entitlements.json        # User plans & subscribed features (Free/Plus/Pro)
│   │   └── quotas.json              # Monthly usage counters & limits
│   ├── routes/
│   │   ├── assess.js                # Gemini audio analysis & scoring endpoint
│   │   ├── billing.js               # Stripe checkout & entitlement management
│   │   ├── practicePartner.js       # AI conversation partner endpoint
│   │   ├── transcribe.js            # Faster-whisper proxy endpoint
│   │   └── vad.js                   # Silero VAD pause detection proxy
│   ├── services/
│   │   └── quotaStore.js            # Atomic quota decrement, refund, and concurrency locking
│   └── utils/
│       ├── audioValidator.js        # Validates mime-types, duration, audio integrity
│       └── geminiClient.js          # Direct Gemini 2.5/2.0 API client with structured prompts
│
├── src/                             # React Frontend Source
│   ├── App.jsx                      # Main application orchestrator & router
│   ├── main.jsx                     # ReactDOM root
│   ├── index.css                    # Global Tailwind, animations, scroll styles
│   │
│   ├── components/
│   │   ├── LandingPage.jsx          # Public marketing homepage
│   │   ├── Navbar.jsx               # Navigation bar with language switcher & auth
│   │   ├── Logo.jsx                 # App logo component (Crystal Diamond C badge)
│   │   ├── CishyaLogoIcon.jsx       # SVG/Canvas crystal emblem
│   │   ├── SpeakingStudio.jsx       # Real-time microphone recording & feedback view
│   │   ├── MockExamView.jsx         # Full 3-Part IELTS Mock Exam simulation
│   │   ├── FeedbackReport.jsx       # Detailed band-descriptor analysis & breakdown
│   │   ├── AnalyticsView.jsx        # Honest readiness tracker, radar charts, trendlines
│   │   ├── FeatureLockModal.jsx     # Upgrade prompt modal for Plus/Pro locked features
│   │   ├── PlanSelectionModal.jsx   # Pricing table with Free, Plus ($12/mo), Pro ($29/mo)
│   │   └── landing/                 # Landing page components
│   │       ├── OceanWavesIeltsBackground.jsx # 3D Three.js ocean & bubble particle engine
│   │       ├── LiquidCard3D.jsx     # 3D interactive tilt cards with specular sheen
│   │       ├── Scroll3DBox.jsx      # Continuous scroll-reactive container wrappers
│   │       ├── LandingHero.jsx      # Hero section with primary CTA
│   │       ├── LandingFeatures.jsx  # Feature showcase grid
│   │       ├── LandingPricing.jsx   # Pricing comparison section
│   │       ├── LandingFAQ.jsx       # Frequently asked questions accordion
│   │       └── LandingFooter.jsx    # Footer with language picker & legal trademark notice
│   │
│   ├── context/
│   │   └── LanguageContext.jsx      # Global React context for i18n
│   │
│   ├── locales/
│   │   ├── en.json                  # English UI translations
│   │   ├── uz.json                  # Uzbek UI translations
│   │   └── ru.json                  # Russian UI translations
│   │
│   └── utils/
│       ├── i18n.js                  # App-wide translation helper (`t()`)
│       ├── marketingI18n.js         # Landing page marketing copy translations
│       ├── ieltsFeedbackEngine.js   # Local fallback & heuristic assessment rules
│       ├── planConfig.js            # Authoritative Free/Plus/Pro matrix and quotas
│       └── releaseConfig.js         # Feature toggles and version metadata
│
└── tests/                           # Automated test suites (94 passing tests)
    ├── auth_entitlements_security.test.js
    ├── marketing_homepage_and_release.test.js
    ├── uzbek_language_support.test.js
    ├── visible_locked_features.test.js
    └── ...
```

---

## 🏃 5. How to Run the Application

### 1. Start the Frontend
```bash
npm run dev
```
Runs at `http://localhost:5173`. Automatically proxies `/api` calls to `http://localhost:3001`.

### 2. Start the Backend
In a separate terminal:
```bash
cd backend
npm run dev
```
Runs at `http://localhost:3001`. Ensure `backend/.env` has a valid `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey).

### 3. Run the Test Suite
```bash
npm test -- --watchAll=false
```
All 94 tests must execute and pass in < 2 seconds.

### 4. Build for Production
```bash
npm run build
```
Generates an optimized bundle in `dist/`.

---

## 🔑 6. Environment Variables Setup

### Frontend (`.env` in root)
```ini
VITE_FIREBASE_API_KEY=your_firebase_key
VITE_FIREBASE_AUTH_DOMAIN=cishya-ielts-prep.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cishya-ielts-prep
VITE_FIREBASE_STORAGE_BUCKET=cishya-ielts-prep.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=109876543210
VITE_FIREBASE_APP_ID=1:109876543210:web:abcdef123456
VITE_BACKEND_URL=
```
*(Leave `VITE_BACKEND_URL` empty in local dev so Vite proxies to backend automatically).*

### Backend (`backend/.env`)
```ini
GEMINI_API_KEY=your_gemini_api_key_from_google_ai_studio
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
ALLOWED_ORIGIN=http://localhost:5173
AUDIO_WORKER_URL=http://localhost:8001
FIREBASE_PROJECT_ID=cishya-ielts-prep
```

---

## 🎯 7. Current Project State & Recent Completed Milestones

1. **Synchronous 3D Ocean Waves Physics:**
   - Swells move forward/backward in direct sync with user scroll down/up.
   - Dynamic swell amplitude responds to scroll velocity.
   - Camera vantage point tracks smoothly with zero latency.
2. **Smaller, Refined Round Droplets / Bubbles:**
   - Size scaled down to delicate 1.1–3.4px base with max 32.0px projection.
   - Retained pure spherical geometry with anti-aliased subpixel edges, Fresnel rim, and crystal glints.
3. **No Bottom Gaps on Homepage:**
   - Bottom layout ends cleanly with no unintended whitespace below the dark accelerator strip.
4. **Smooth Scroll Entrance Animations:**
   - Feature containers enter and exit with smooth liquid-eased 3D transforms.
5. **Brand Logo:**
   - Cishya Crystal Diamond C logo cleanly contained inside circular badge with subtle shimmer.
6. **Uzbek & Russian Language Support:**
   - Full localization across all landing and application views.
   - Layout is fully responsive and does not break on longer Uzbek phrases.
7. **Production Build & Test Quality:**
   - 94 out of 94 tests passing cleanly.
   - Production Vite bundle builds without errors.

---

## 📋 8. Next Roadmap Tasks (Pick up from here)

When the user asks for the next feature or improvement:
1. **Live Microphone Audio Testing:** Test end-to-end recording in Speaking Studio with actual browser mic audio sent to `POST /api/assess`.
2. **Stripe Billing Integration:** When Stripe live keys are provided in `backend/.env`, activate the checkout session creation in `backend/routes/billing.js`.
3. **Mobile App APK Build:** Run `npx cap sync android` and test Gradle build using `build-apk.ps1` for native Android distribution.
4. **Continuous Learning:** Always run `npm test` after any modifications to maintain 100% test pass rate.

---

*Handover document authored and verified on 2026-10-11 for seamless continuity across AI sessions.*
