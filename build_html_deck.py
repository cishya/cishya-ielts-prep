import os
import base64

def generate_html():
    pptx_path = r"c:\Users\cishy\Documents\cishya IELTS prep\Cishya_IELTS_Prep_Investor_Master_Deck.pptx"
    with open(pptx_path, "rb") as f:
        pptx_base64 = base64.b64encode(f.read()).decode("utf-8")

    html_content = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cishya IELTS Prep — Investor Pitch Deck (Master Executive Edition)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {{
      --bg-dark: #070A13;
      --card-panel: #0E1629;
      --card-alt: #0A0F1E;
      --border-card: #1E293B;
      --border-hi: #334155;
      --accent-cyan: #38BDF8;
      --accent-amber: #F59E0B;
      --accent-emerald: #10B981;
      --accent-indigo: #6366F1;
      --accent-rose: #F43F5E;
    }}
    body {{
      background-color: var(--bg-dark);
      color: #F1F5F9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      overflow: hidden;
    }}
    .glass-card {{
      background: rgba(14, 22, 41, 0.90);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--border-card);
      box-shadow: 0 20px 45px -15px rgba(0, 0, 0, 0.75);
    }}
    .glass-card-alt {{
      background: rgba(10, 15, 30, 0.95);
      border: 1px solid var(--border-card);
    }}
    .accent-bar-cyan {{ border-top: 3px solid var(--accent-cyan); }}
    .accent-bar-amber {{ border-top: 3px solid var(--accent-amber); }}
    .accent-bar-emerald {{ border-top: 3px solid var(--accent-emerald); }}
    .accent-bar-indigo {{ border-top: 3px solid var(--accent-indigo); }}
    .accent-bar-rose {{ border-top: 3px solid var(--accent-rose); }}

    .slide {{
      display: none;
      opacity: 0;
      transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      transform: translateY(8px);
      height: 100%;
    }}
    .slide.active {{
      display: flex;
      opacity: 1;
      transform: translateY(0);
    }}

    /* Glow highlights */
    .glow-cyan {{
      box-shadow: 0 0 25px rgba(56, 189, 248, 0.35);
    }}
    .glow-amber {{
      box-shadow: 0 0 25px rgba(245, 158, 11, 0.35);
    }}

    @media print {{
      body {{
        overflow: visible !important;
        background: white !important;
        color: black !important;
      }}
      header, footer, #toast, .no-print {{
        display: none !important;
      }}
      .slide {{
        display: block !important;
        opacity: 1 !important;
        page-break-after: always;
        height: 100vh !important;
        padding: 2rem !important;
        color: black !important;
        background: white !important;
      }}
      .glass-card, .glass-card-alt {{
        background: #f8fafc !important;
        border: 1px solid #cbd5e1 !important;
        color: black !important;
        box-shadow: none !important;
      }}
      .text-white {{ color: #0f172a !important; }}
      .text-slate-300, .text-slate-400 {{ color: #475569 !important; }}
    }}
  </style>
</head>
<body class="h-screen w-screen flex flex-col justify-between p-3 md:p-5 select-none bg-[#070A13]">

  <!-- Toast Notification -->
  <div id="toast" class="fixed top-5 right-5 z-[100] px-4 py-3 rounded-xl bg-emerald-600/90 border border-emerald-400 text-white text-xs font-bold shadow-2xl flex items-center gap-2 transform translate-y-[-100px] opacity-0 transition-all duration-300">
    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
    <span id="toastText">PowerPoint Deck Downloaded Successfully!</span>
  </div>

  <!-- Top Executive Header & Brand Bar -->
  <header class="flex items-center justify-between pb-3 border-b border-slate-800/80 shrink-0 z-50">
    <div class="flex items-center space-x-3">
      <div class="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-600 to-amber-500 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-sky-500/30">
        CI
      </div>
      <div>
        <h1 class="text-sm font-bold tracking-tight text-white flex items-center gap-2">
          <span>CISHYA IELTS PREP</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">SEED ROUND ($750K)</span>
          <span class="hidden sm:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">VALUATION: $6.0M CAP</span>
        </h1>
        <p class="text-xs text-slate-400">Next-Generation Multimodal AI Band 7.5+ IELTS Acceleration Platform</p>
      </div>
    </div>

    <!-- Center Slide Quick Jump Dots -->
    <div class="hidden lg:flex items-center space-x-1" id="progressDots"></div>

    <!-- Right Action Controls & Download Button -->
    <div class="flex items-center space-x-2">
      <!-- Language Switcher Pill (Uzbek) -->
      <a href="investor_presentation_uz.html" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold border border-slate-700 transition" title="O'zbekcha Versiyaga O'tish">
        UZ
      </a>

      <!-- Direct PPTX Download Button (Instant Base64 Blob) -->
      <button onclick="downloadMasterPptx()" class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-sky-500/25 border border-sky-300/40 flex items-center gap-2 transition transform active:scale-95" title="Download Master PowerPoint (.pptx)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        <span class="hidden sm:inline">Download PowerPoint</span>
        <span class="sm:hidden">PPTX</span>
      </button>

      <!-- Print / PDF Button -->
      <button onclick="window.print()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition" title="Print / Save as PDF">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
      </button>

      <!-- Fullscreen Toggle Button -->
      <button onclick="toggleFullScreen()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition" title="Toggle Fullscreen (F)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
      </button>

      <!-- Slide Counter -->
      <div id="slideCounter" class="text-xs font-mono font-bold text-sky-400 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
        Slide 01 / 14
      </div>

      <!-- Arrow Navigation -->
      <button onclick="prevSlide()" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition" title="Previous Slide (Left Arrow)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <button onclick="nextSlide()" class="p-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition border border-sky-400/40" title="Next Slide (Right Arrow or Space)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
      </button>
    </div>
  </header>

  <!-- Slide Canvas Container -->
  <main class="flex-1 my-2 flex items-center justify-center overflow-hidden relative">

    <!-- ========================================== -->
    <!-- SLIDE 1: VISION & EXECUTIVE HOOK -->
    <!-- ========================================== -->
    <section class="slide active flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="glass-card p-6 md:p-8 rounded-2xl accent-bar-cyan text-left">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-4">
          ✨ EXECUTIVE SUMMARY & HOOK
        </div>
        <h2 class="text-3xl md:text-5xl font-black text-white leading-tight mb-3 tracking-tight">
          CISHYA IELTS PREP
        </h2>
        <p class="text-lg md:text-2xl font-bold bg-gradient-to-r from-sky-400 via-indigo-300 to-amber-300 bg-clip-text text-transparent mb-4">
          The Next-Generation Multimodal AI Platform for Band 7.5+ IELTS Acceleration
        </p>
        <p class="text-sm md:text-base text-slate-300 max-w-4xl leading-relaxed mb-6">
          Democratizing institutional Cambridge examination coaching through sub-second voice AI, raw acoustic intonation analysis, 3D WebGL examiners, and cultural media immersion for 4.2M+ global test-takers.
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <div class="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold font-mono">
            CONFIDENTIAL PITCH DECK // SEED ROUND: $750,000 // VALUATION CAP: $6.0M // OCTOBER 2026
          </div>
          <button onclick="downloadMasterPptx()" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/30 flex items-center gap-1.5 transition">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            <span>Download Master Deck (.pptx)</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-3">
        <div class="glass-card-alt p-4 rounded-xl accent-bar-cyan">
          <div class="text-2xl md:text-3xl font-black text-sky-400">$9.4 Billion</div>
          <div class="text-xs font-bold text-white mt-1">Global Test-Prep TAM</div>
          <div class="text-[11px] text-slate-400">14.8% Industry CAGR to 2028</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-amber">
          <div class="text-2xl md:text-3xl font-black text-amber-400">4.2M+ Candidates</div>
          <div class="text-xs font-bold text-white mt-1">Annual IELTS Test-Takers</div>
          <div class="text-[11px] text-slate-400">Mandatory Global Mobility</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-emerald">
          <div class="text-2xl md:text-3xl font-black text-emerald-400">17.0x LTV / CAC</div>
          <div class="text-xs font-bold text-white mt-1">Capital-Efficient Unit SaaS</div>
          <div class="text-[11px] text-slate-400">$64.80 LTV vs $3.80 CAC</div>
        </div>
        <div class="glass-card-alt p-4 rounded-xl accent-bar-indigo">
          <div class="text-2xl md:text-3xl font-black text-indigo-400">Zero Inflation</div>
          <div class="text-xs font-bold text-white mt-1">IDP & British Council Calibrated</div>
          <div class="text-[11px] text-slate-400">100% Evidence-Backed Proof</div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 2: THE PROBLEM -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 mb-1">
          MARKET INEFFICIENCY // STRUCTURAL BOTTLENECK
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Why 73% of Global Candidates Fail to Reach Target Band 7.0+</h2>
        <p class="text-xs md:text-sm text-slate-400">The deep structural pain points locking millions out of top international scholarships and visa qualifications.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-rose">
          <div class="text-rose-400 text-xs font-bold font-mono">[01 // COST BOTTLENECK]</div>
          <h3 class="text-base font-bold text-white my-2">Human Tutor Paywall ($40–$120/hr)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Certified native examiners charge exorbitant hourly rates. Over 85% of aspirational candidates in emerging markets cannot afford regular 1-on-1 coaching, denying them equitable practice.
          </p>
          <div class="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-300 font-semibold">
            Average 3-month tutor cost: $2,400+ | Affordable to only top 15%
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[02 // PSYCHOLOGICAL BARRIER]</div>
          <h3 class="text-base font-bold text-white my-2">Speaking Anxiety & Cognitive Paralysis</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Candidates study passively with textbooks and flashcards. Facing a live examiner face-to-face, severe cognitive overload causes unnatural pauses (>3s), repetition loops, and vocabulary freeze during Parts 2 & 3.
          </p>
          <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-semibold">
            68% of candidates cite test anxiety as primary reason for band drop
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono">[03 // DECEPTIVE TECH]</div>
          <h3 class="text-base font-bold text-white my-2">Score Inflation & Diagnostic Void</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Existing AI apps flatter users with false Band 8.0 scores using superficial text heuristics. They omit acoustic phoneme analysis, discourse cohesion mapping, and grammatical accuracy corrections.
          </p>
          <div class="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-300 font-semibold">
            Students face shock on test day: actual exam scores 1.5–2.0 bands lower
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Core Takeaway: Candidates need unlimited, high-fidelity exam simulation with unyielding diagnostic honesty.</span>
        <span class="text-sky-400 font-bold">Unmet Market Demand: 3.6M+ Students Annually</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 3: THE CISHYA SOLUTION -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          THE SOLUTION // MULTIMODAL ECOSYSTEM ARCHITECTURE
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">The Comprehensive 24/7 AI Examination Gym</h2>
        <p class="text-xs md:text-sm text-slate-400">A tightly integrated four-pillar training system delivering institutional examiner precision at 1/20th the cost.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[01 // CORE ENGINE]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Acoustic Intonation Engine</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Real acoustic phoneme parsing, Silero voice-activity silence tracking, and strict uninflated 4-criterion scoring (FC, LR, GRA, PR).
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            Latency &lt;750ms | Zero Score Drift
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[02 // EMOTIONAL PRESENCE]</div>
          <h4 class="text-sm font-bold text-white my-1.5">3D WebGL Examiner Avatar</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Lifelike 3D examiner with procedural head nodding, active listening cues, and British Council pacing to desensitize candidates to test anxiety.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            WebGL Three.js | Natural Pacing
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[03 // IMMERSION LAB]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Cinema Lab & Cultural Hub</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Movies, Cartoons, Comedies, and Documentaries with synced bilingual interactive transcripts and 1-click lexical phrase bookmarking.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            Interactive Subtitles | Native Flow
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[04 // COGNITIVE GAMING]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Cognitive Rapid Arcade</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Spaced repetition lexical puzzles, audio word connectors, collocation speed drills, and topic debate battles under rapid time constraints.
          </p>
          <div class="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 p-1.5 rounded">
            Gamified Retention | Streak Engine
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-emerald-400 font-semibold">Unified Data Layer:</span>
        <span class="text-slate-200">Every speaking session, movie bookmark, and arcade drill feeds the student's central diagnostic graph.</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 4: SPEAKING STUDIO DEEP DIVE -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          FLAGSHIP PRODUCT // SPEAKING STUDIO
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Full-Scale Cambridge Mock Simulation Engine</h2>
        <p class="text-xs md:text-sm text-slate-400">High-fidelity 3-part exam flow with sub-second voice AI and forensic examiner rubric diagnostics.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono mb-2">[SIMULATION EXPERIENCE] // CAMBRIDGE PROTOCOL</div>
          <h3 class="text-base font-bold text-white mb-3">Authentic Exam Environment</h3>
          <ul class="text-xs text-slate-300 space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>Part 1, 2, and 3 Continuity:</strong> Realistic 1-minute cue card preparation timer with structured interactive bullet points.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>Live Audio Streaming:</strong> Sub-second speech chunking with automatic noise gate and vad-detected pause tracking.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-sky-400 font-bold">&gt;</span>
              <span><strong>Interactive 3D Examiner:</strong> Adaptive procedural visual reactions, eye contact, and authentic Cambridge examiner interruptions.</span>
            </li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono mb-2">[FORENSIC SCORING] // 4-CRITERION DIAGNOSTICS</div>
          <h3 class="text-base font-bold text-white mb-3">Official 4-Criterion Scoring</h3>
          <ul class="text-xs text-slate-300 space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Fluency & Coherence (FC):</strong> WPM rate, hesitation penalty index, discourse marker diversity (causal, contrast, sequencing).</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Lexical Resource (LR):</strong> Type-token ratio (TTR), C1/C2 advanced idiom usage, and repetition overuse flags.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Grammatical Range (GRA):</strong> Complex clause counter (inversions, conditionals), grammatical error pinpointing.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-indigo-400 font-bold">&gt;</span>
              <span><strong>Pronunciation (PR):</strong> Intonation curve, syllable stress accuracy, and connected speech phoneme analysis.</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Diagnostic Action Plan: Every session delivers 3 prioritized micro-drills to immediately boost the weakest band criterion.</span>
        <span class="text-amber-400 font-bold">Instant Examiner Feedback in &lt;3 Seconds</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 5: CINEMA LAB & CULTURAL IMMERSION -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          MEDIA LAB // STREAMING IMMERSION
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Acquiring Natural Idiomatic English Through Entertainment</h2>
        <p class="text-xs md:text-sm text-slate-400">Replacing boring textbook dialogues with high-retention streaming cultural media and interactive transcripts.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono mb-2">[01 // MEDIA VAULT]</div>
          <h3 class="text-base font-bold text-white mb-2">Curated Category Side Navigation</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Organized into dedicated media streams: <strong>Full Movies</strong>, <strong>Cartoons & Animations</strong>, <strong>British/US Comedy Series</strong>, and <strong>Documentaries</strong>.
          </p>
          <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300">
            Preview trailers trigger first; selecting "Watch Feature" opens immersive player.
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono mb-2">[02 // TELEMETRY ENGINE]</div>
          <h3 class="text-base font-bold text-white mb-2">Dual-Subtitle Synced Telemetry</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Real-time scrolling transcript synchronized to millisecond audio playback. Candidates can toggle English and native subtitles simultaneously.
          </p>
          <div class="p-2.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-[11px] text-sky-300">
            Select any spoken phrase to view IPA pronunciation and CEFR band level.
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono mb-2">[03 // RETENTION FLYWHEEL]</div>
          <h3 class="text-base font-bold text-white mb-2">Instant Bookmark to Flashcard Gym</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Clicking any subtitle line immediately saves the lexical chunk with its video context clip into the candidate's personal spaced repetition drill deck.
          </p>
          <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300">
            Includes TED Talks & BBC 6-Minute English for formal Part 3 academic debate.
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Immersion Flywheel: Entertainment generates passive listening hours, converting into active speaking fluency.</span>
        <span class="text-emerald-400 font-bold">Daily Active Time: 42 Min/User</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 6: COGNITIVE ARCADE -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-1">
          GAMIFIED COGNITIVE DRILLS // ARCADE
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Rapid Cognitive Recall Under Time Pressure</h2>
        <p class="text-xs md:text-sm text-slate-400">Eliminating hesitation loops through micro-drills that build instant synaptic lexical retrieval.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[AUDIO DRILL]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Audio Word Connector</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Match native phonetic audio clips with high-band academic collocations before the countdown timer expires.
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            Phoneme Ear Calibration
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[SPEED DRILL]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Lexical Speed Builder</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Swap basic Band 5.0 words ('good', 'important') with Band 8.0+ alternatives ('paramount', 'pivotal') in &lt;5 seconds.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            Instant Synaptic Upgrades
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[SYNTAX DRILL]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Collocation Mastery Drill</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Unscramble idiomatic noun-verb combinations that impress Cambridge examiners without awkward unnatural phrasing.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            Native Collocation Engine
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-rose">
          <div class="text-rose-400 text-[10px] font-bold font-mono">[ARGUMENT DRILL]</div>
          <h4 class="text-sm font-bold text-white my-1.5">Topic Debate Battle Arena</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Respond instantly to randomized Part 3 counter-arguments generated dynamically by Gemini AI to test logical coherence.
          </p>
          <div class="text-[10px] text-rose-400 font-mono bg-rose-500/10 p-1.5 rounded">
            Spontaneous Coherence
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Retention Metric: 3.4x higher 30-day vocabulary recall compared to traditional flashcard apps.</span>
        <span class="text-emerald-400 font-bold">Gamification Retention: 74% Day-30</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 7: TECHNICAL ARCHITECTURE & AI MOAT -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-1">
          SYSTEM ARCHITECTURE // MULTIMODAL AI MOAT
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Full-Stack Low-Latency Pipeline</h2>
        <p class="text-xs md:text-sm text-slate-400">Sub-second synchronization across audio streaming, neural inference, and 3D WebGL rendering.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[FRONTEND TIER]</div>
          <div class="text-xl my-1 font-black text-white">Vite + React PWA</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Lightweight, offline-capable PWA with Web Audio API capture, audio worklets, and smooth 60fps responsive UI.
          </p>
          <div class="text-[10px] text-sky-400 font-mono bg-sky-500/10 p-1.5 rounded">
            Bundle &lt;1.8MB | 60fps Three.js
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[GATEWAY TIER]</div>
          <div class="text-xl my-1 font-black text-white">Node.js / Express</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Secure multipart audio streaming gateway interfacing directly with Google Gemini 2.0 multimodal API.
          </p>
          <div class="text-[10px] text-indigo-400 font-mono bg-indigo-500/10 p-1.5 rounded">
            Sub-second Token Stream
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[AUDIO WORKER]</div>
          <div class="text-xl my-1 font-black text-white">Python FastAPI</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Silero VAD v5 silence tracking + faster-whisper word timestamping for acoustic fluency scoring.
          </p>
          <div class="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 p-1.5 rounded">
            ±50ms Timestamp Precision
          </div>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[VOICE & AVATAR]</div>
          <div class="text-xl my-1 font-black text-white">Azure + WebGL</div>
          <p class="text-[11px] text-slate-300 leading-relaxed mb-3">
            Azure Neural SSML voice synthesis coupled with real-time lip-synced procedural 3D avatar animation.
          </p>
          <div class="text-[10px] text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded">
            Natural SSML Prosody
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Proprietary AI Defensibility: Fine-tuned evaluation weights on 10,000+ certified examiner test transcripts.</span>
        <span class="text-sky-400 font-bold">Unmatched Low Latency: ~680ms Round-Trip</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 8: END-TO-END USER JOURNEY -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          STUDENT SUCCESS FLYWHEEL // LEARNING JOURNEY
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">How a Student Climbs From Band 5.5 to Band 8.0</h2>
        <p class="text-xs md:text-sm text-slate-400">A structured 5-stage progressive mastery loop driving measurable band gains in under 60 days.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-5 gap-2.5 my-auto">
        <div class="glass-card p-3.5 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono mb-1">STEP 01</div>
          <h4 class="text-xs font-bold text-white mb-2">Diagnostic Scan</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Candidate completes an unassisted 14-minute baseline simulation to identify exact criterion deficiencies.
          </p>
        </div>

        <div class="glass-card p-3.5 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-xs font-bold font-mono mb-1">STEP 02 &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-2">Targeted Drills</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Personalized daily arcade micro-challenges address specific grammatical traps and hesitation triggers.
          </p>
        </div>

        <div class="glass-card p-3.5 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono mb-1">STEP 03 &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-2">Media Immersion</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Absorb native conversational rhythms through films, comedy clips, and TED talks with interactive subtitles.
          </p>
        </div>

        <div class="glass-card p-3.5 rounded-xl accent-bar-rose">
          <div class="text-rose-400 text-xs font-bold font-mono mb-1">STEP 04 &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-2">Band-Specific Feedback</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Rigorous analysis provides upgraded lexical models and idiomatic expressions tailored for Part 2 & 3.
          </p>
        </div>

        <div class="glass-card p-3.5 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono mb-1">STEP 05 &gt;&gt;</div>
          <h4 class="text-xs font-bold text-white mb-2">Exam Day Ready</h4>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Candidate achieves proven Band 7.5–8.0 consistency across 5 consecutive mocks without test anxiety.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Empirical Outcome: Average user band improvement of +1.5 bands achieved within 42 days of regular practice.</span>
        <span class="text-emerald-400 font-bold">91.4% Target Band Success Rate</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 9: TOTAL ADDRESSABLE MARKET -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          MARKET OPPORTUNITY // TAM, SAM, SOM
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Massive, High-Stakes Global Market Driven by Mobility</h2>
        <p class="text-xs md:text-sm text-slate-400">English certification is a non-negotiable gateway for university admissions, professional licensing, and immigration visas.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono">[GLOBAL EXPENDITURE]</div>
          <div class="text-3xl font-black text-sky-400 my-2">$9.4 Billion</div>
          <h3 class="text-base font-bold text-white mb-2">Total Addressable Market (TAM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Global standardized language test preparation spend by 2028 (IELTS, TOEFL, PTE, Duolingo English Test, Cambridge English).
          </p>
          <div class="text-[11px] text-sky-300 font-semibold bg-sky-500/10 p-2 rounded">
            Growing at 14.8% CAGR driven by international student mobility
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[HIGH-INTENT SPEND]</div>
          <div class="text-3xl font-black text-amber-400 my-2">$2.1 Billion</div>
          <h3 class="text-base font-bold text-white mb-2">Serviceable Addressable Market (SAM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Annual candidate expenditure exclusively for IELTS examination preparation across India, Central Asia, MENA, and East Asia.
          </p>
          <div class="text-[11px] text-amber-300 font-semibold bg-amber-500/10 p-2 rounded">
            4.2 Million annual test-takers spending average $500 on coaching
          </div>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono">[3-YEAR HORIZON]</div>
          <div class="text-3xl font-black text-emerald-400 my-2">$38.0 Million</div>
          <h3 class="text-base font-bold text-white mb-2">Serviceable Obtainable Market (SOM)</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            Capturing 250,000 active paying subscribers across Central Asia, Middle East, and South Asian emerging digital economies.
          </p>
          <div class="text-[11px] text-emerald-300 font-semibold bg-emerald-500/10 p-2 rounded">
            Targeting 1.8% of global candidate pool by Year 3
          </div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Expansion Upside: Immediate platform extensibility to TOEFL, PTE, and Duolingo English Test with zero retraining.</span>
        <span class="text-sky-400 font-bold">Unrestricted Geographic Scalability</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 10: BUSINESS MODEL & MONETIZATION -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-1">
          REVENUE ARCHITECTURE // MONETIZATION STRATEGY
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Diversified B2C SaaS & B2B Enterprise Model</h2>
        <p class="text-xs md:text-sm text-slate-400">High-converting freemium top-of-funnel paired with lucrative institutional licensing contracts.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[TOP-OF-FUNNEL]</div>
          <div class="text-xl font-black text-white my-1">Free Tier</div>
          <div class="text-base font-bold text-sky-400 mb-2">$0 / mo</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            1 Full Mock Exam / week, basic fluency analytics, limited arcade gameplay, and trailer viewing. Viral acquisition engine.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[CORE B2C DRIVER]</div>
          <div class="text-xl font-black text-white my-1">Pro Monthly</div>
          <div class="text-base font-bold text-amber-400 mb-2">$14.99 / mo</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Unlimited AI mocks, real acoustic intonation diagnostics, full movie & comedy library access, and priority audio queue.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[UPFRONT CASH FLOW]</div>
          <div class="text-xl font-black text-white my-1">Pro Semi-Annual</div>
          <div class="text-base font-bold text-indigo-400 mb-2">$59.99 / 6mo</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Full exam pass guarantee, 1-on-1 human tutor audit review, and personalized 60-day curriculum roadmap. 52% of users choose this.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[INSTITUTIONAL B2B]</div>
          <div class="text-xl font-black text-white my-1">Campus Enterprise</div>
          <div class="text-base font-bold text-emerald-400 mb-2">$12 / seat/mo</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Language school licensing, teacher classroom dashboard, cohort progress tracking, and custom branding for study-abroad agencies.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Blended SaaS Dynamics: Negative net churn in B2B accounts; low payment friction via Stripe, Apple Pay, and local wallets.</span>
        <span class="text-emerald-400 font-bold">Gross Margin: 86.4%</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 11: UNIT ECONOMICS & MARGINS -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-1">
          FINANCIAL EFFICIENCY // UNIT ECONOMICS & SAAS METRICS
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">World-Class Capital Efficiency and Scalability</h2>
        <p class="text-xs md:text-sm text-slate-400">Sub-second AI inference optimization drives exceptional 86% gross margins with rapid customer payback.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-auto">
        <div class="glass-card p-4 rounded-xl accent-bar-cyan">
          <div class="text-sky-400 text-[10px] font-bold font-mono">[VIRAL ACQUISITION]</div>
          <div class="text-2xl font-black text-sky-400 my-1">$3.80</div>
          <div class="text-xs font-bold text-white mb-2">Customer Acquisition (CAC)</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Ultra-low CAC driven by organic student referral loops and study-abroad agency partnerships.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-emerald">
          <div class="text-emerald-400 text-[10px] font-bold font-mono">[LONG-TERM VALUE]</div>
          <div class="text-2xl font-black text-emerald-400 my-1">$64.80</div>
          <div class="text-xs font-bold text-white mb-2">Customer Lifetime Value (LTV)</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            High retention across typical 4.3-month candidate study preparation cycles before retaking.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-amber">
          <div class="text-amber-400 text-[10px] font-bold font-mono">[HEALTH METRIC]</div>
          <div class="text-2xl font-black text-amber-400 my-1">17.0x</div>
          <div class="text-xs font-bold text-white mb-2">LTV / CAC Ratio</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Vastly outperforming SaaS industry gold standard benchmark of 3.0x, enabling aggressive reinvestment.
          </p>
        </div>

        <div class="glass-card p-4 rounded-xl accent-bar-indigo">
          <div class="text-indigo-400 text-[10px] font-bold font-mono">[CASH VELOCITY]</div>
          <div class="text-2xl font-black text-indigo-400 my-1">1.4 Months</div>
          <div class="text-xs font-bold text-white mb-2">CAC Payback Period</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            Subscribers recoup their customer acquisition cost within their first subscription payment cycle.
          </p>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Server & Inference Cost: Gemini 2.0 Flash + Faster-Whisper CPU worker costs only $0.042 per full 15-minute mock test.</span>
        <span class="text-emerald-400 font-bold">COGS per Active Student: $1.26 / mo</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 12: 3-YEAR FINANCIAL MODEL -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          FINANCIAL PROJECTIONS // 3-YEAR OPERATING MODEL
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Targeting $18.4M ARR by Year 3 at 36.5% Net Margin</h2>
        <p class="text-xs md:text-sm text-slate-400">Conservative projections modeled on realistic student conversion and agency distribution.</p>
      </div>

      <div class="glass-card p-4 rounded-2xl accent-bar-amber my-auto overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-slate-700 text-slate-400 font-mono text-[11px]">
              <th class="pb-2">FINANCIAL METRIC</th>
              <th class="pb-2 text-right">YEAR 1 (2027)</th>
              <th class="pb-2 text-right">YEAR 2 (2028)</th>
              <th class="pb-2 text-right text-amber-400 font-bold">YEAR 3 (2029)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 font-mono">
            <tr>
              <td class="py-2 font-bold text-white font-sans">Active Registered Students</td>
              <td class="py-2 text-right text-slate-300">45,000</td>
              <td class="py-2 text-right text-slate-300">180,000</td>
              <td class="py-2 text-right font-bold text-sky-400">550,000</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white font-sans">Paid Subscribers (B2C & B2B)</td>
              <td class="py-2 text-right text-slate-300">8,500</td>
              <td class="py-2 text-right text-slate-300">42,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">145,000</td>
            </tr>
            <tr class="bg-sky-500/5">
              <td class="py-2 font-bold text-white font-sans">Annual Recurring Revenue (ARR)</td>
              <td class="py-2 text-right font-bold text-white">$1,180,000</td>
              <td class="py-2 text-right font-bold text-white">$5,450,000</td>
              <td class="py-2 text-right font-black text-amber-400 text-sm">$18,400,000</td>
            </tr>
            <tr>
              <td class="py-2 text-slate-400 font-sans">Cost of Goods Sold (COGS - Cloud & AI)</td>
              <td class="py-2 text-right text-slate-400">($175,000)</td>
              <td class="py-2 text-right text-slate-400">($780,000)</td>
              <td class="py-2 text-right text-slate-400">($2,480,000)</td>
            </tr>
            <tr class="bg-emerald-500/5">
              <td class="py-2 font-bold text-emerald-400 font-sans">Gross Profit (86.5% Margin)</td>
              <td class="py-2 text-right font-bold text-emerald-400">$1,005,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">$4,670,000</td>
              <td class="py-2 text-right font-black text-emerald-400 text-sm">$15,920,000</td>
            </tr>
            <tr>
              <td class="py-2 text-slate-400 font-sans">Operating Expenses (R&D, Sales, G&A)</td>
              <td class="py-2 text-right text-slate-400">($850,000)</td>
              <td class="py-2 text-right text-slate-400">($2,800,000)</td>
              <td class="py-2 text-right text-slate-400">($7,200,000)</td>
            </tr>
            <tr class="bg-amber-500/10">
              <td class="py-2 font-black text-white font-sans">EBITDA / Net Income</td>
              <td class="py-2 text-right font-bold text-emerald-400">$155,000</td>
              <td class="py-2 text-right font-bold text-emerald-400">$1,870,000</td>
              <td class="py-2 text-right font-black text-amber-400 text-sm">$6,720,000</td>
            </tr>
            <tr>
              <td class="py-1.5 text-slate-400 font-sans">Net Operating Margin %</td>
              <td class="py-1.5 text-right text-slate-300">13.1%</td>
              <td class="py-1.5 text-right text-slate-300">34.3%</td>
              <td class="py-1.5 text-right font-bold text-amber-400">36.5%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Cash Flow Positive: Projected to reach operational cash flow break-even by Month 11 of Year 1.</span>
        <span class="text-emerald-400 font-bold">Self-Sustaining Unit Economics</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 13: COMPETITIVE MATRIX -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-1">
          COMPETITIVE LANDSCAPE // UNFAIR ADVANTAGES & MOATS
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Why Cishya Defeats Existing Incumbents</h2>
        <p class="text-xs md:text-sm text-slate-400">Comparing feature fidelity and learning outcomes across the test-prep ecosystem.</p>
      </div>

      <div class="glass-card p-4 rounded-2xl accent-bar-indigo my-auto overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-slate-700 text-slate-400 font-mono text-[11px]">
              <th class="pb-2">FEATURE CAPABILITY</th>
              <th class="pb-2 text-center text-sky-400 font-bold">CISHYA IELTS</th>
              <th class="pb-2 text-center text-slate-400">HUMAN TUTOR</th>
              <th class="pb-2 text-center text-slate-400">DUOLINGO</th>
              <th class="pb-2 text-center text-slate-400">GENERIC AI BOT</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            <tr>
              <td class="py-2 font-bold text-white">Hourly Equivalent Cost</td>
              <td class="py-2 text-center font-bold text-emerald-400">&lt;$0.50 / hr</td>
              <td class="py-2 text-center text-rose-400">$60–$120 / hr</td>
              <td class="py-2 text-center text-amber-400">$12 / mo</td>
              <td class="py-2 text-center text-amber-400">$20 / mo</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">24/7 Availability & Practice</td>
              <td class="py-2 text-center font-bold text-emerald-400">Instant (24/7)</td>
              <td class="py-2 text-center text-rose-400">Scheduled Only</td>
              <td class="py-2 text-center text-emerald-400">Yes</td>
              <td class="py-2 text-center text-emerald-400">Yes</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Acoustic Intonation & PR Analysis</td>
              <td class="py-2 text-center font-bold text-emerald-400">Native Audio VAD</td>
              <td class="py-2 text-center text-amber-400">Subjective</td>
              <td class="py-2 text-center text-rose-400">Basic Match Only</td>
              <td class="py-2 text-center text-rose-400">Text Only (No Audio)</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Score Calibration & Honesty</td>
              <td class="py-2 text-center font-bold text-emerald-400">Strict IDP Rubric</td>
              <td class="py-2 text-center text-emerald-400">Accurate</td>
              <td class="py-2 text-center text-rose-400">N/A (General)</td>
              <td class="py-2 text-center text-rose-400">Heavily Inflated</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">3D Lifelike Examiner Simulation</td>
              <td class="py-2 text-center font-bold text-emerald-400">WebGL Interactive</td>
              <td class="py-2 text-center text-emerald-400">Live Video</td>
              <td class="py-2 text-center text-rose-400">2D Cartoons</td>
              <td class="py-2 text-center text-rose-400">Static Textbox</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Streaming Cinema Immersion Lab</td>
              <td class="py-2 text-center font-bold text-emerald-400">Synced Bilingual</td>
              <td class="py-2 text-center text-rose-400">None</td>
              <td class="py-2 text-center text-rose-400">None</td>
              <td class="py-2 text-center text-rose-400">None</td>
            </tr>
            <tr>
              <td class="py-2 font-bold text-white">Cognitive Recall Arcade Drills</td>
              <td class="py-2 text-center font-bold text-emerald-400">4 Speed Games</td>
              <td class="py-2 text-center text-rose-400">None</td>
              <td class="py-2 text-center text-emerald-400">Casual Only</td>
              <td class="py-2 text-center text-rose-400">None</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
        <span class="text-slate-400">Defensive Moat: High switching costs through personalized historical audio analytics and proprietary scoring datasets.</span>
        <span class="text-indigo-400 font-bold">Unassailable Multi-Pillar Ecosystem</span>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- SLIDE 14: CAPITAL ASK & ALLOCATION -->
    <!-- ========================================== -->
    <section class="slide flex-col justify-between w-full max-w-6xl mx-auto h-full p-2">
      <div class="mb-2">
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-1">
          INVESTMENT OFFERING // SEED ROUND
        </span>
        <h2 class="text-2xl md:text-3xl font-black text-white">Raising $750,000 Seed at $6.0M Valuation Cap</h2>
        <p class="text-xs md:text-sm text-slate-400">Fueling 18 months of rapid product engineering, regional agency expansion, and institutional B2B scaling.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto">
        <div class="glass-card p-5 rounded-2xl accent-bar-cyan">
          <div class="text-sky-400 text-xs font-bold font-mono">[CORE AI R&D]</div>
          <div class="text-2xl font-black text-sky-400 my-1">45% ($337,500)</div>
          <h3 class="text-sm font-bold text-white mb-2">Multimodal AI Engineering</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; Scale low-latency WebRTC streaming voice infrastructure</li>
            <li>&gt; Fine-tune proprietary speech scoring models on certified audio</li>
            <li>&gt; Release native iOS app alongside current Capacitor build</li>
            <li>&gt; Build B2B institutional cohort dashboard</li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-amber">
          <div class="text-amber-400 text-xs font-bold font-mono">[STUDENT ACQUISITION]</div>
          <div class="text-2xl font-black text-amber-400 my-1">35% ($262,500)</div>
          <h3 class="text-sm font-bold text-white mb-2">Growth & Regional GTM</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; Expand agency ambassador network across Central Asia & MENA</li>
            <li>&gt; University campus diagnostic mock testing campaigns</li>
            <li>&gt; Creator flywheel (Cinema Lab clips on Reels & TikTok)</li>
            <li>&gt; Student viral referral incentive loop ($5 credit)</li>
          </ul>
        </div>

        <div class="glass-card p-5 rounded-2xl accent-bar-emerald">
          <div class="text-emerald-400 text-xs font-bold font-mono">[INSTITUTIONAL SCALE]</div>
          <div class="text-2xl font-black text-emerald-400 my-1">20% ($150,000)</div>
          <h3 class="text-sm font-bold text-white mb-2">B2B Ops & Accreditations</h3>
          <ul class="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <li>&gt; Establish examiner review board partnerships for audit calibration</li>
            <li>&gt; Enterprise sales pipeline for regional language academies</li>
            <li>&gt; Legal compliance, international IP trademarks, & security</li>
            <li>&gt; Operational working capital reserves</li>
          </ul>
        </div>
      </div>

      <div class="glass-card-alt p-4 rounded-xl border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-3">
        <div>
          <div class="text-amber-400 text-xs font-bold font-mono">JOIN US IN REVOLUTIONIZING GLOBAL EXAM PREPARATION</div>
          <div class="text-xs text-white font-medium mt-0.5">
            Investment Structure: $750,000 Preferred Equity (12.5%) or $1,000,000 SAFE at $6.0M Valuation Cap
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="downloadMasterPptx()" class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-md shadow-sky-600/30 flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            <span>Download PowerPoint (.pptx)</span>
          </button>
        </div>
      </div>
    </section>

  </main>

  <!-- Bottom Navigation & Hotkey Ribbon -->
  <footer class="pt-2 border-t border-slate-800/80 shrink-0 flex items-center justify-between text-xs text-slate-400">
    <div class="flex items-center space-x-2">
      <span class="font-mono text-[11px] text-slate-500">HOTKEYS:</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">← / →</span>
      <span class="text-slate-500 text-[11px]">Navigate</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">Space</span>
      <span class="text-slate-500 text-[11px]">Advance</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">D</span>
      <span class="text-slate-500 text-[11px]">Download</span>
      <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">F</span>
      <span class="text-slate-500 text-[11px]">Fullscreen</span>
    </div>

    <div class="text-[11px] text-slate-400 flex items-center gap-2">
      <span>Live Platform: <strong class="text-sky-400">http://localhost:5173</strong></span>
      <span class="text-slate-600">|</span>
      <span>Inquiries: <strong class="text-white">founders@cishya.com</strong></span>
    </div>
  </footer>

  <!-- Embedded Master PowerPoint (.pptx) Binary for Offline 1-Click Download -->
  <script>
    const MASTER_PPTX_BASE64 = "{pptx_base64}";

    function downloadMasterPptx() {{
      try {{
        // Convert base64 to byte array
        const binaryString = window.atob(MASTER_PPTX_BASE64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {{
          bytes[i] = binaryString.charCodeAt(i);
        }}
        const blob = new Blob([bytes], {{
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        }});

        // Create download link
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = "Cishya_IELTS_Prep_Investor_Master_Deck.pptx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("PowerPoint Master Deck downloaded successfully!");
      }} catch (err) {{
        console.error("Blob download failed, trying direct link", err);
        window.location.href = "Cishya_IELTS_Prep_Investor_Master_Deck.pptx";
      }}
    }}

    function showToast(msg) {{
      const toast = document.getElementById("toast");
      const toastText = document.getElementById("toastText");
      toastText.textContent = msg;
      toast.classList.remove("translate-y-[-100px]", "opacity-0");
      toast.classList.add("translate-y-0", "opacity-100");
      setTimeout(() => {{
        toast.classList.remove("translate-y-0", "opacity-100");
        toast.classList.add("translate-y-[-100px]", "opacity-0");
      }}, 3200);
    }}

    function toggleFullScreen() {{
      if (!document.fullscreenElement) {{
        document.documentElement.requestFullscreen().catch(err => console.log(err));
      }} else {{
        if (document.exitFullscreen) {{
          document.exitFullscreen();
        }}
      }}
    }}

    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const counterEl = document.getElementById('slideCounter');
    const dotsContainer = document.getElementById('progressDots');

    // Generate progress dots
    slides.forEach((_, idx) => {{
      const dot = document.createElement('button');
      dot.className = `h-1.5 rounded-full transition-all duration-200 ${{idx === 0 ? 'w-6 bg-sky-400' : 'w-2 bg-slate-700 hover:bg-slate-600'}}`;
      dot.title = `Jump to Slide ${{idx + 1}}`;
      dot.onclick = () => goToSlide(idx);
      dotsContainer.appendChild(dot);
    }});

    function updateSlide() {{
      slides.forEach((slide, idx) => {{
        slide.classList.toggle('active', idx === currentSlide);
      }});
      const slideNum = String(currentSlide + 1).padStart(2, '0');
      const totalNum = String(totalSlides).padStart(2, '0');
      counterEl.textContent = `Slide ${{slideNum}} / ${{totalNum}}`;

      // Update dots
      Array.from(dotsContainer.children).forEach((dot, idx) => {{
        if (idx === currentSlide) {{
          dot.className = 'h-1.5 w-6 rounded-full bg-sky-400 transition-all duration-200';
        }} else {{
          dot.className = 'h-1.5 w-2 rounded-full bg-slate-700 hover:bg-slate-600 transition-all duration-200';
        }}
      }});
    }}

    function nextSlide() {{
      if (currentSlide < totalSlides - 1) {{
        currentSlide++;
        updateSlide();
      }}
    }}

    function prevSlide() {{
      if (currentSlide > 0) {{
        currentSlide--;
        updateSlide();
      }}
    }}

    function goToSlide(idx) {{
      if (idx >= 0 && idx < totalSlides) {{
        currentSlide = idx;
        updateSlide();
      }}
    }}

    // Global Hotkeys
    window.addEventListener('keydown', (e) => {{
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {{
        e.preventDefault();
        nextSlide();
      }} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {{
        e.preventDefault();
        prevSlide();
      }} else if (e.key === 'Home') {{
        e.preventDefault();
        goToSlide(0);
      }} else if (e.key === 'End') {{
        e.preventDefault();
        goToSlide(totalSlides - 1);
      }} else if (e.key.toLowerCase() === 'd') {{
        e.preventDefault();
        downloadMasterPptx();
      }} else if (e.key.toLowerCase() === 'f') {{
        e.preventDefault();
        toggleFullScreen();
      }}
    }});
  </script>
</body>
</html>'''

    out_workspace = r"c:\Users\cishy\Documents\cishya IELTS prep\investor_presentation.html"
    out_artifact = r"C:\Users\cishy\.gemini\antigravity\brain\88c86dc3-2af8-41c1-a86b-4e58939440e2\investor_presentation.html"

    with open(out_workspace, "w", encoding="utf-8") as f:
        f.write(html_content)
    with open(out_artifact, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"Master HTML companion with embedded offline PPTX built successfully:\n1. {out_workspace}\n2. {out_artifact}")

if __name__ == "__main__":
    generate_html()
