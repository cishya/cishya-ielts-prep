# build_ocean_poster.py
import os
import shutil

html_content = r"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cishya AI V2 | Ocean Intelligence Poster</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --ocean-deep: #05101e;
      --ocean-sapphire: #081a32;
      --ocean-teal: #0c6278;
      --ocean-cyan: #2de0d4;
      --ocean-foam: #e0fbf9;
      --glass-card: rgba(8, 26, 50, 0.72);
      --glass-border: rgba(45, 224, 212, 0.25);
      --glass-border-active: rgba(45, 224, 212, 0.95);
      --text-main: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }

    body {
      background-color: var(--ocean-deep);
      color: var(--text-main);
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      min-height: 100vh;
      overflow-x: hidden;
      position: relative;
    }

    /* 3D WebGL Ocean Waves Canvas */
    #oceanWavesCanvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 1;
      pointer-events: none;
    }

    /* Atmospheric Horizon Mist & Sky Vignette */
    .ocean-atmosphere {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 2;
      pointer-events: none;
      background: radial-gradient(circle at 50% 12%, rgba(45, 224, 212, 0.12) 0%, transparent 65%),
                  linear-gradient(180deg, rgba(5, 16, 30, 0.35) 0%, rgba(5, 16, 30, 0.1) 45%, rgba(5, 16, 30, 0.85) 100%);
    }

    /* Poster Wrapper */
    .poster-wrap {
      position: relative;
      z-index: 10;
      max-width: 1440px;
      margin: 0 auto;
      padding: 24px 24px 60px;
    }

    /* Oceanic Glass Container */
    .ocean-glass {
      background: var(--glass-card);
      backdrop-filter: blur(24px) saturate(170%);
      -webkit-backdrop-filter: blur(24px) saturate(170%);
      border: 1px solid var(--glass-border);
      border-radius: 24px;
      box-shadow: 0 24px 60px rgba(2, 8, 16, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.15);
      transition: all 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* Executive Header */
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 28px;
      margin-bottom: 24px;
      border-radius: 20px;
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .brand-icon-wave {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, #0c6278, #2de0d4);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 24px rgba(45, 224, 212, 0.5);
    }

    .brand-icon-wave svg {
      width: 26px;
      height: 26px;
      fill: #ffffff;
    }

    .brand-title {
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      font-size: 22px;
      letter-spacing: -0.5px;
      background: linear-gradient(90deg, #ffffff 0%, #2de0d4 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .v2-badge {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      padding: 4px 12px;
      border-radius: 100px;
      background: rgba(45, 224, 212, 0.18);
      border: 1px solid rgba(45, 224, 212, 0.45);
      color: #2de0d4;
      box-shadow: 0 0 16px rgba(45, 224, 212, 0.3);
    }

    .action-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-ocean {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--glass-border);
      color: var(--text-main);
      padding: 10px 18px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.25s ease;
      text-decoration: none;
    }

    .btn-ocean:hover {
      background: rgba(45, 224, 212, 0.15);
      border-color: var(--glass-border-active);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(45, 224, 212, 0.25);
    }

    .btn-speech-play {
      background: linear-gradient(135deg, #0c6278 0%, #2de0d4 100%);
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: #04101e;
      font-weight: 800;
      box-shadow: 0 0 25px rgba(45, 224, 212, 0.5);
    }

    .btn-speech-play:hover {
      background: linear-gradient(135deg, #12829d 0%, #46ede3 100%);
      box-shadow: 0 0 35px rgba(45, 224, 212, 0.75);
      color: #020810;
    }

    /* 30-Second Speech Teleprompter */
    .speech-dock {
      padding: 22px 30px;
      margin-bottom: 32px;
      border-radius: 22px;
      border-color: rgba(45, 224, 212, 0.35);
      background: linear-gradient(135deg, rgba(8, 26, 50, 0.8) 0%, rgba(12, 98, 120, 0.28) 100%);
    }

    .speech-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }

    .live-pulse-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .pulse-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--ocean-cyan);
      box-shadow: 0 0 12px var(--ocean-cyan);
      animation: pulseOcean 1.6s infinite ease-in-out;
    }

    @keyframes pulseOcean {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.35; transform: scale(0.8); }
    }

    .speech-head-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      color: var(--ocean-cyan);
    }

    .speech-timer {
      font-family: 'Space Grotesk', monospace;
      font-size: 14px;
      font-weight: 700;
      color: var(--ocean-cyan);
      background: rgba(45, 224, 212, 0.1);
      padding: 4px 14px;
      border-radius: 8px;
      border: 1px solid rgba(45, 224, 212, 0.3);
    }

    .teleprompter-stage {
      background: rgba(4, 13, 24, 0.7);
      border: 1px solid rgba(45, 224, 212, 0.18);
      border-radius: 14px;
      padding: 18px 24px;
      font-size: 17px;
      line-height: 1.6;
      color: #e2e8f0;
      min-height: 80px;
      display: flex;
      align-items: center;
      margin-bottom: 14px;
      transition: all 0.3s ease;
    }

    .stage-tag-inline {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 12px;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 6px;
      background: rgba(45, 224, 212, 0.25);
      color: var(--ocean-cyan);
      margin-right: 12px;
      border: 1px solid rgba(45, 224, 212, 0.5);
      display: inline-block;
      flex-shrink: 0;
    }

    .speech-progress-track {
      height: 6px;
      width: 100%;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 100px;
      overflow: hidden;
    }

    .speech-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #0c6278, #2de0d4, #a7f3d0);
      border-radius: 100px;
      transition: width 0.1s linear;
      box-shadow: 0 0 14px rgba(45, 224, 212, 0.8);
    }

    /* Hero Strip */
    .hero-strip {
      text-align: center;
      padding: 36px 20px 32px;
      position: relative;
    }

    .hero-badge-ocean {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 6px 20px;
      border-radius: 100px;
      background: rgba(12, 98, 120, 0.3);
      border: 1px solid rgba(45, 224, 212, 0.4);
      font-size: 13px;
      font-weight: 700;
      color: var(--ocean-cyan);
      margin-bottom: 20px;
      box-shadow: 0 0 20px rgba(45, 224, 212, 0.25);
    }

    .hero-main-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(36px, 5vw, 62px);
      font-weight: 800;
      letter-spacing: -1.5px;
      line-height: 1.1;
      margin-bottom: 16px;
    }

    .ocean-gradient-text {
      background: linear-gradient(135deg, #ffffff 0%, #2de0d4 50%, #38bdf8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 0 35px rgba(45, 224, 212, 0.4));
    }

    .hero-desc {
      font-size: 17.5px;
      color: var(--text-muted);
      max-width: 860px;
      margin: 0 auto;
      line-height: 1.65;
    }

    /* THE THREE CORE PILLARS GRID */
    .three-box-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
      margin-bottom: 36px;
    }

    @media (max-width: 1080px) {
      .three-box-grid {
        grid-template-columns: 1fr;
      }
    }

    .pillar-box {
      border-radius: 28px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      position: relative;
      transition: all 0.45s cubic-bezier(0.16, 1, 0.3, 1);
      border: 1px solid rgba(45, 224, 212, 0.22);
    }

    .pillar-box.active-speech-box {
      border-color: var(--ocean-cyan) !important;
      box-shadow: 0 0 50px rgba(45, 224, 212, 0.45), inset 0 0 25px rgba(45, 224, 212, 0.18) !important;
      transform: translateY(-8px) scale(1.02);
    }

    /* Image Showcase Container */
    .box-img-container {
      width: 100%;
      height: 250px;
      position: relative;
      overflow: hidden;
      background: #020b16;
    }

    .box-img-container img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s ease;
    }

    .pillar-box:hover .box-img-container img {
      transform: scale(1.06);
    }

    .img-ocean-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 65%;
      background: linear-gradient(180deg, transparent 0%, rgba(8, 26, 50, 0.95) 85%, var(--glass-card) 100%);
      pointer-events: none;
    }

    .box-stage-badge {
      position: absolute;
      top: 16px;
      left: 18px;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      padding: 6px 14px;
      border-radius: 100px;
      background: rgba(5, 16, 30, 0.9);
      border: 1px solid var(--ocean-cyan);
      color: var(--ocean-cyan);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(10px);
    }

    /* Box Content Body */
    .box-body {
      padding: 26px 28px 30px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }

    .box-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 25px;
      font-weight: 800;
      margin-bottom: 8px;
      color: #ffffff;
      letter-spacing: -0.5px;
    }

    .box-subtitle {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--ocean-cyan);
      margin-bottom: 18px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .box-points-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 13px;
      margin-bottom: 24px;
    }

    .box-points-list li {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      font-size: 14.5px;
      line-height: 1.55;
      color: var(--text-muted);
    }

    .box-points-list li strong {
      color: #f8fafc;
    }

    .point-bullet {
      color: var(--ocean-cyan);
      font-size: 16px;
      line-height: 1.2;
      flex-shrink: 0;
      text-shadow: 0 0 8px var(--ocean-cyan);
    }

    .box-metric-strip {
      margin-top: auto;
      padding: 14px 18px;
      background: rgba(4, 13, 24, 0.7);
      border-radius: 14px;
      border: 1px solid rgba(45, 224, 212, 0.18);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .metric-value-large {
      font-family: 'Space Grotesk', monospace;
      font-size: 21px;
      font-weight: 800;
      color: var(--ocean-cyan);
    }

    .metric-desc-small {
      font-size: 11.5px;
      color: var(--text-dim);
      font-weight: 600;
      text-align: right;
    }

    /* Footer Meta Specs */
    .ocean-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 22px 32px;
      border-radius: 20px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .meta-specs {
      display: flex;
      gap: 28px;
      flex-wrap: wrap;
    }

    .spec-unit {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .spec-key {
      font-size: 11px;
      font-family: 'Space Grotesk', sans-serif;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-dim);
    }

    .spec-val {
      font-size: 13.5px;
      font-weight: 700;
      color: #e2e8f0;
    }
  </style>
</head>
<body>

  <!-- WebGL Gerstner Ocean Swells Canvas -->
  <canvas id="oceanWavesCanvas"></canvas>
  <div class="ocean-atmosphere"></div>

  <div class="poster-wrap">

    <!-- Top Bar Navigation -->
    <header class="top-bar ocean-glass">
      <div class="brand-group">
        <div class="brand-icon-wave">
          <svg viewBox="0 0 24 24">
            <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.23 19.58 10.57 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/>
          </svg>
        </div>
        <div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="brand-title">CISHYA AI</span>
            <span class="v2-badge">INTELLIGENCE V2</span>
          </div>
          <p style="font-size:11px; color:var(--text-dim); margin-top:2px;">Oceanic Cognitive Architecture for IELTS Mastery</p>
        </div>
      </div>

      <div class="action-group">
        <button id="speechActionBtn" class="btn-ocean btn-speech-play" onclick="toggleSpeechPlayback()">
          <span id="speechBtnIcon">▶</span>
          <span id="speechBtnText">Play 30s Speech</span>
        </button>
        <button class="btn-ocean" onclick="toggleFullscreenPoster()">
          <span>⛶</span>
          <span>Full Poster</span>
        </button>
        <a href="investor_presentation_uz.html" class="btn-ocean" title="Go to Uzbek Deck">
          <span>🇺🇿</span>
          <span>Uzbek Deck</span>
        </a>
      </div>
    </header>

    <!-- 30-Second Synchronized Speech Teleprompter -->
    <section class="speech-dock ocean-glass">
      <div class="speech-head">
        <div class="live-pulse-wrap">
          <div class="pulse-dot"></div>
          <span class="speech-head-title">30-Second Executive Speech Teleprompter</span>
        </div>
        <div class="speech-timer" id="speechTimer">00:00 / 00:30</div>
      </div>

      <div class="teleprompter-stage">
        <p id="teleprompterText">
          Click <strong>"Play 30s Speech"</strong> above to launch the synchronized presentation. The 3 intelligence stages below will light up in real time!
        </p>
      </div>

      <div class="speech-progress-track">
        <div class="speech-progress-fill" id="speechFill"></div>
      </div>
    </section>

    <!-- Hero Title -->
    <section class="hero-strip">
      <div class="hero-badge-ocean">
        <span>🌊</span>
        <span>The Three Pillars of Cishya V2 Self-Intelligence</span>
      </div>
      <h1 class="hero-main-title">
        From Responsive Tool to <span class="ocean-gradient-text">Cognitive Intelligence</span>
      </h1>
      <p class="hero-desc">
        Cishya V2 operates in three distinct, connected phases: first it <strong>learns</strong> your unique acoustic and cognitive patterns, then it <strong>imitates</strong> both you and examiners, and finally it <strong>predicts</strong> your verified IELTS band score.
      </p>
    </section>

    <!-- THE THREE CORE BOXES -->
    <main class="three-box-grid">

      <!-- BOX 1: LEARNING ABOUT THE USER -->
      <article class="pillar-box ocean-glass" id="boxStage1">
        <div class="box-img-container">
          <img src="assets/v2/learning-user.jpg" onerror="this.onerror=null; this.src='public/assets/v2/learning-user.jpg';" alt="AI Learning About The User">
          <div class="img-ocean-overlay"></div>
          <span class="box-stage-badge">Stage 01 • Learn</span>
        </div>

        <div class="box-body">
          <h2 class="box-title">Learning About The User</h2>
          <div class="box-subtitle">Acoustic & Cognitive Ingestion</div>

          <ul class="box-points-list">
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Acoustic Fingerprinting:</strong> Continuously analyzes cadence, WPM fluctuations, and micro-pause rhythms via Silero VAD.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Cognitive Load Mapping:</strong> Detects hesitation spikes, filler usage, and vocabulary boundaries when speaking under timed pressure.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Zero-Inflation Profiling:</strong> Evaluates Fluency, Lexical Resource, Grammar, and Pronunciation against raw Cambridge audio benchmarks.</span>
            </li>
          </ul>

          <div class="box-metric-strip">
            <div>
              <div class="metric-value-large">120ms</div>
              <div style="font-size:11px; color:var(--text-dim);">Ingestion Speed</div>
            </div>
            <div class="metric-desc-small">
              4-Dimension Rubric<br>Deep Acoustic Profile
            </div>
          </div>
        </div>
      </article>

      <!-- BOX 2: IMITATING -->
      <article class="pillar-box ocean-glass" id="boxStage2">
        <div class="box-img-container">
          <img src="assets/v2/imitating-twin.jpg" onerror="this.onerror=null; this.src='public/assets/v2/imitating-twin.jpg';" alt="AI Imitating and Mirroring">
          <div class="img-ocean-overlay"></div>
          <span class="box-stage-badge">Stage 02 • Imitate</span>
        </div>

        <div class="box-body">
          <h2 class="box-title">Imitating</h2>
          <div class="box-subtitle">Digital Twin & Examiner Mirroring</div>

          <ul class="box-points-list">
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Learner Digital Twin:</strong> Replicates the student's exact vocal reflexes and slips so they hear and overcome their own blindspots.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Cambridge Examiner Mirroring:</strong> Simulates authentic examiner personalities—from supportive to rigorous and formal.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Stress Inoculation:</strong> Injects realistic conversational interruptions to build real-world speaking resilience before test day.</span>
            </li>
          </ul>

          <div class="box-metric-strip">
            <div>
              <div class="metric-value-large">94.8%</div>
              <div style="font-size:11px; color:var(--text-dim);">Twin Fidelity</div>
            </div>
            <div class="metric-desc-small">
              Real-Time Dynamic<br>Examiner Personas
            </div>
          </div>
        </div>
      </article>

      <!-- BOX 3: PREDICTING -->
      <article class="pillar-box ocean-glass" id="boxStage3">
        <div class="box-img-container">
          <img src="assets/v2/predicting-graph.jpg" onerror="this.onerror=null; this.src='public/assets/v2/predicting-graph.jpg';" alt="AI Predicting Trajectory">
          <div class="img-ocean-overlay"></div>
          <span class="box-stage-badge">Stage 03 • Predict</span>
        </div>

        <div class="box-body">
          <h2 class="box-title">Predicting</h2>
          <div class="box-subtitle">Trajectory Forecasting & Knowledge Graph</div>

          <ul class="box-points-list">
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Exam-Day Score Forecasting:</strong> Projects official IELTS band score outcomes with less than 0.15 band variance.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Shortest Vector Pathway:</strong> Computes the exact high-yield lexical and grammatical interventions to jump from Band 6.0 to 7.5+.</span>
            </li>
            <li>
              <span class="point-bullet">✦</span>
              <span><strong>Breakdown Interception:</strong> Forecasts test-day fatigue and panic triggers in advance, prescribing micro-targeted drills.</span>
            </li>
          </ul>

          <div class="box-metric-strip">
            <div>
              <div class="metric-value-large">&plusmn;0.12</div>
              <div style="font-size:11px; color:var(--text-dim);">Band Variance</div>
            </div>
            <div class="metric-desc-small">
              3.2x Accelerated<br>Score Progression
            </div>
          </div>
        </div>
      </article>

    </main>

    <!-- Footer Specifications -->
    <footer class="ocean-footer ocean-glass">
      <div class="meta-specs">
        <div class="spec-unit">
          <span class="spec-key">Ocean Core</span>
          <span class="spec-val">Gerstner Waves PBR</span>
        </div>
        <div class="spec-unit">
          <span class="spec-key">Cognitive Engine</span>
          <span class="spec-val">Cishya Meta-Graph V2</span>
        </div>
        <div class="spec-unit">
          <span class="spec-key">Calibration Benchmark</span>
          <span class="spec-val">10,000+ Cambridge Audios</span>
        </div>
        <div class="spec-unit">
          <span class="spec-key">Scoring Standard</span>
          <span class="spec-val">Zero Inflation Guaranteed</span>
        </div>
      </div>

      <div style="font-size:12px; color:var(--text-dim);">
        &copy; 2026 Cishya IELTS Prep. Confidential Executive Showcase.
      </div>
    </footer>

  </div>

  <!-- WebGL 3D Ocean Waves Engine -->
  <script>
    (function initOceanWaves() {
      const canvas = document.getElementById('oceanWavesCanvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        console.warn('WebGL not supported, falling back to CSS ocean');
        return;
      }

      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      window.addEventListener('resize', resize);
      resize();

      const vsSource = `
        attribute vec2 aPosition;
        void main() {
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `;

      // Fragment Shader: High-definition animated physical ocean waves with Gerstner swells and jewel-ocean color mapping
      const fsSource = `
        precision mediump float;
        uniform float uTime;
        uniform vec2 uResolution;

        void main() {
          vec2 uv = gl_FragCoord.xy / uResolution.xy;
          float aspect = uResolution.x / uResolution.y;

          // Oceanic Depth Palette matching Cishya platform home page
          vec3 deepSapphire = vec3(0.03, 0.10, 0.20); // #081a32 deep ocean trough
          vec3 emeraldTeal  = vec3(0.05, 0.38, 0.47); // #0c6278 crystal water body
          vec3 cyanCrest    = vec3(0.18, 0.88, 0.83); // #2de0d4 subsurface scattering crest
          vec3 foamWhite    = vec3(0.92, 0.98, 1.00); // Specular sea glints

          // Reconstruct dynamic coordinates for rolling swells
          float t = uTime * 0.45;
          vec2 p = vec2((uv.x - 0.5) * aspect * 6.0, (1.0 - uv.y) * 8.0);

          // 4 Multi-octave wave harmonics
          float wave1 = sin(p.x * 0.95 + p.y * 1.80 + t * 1.4);
          float wave2 = cos(p.x * 1.65 - p.y * 1.20 - t * 1.1);
          float wave3 = sin((p.x + p.y) * 2.2 + t * 2.1);
          float wave4 = cos((p.x * 0.7 - p.y * 2.5) + t * 0.9);

          float waveElevation = (wave1 * 0.45 + wave2 * 0.30 + wave3 * 0.15 + wave4 * 0.10);
          float crestFactor = smoothstep(0.15, 0.75, waveElevation + (1.0 - uv.y) * 0.35);

          // Surface normal pseudo-lighting
          float dX = cos(p.x * 1.8 + t) * 0.25;
          float dY = sin(p.y * 2.1 + t) * 0.30;
          vec3 normal = normalize(vec3(dX, 0.85, dY));

          vec3 lightDir = normalize(vec3(0.35, 0.65, 0.68));
          vec3 viewDir = normalize(vec3(0.0, 0.55, 0.83));
          float diffuse = max(dot(normal, lightDir), 0.0);
          vec3 halfV = normalize(lightDir + viewDir);
          float specular = pow(max(dot(normal, halfV), 0.0), 38.0);

          // Fresnel water rim
          float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

          // Blend ocean depth to crest
          vec3 oceanColor = mix(deepSapphire, emeraldTeal, clamp(uv.y * 1.1 + waveElevation * 0.2, 0.0, 1.0));
          oceanColor = mix(oceanColor, cyanCrest, crestFactor * 0.65);
          oceanColor += foamWhite * specular * 0.85;
          oceanColor += cyanCrest * fresnel * 0.42;

          // Soft horizon mist at the celestial top
          float mist = smoothstep(0.70, 1.0, uv.y);
          oceanColor = mix(oceanColor, vec3(0.02, 0.08, 0.15), mist * 0.80);

          gl_FragColor = vec4(oceanColor, 1.0);
        }
      `;

      function createShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn('Shader compile failed', gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      }

      const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn('Program link failed', gl.getProgramInfoLog(program));
        return;
      }

      gl.useProgram(program);

      const quadBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
      ]), gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(program, 'uTime');
      const uResolution = gl.getUniformLocation(program, 'uResolution');

      let startTime = performance.now();
      function renderLoop(now) {
        const elapsed = (now - startTime) * 0.001;
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        requestAnimationFrame(renderLoop);
      }
      requestAnimationFrame(renderLoop);
    })();
  </script>

  <!-- 30-Second Speech Synchronization Engine -->
  <script>
    const SPEECH_STAGES = [
      {
        start: 0,
        end: 10,
        boxId: 'boxStage1',
        tag: 'Stage 01 • Learn',
        text: "Welcome to Cishya AI V2. The journey begins with deep continuous learning. V2 doesn't just grade; it ingests your unique acoustic fingerprint, tracking your natural cadence, micro-pauses, and vocabulary boundaries under exam conditions."
      },
      {
        start: 10,
        end: 20,
        boxId: 'boxStage2',
        tag: 'Stage 02 • Imitate',
        text: "Next, Cishya imitates. By synthesizing an autonomous digital twin of your speech, the AI mirrors your exact hesitation points and grammatical reflexes, while simultaneously simulating rigorous Cambridge examiners to stress-test your conversational resilience."
      },
      {
        start: 20,
        end: 30,
        boxId: 'boxStage3',
        tag: 'Stage 03 • Predict',
        text: "Finally, Cishya predicts. Powered by a dynamic knowledge graph, V2 forecasts your exact exam-day band score and calculates the shortest mathematical pathway to Band 7.5 and beyond. This is self-intelligent IELTS mastery."
      }
    ];

    let isPlaying = false;
    let playTimer = 0;
    let tickerInterval = null;
    let audioCtx = null;

    // Web Audio Synthesizer Chime
    function playOceanChime(freq = 520) {
      try {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, audioCtx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } catch (e) {}
    }

    function toggleSpeechPlayback() {
      if (isPlaying) {
        pauseSpeechPlayback();
      } else {
        startSpeechPlayback();
      }
    }

    function startSpeechPlayback() {
      isPlaying = true;
      playOceanChime(560);
      document.getElementById('speechBtnText').innerText = 'Pause 30s Speech';
      document.getElementById('speechBtnIcon').innerText = '⏸';

      // Native SpeechSynthesis integration
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const fullScript = SPEECH_STAGES.map(s => s.text).join(' ');
        const utter = new SpeechSynthesisUtterance(fullScript);
        utter.rate = 1.05;
        utter.lang = 'en-US';

        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha')));
        if (englishVoice) {
          utter.voice = englishVoice;
        }
        window.speechSynthesis.speak(utter);
      }

      clearInterval(tickerInterval);
      tickerInterval = setInterval(() => {
        playTimer += 0.25;
        updatePresenterUI();

        if (playTimer >= 30) {
          stopSpeechPlayback();
        }
      }, 250);
    }

    function pauseSpeechPlayback() {
      isPlaying = false;
      document.getElementById('speechBtnText').innerText = 'Resume 30s Speech';
      document.getElementById('speechBtnIcon').innerText = '▶';
      clearInterval(tickerInterval);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
    }

    function stopSpeechPlayback() {
      isPlaying = false;
      playTimer = 0;
      clearInterval(tickerInterval);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      document.getElementById('speechBtnText').innerText = 'Replay 30s Speech';
      document.getElementById('speechBtnIcon').innerText = '↺';
      document.getElementById('speechFill').style.width = '100%';
      document.getElementById('speechTimer').innerText = '00:30 / 00:30';
      document.getElementById('teleprompterText').innerHTML = '✅ <strong>Presentation complete!</strong> Cishya AI V2 transforms learning, imitating, and predicting into verified IELTS success.';
      playOceanChime(880);

      document.querySelectorAll('.pillar-box').forEach(b => b.classList.remove('active-speech-box'));
    }

    function updatePresenterUI() {
      const currentSec = Math.min(30, playTimer);
      const pct = (currentSec / 30) * 100;
      document.getElementById('speechFill').style.width = pct + '%';

      const secDisplay = Math.floor(currentSec).toString().padStart(2, '0');
      document.getElementById('speechTimer').innerText = `00:${secDisplay} / 00:30`;

      // Find active stage
      const stage = SPEECH_STAGES.find(s => currentSec >= s.start && currentSec < s.end) || SPEECH_STAGES[SPEECH_STAGES.length - 1];

      if (stage) {
        document.getElementById('teleprompterText').innerHTML = `
          <span class="stage-tag-inline">${stage.tag}</span>
          ${stage.text}
        `;

        document.querySelectorAll('.pillar-box').forEach(box => {
          if (box.id === stage.boxId) {
            if (!box.classList.contains('active-speech-box')) {
              playOceanChime(640);
            }
            box.classList.add('active-speech-box');
          } else {
            box.classList.remove('active-speech-box');
          }
        });
      }
    }

    function toggleFullscreenPoster() {
      playOceanChime(750);
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.warn('Fullscreen failed', err);
        });
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    }
  </script>

</body>
</html>
"""

# 1. Write cishya_v2_ocean_poster.html in workspace root
workspace_poster = r"c:\Users\cishy\Documents\cishya IELTS prep\cishya_v2_ocean_poster.html"
with open(workspace_poster, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Wrote workspace poster: {workspace_poster}")

# 2. Overwrite cishya_v2_liquid_poster.html as well so both links work
liquid_poster = r"c:\Users\cishy\Documents\cishya IELTS prep\cishya_v2_liquid_poster.html"
with open(liquid_poster, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Wrote liquid poster alias: {liquid_poster}")

# 3. Write to artifact directory
artifact_dir = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2"
artifact_poster = os.path.join(artifact_dir, "cishya_v2_ocean_poster.html")
with open(artifact_poster, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Wrote artifact poster: {artifact_poster}")
