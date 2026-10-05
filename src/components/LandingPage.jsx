import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  Volume2, 
  Check, 
  Users, 
  Mic, 
  Flame, 
  Clock, 
  Award, 
  Wand2, 
  Waves, 
  ShieldCheck, 
  Zap, 
  ChevronRight, 
  TrendingUp, 
  CheckCircle2, 
  Activity, 
  Globe, 
  Crown,
  Star,
  Quote,
  HelpCircle,
  Lock
} from 'lucide-react';
import Logo from './Logo';
import { EXAMINER_PERSONAS } from './ExaminerPersonaModal';
import { PLANS } from './PlanSelectionModal';

export default function LandingPage({
  user,
  onGetStarted,
  onSelectPlan,
  onEnterPlatform,
  onLoginClick
}) {
  const [playingExaminerId, setPlayingExaminerId] = useState(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const [interactiveTrySpeaking, setInteractiveTrySpeaking] = useState(false);
  const [demoWpm, setDemoWpm] = useState(132);

  const handlePlayExaminerVoice = (persona) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingExaminerId === persona.id) {
      setPlayingExaminerId(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(persona.sampleAudioText);
    utterance.rate = persona.voiceConfig.rate;
    utterance.pitch = persona.voiceConfig.pitch;
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
    if (ukVoice) utterance.voice = ukVoice;

    utterance.onstart = () => setPlayingExaminerId(persona.id);
    utterance.onend = () => setPlayingExaminerId(null);
    utterance.onerror = () => setPlayingExaminerId(null);

    window.speechSynthesis.speak(utterance);
  };

  const FAQS = [
    {
      q: "How does the Live Fluency & Filler Velocity Meter work?",
      a: "As you speak aloud into your microphone, our real-time speech engine measures your Words Per Minute (WPM) against the optimal Band 7.5–8.5 cadence (120–145 WPM) and instantly flags crutch fillers like 'um', 'uh', 'like', and 'basically'."
    },
    {
      q: "What makes the Examiner Persona Gauntlet different from regular AI bots?",
      a: "Real examiners are human: some are strict, some are stoic and never nod, and some talk fast. Our gauntlet trains your psychological composure so you don't panic if an examiner looks stone-faced or challenges your arguments."
    },
    {
      q: "Can I use the Free plan forever?",
      a: "Yes! The Free Starter plan gives you daily Speaking Studio drills, Part 1 forecast topics, and our yellow candidate scratchpad with zero expiration date."
    },
    {
      q: "Can I export my mock exam performance as a file?",
      a: "Yes! Every completed mock exam generates a detailed Diagnostic Score Report and PDF file featuring your estimated overall band, individual criterion scores (FC, LR, GRA, PR), and senior examiner recommendations to keep in your study logs."
    }
  ];

  return (
    <div 
      className="landing-page-root"
      style={{ 
        minHeight: '100vh', 
        background: 'radial-gradient(ellipse at 50% 0%, #0d172e 0%, #070b14 60%, #03060d 100%)', 
        color: '#ffffff', 
        overflowX: 'hidden',
        position: 'relative'
      }}
    >
      
      {/* Sticky Showcase Top Navbar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(5, 8, 16, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '0.85rem 1.5rem'
      }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <Logo size={28} />
            <nav style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }} className="landing-nav-links">
              <a href="#features" style={{ fontSize: '0.85rem', color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}>Features</a>
              <a href="#personas" style={{ fontSize: '0.85rem', color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}>Examiner Gauntlet</a>
              <a href="#arcade" style={{ fontSize: '0.85rem', color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}>Arcade Survival</a>
              <a href="#pricing" style={{ fontSize: '0.85rem', color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}>Pricing</a>
              <a href="#faq" style={{ fontSize: '0.85rem', color: '#cbd5e1', textDecoration: 'none', fontWeight: 600 }}>FAQ</a>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user ? (
              <button
                onClick={onEnterPlatform}
                className="glass-button glass-button-primary"
                style={{ padding: '0.55rem 1.25rem', fontSize: '0.85rem', borderRadius: '0.75rem' }}
              >
                <span>Enter Platform →</span>
              </button>
            ) : (
              <>
                <button
                  onClick={onLoginClick}
                  className="glass-button"
                  style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}
                >
                  Sign In
                </button>
                <button
                  onClick={onGetStarted}
                  className="glass-button glass-button-primary"
                  style={{ padding: '0.55rem 1.25rem', fontSize: '0.85rem', borderRadius: '0.75rem' }}
                >
                  <span>Get Started Free</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Showcase Section */}
      <section style={{ padding: '4.5rem 1.5rem 3.5rem', textAlign: 'center', position: 'relative' }}>
        <div style={{ maxWidth: '940px', margin: '0 auto' }}>
          
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1rem',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: 'var(--accent-cyan)',
            fontSize: '0.85rem',
            fontWeight: 800,
            marginBottom: '1.25rem',
            boxShadow: '0 0 25px rgba(56, 189, 248, 0.25)'
          }}>
            <Sparkles size={16} color="var(--accent-cyan)" />
            <span>IELTS Speaking Band 7.5+ Operating System</span>
          </div>

          <h1 style={{
            fontSize: '3.4rem',
            fontWeight: 900,
            letterSpacing: '-0.035em',
            lineHeight: 1.15,
            color: '#ffffff',
            marginBottom: '1.25rem'
          }}>
            Master Real IELTS Speaking with <span className="gradient-text">Audio Psychology</span> & Native Cadence
          </h1>

          <p style={{
            fontSize: '1.15rem',
            color: '#cbd5e1',
            maxWidth: '740px',
            margin: '0 auto 2.25rem',
            lineHeight: 1.6
          }}>
            Break through the Band 6.5 plateau. Train against 4 distinct examiner psychological archetypes, track real-time WPM pacing and crutch fillers live, and upgrade your responses into Band 8.5 native collocations.
          </p>

          {/* Main Action Funnel Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem' }}>
            <button
              onClick={onGetStarted}
              className="glass-button glass-button-primary"
              style={{
                padding: '1rem 2.25rem',
                fontSize: '1.05rem',
                fontWeight: 800,
                borderRadius: '1rem',
                boxShadow: '0 10px 30px rgba(56, 189, 248, 0.4)'
              }}
            >
              <span>🚀 Get Started with Google</span>
              <ArrowRight size={18} />
            </button>

            <a
              href="#try-drill"
              className="glass-button"
              style={{
                padding: '1rem 2rem',
                fontSize: '1.05rem',
                fontWeight: 700,
                borderRadius: '1rem',
                textDecoration: 'none'
              }}
            >
              <Mic size={18} color="var(--accent-rose)" />
              <span>🎙️ Try Live Speaking Drill</span>
            </a>
          </div>

          {/* Interactive Feature Hero Card: Live Fluency Radar Preview */}
          <div style={{
            maxWidth: '820px',
            margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85), rgba(8, 12, 22, 0.95))',
            borderRadius: '1.5rem',
            border: '1.5px solid rgba(56, 189, 248, 0.4)',
            boxShadow: '0 25px 60px -15px rgba(56, 189, 248, 0.3)',
            padding: '1.75rem',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={18} color="var(--accent-cyan)" />
                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff' }}>
                  LIVE FLUENCY VELOCITY RADAR
                </span>
              </div>
              <span className="glass-badge" style={{ color: 'var(--accent-emerald)', borderColor: 'var(--accent-emerald)', fontSize: '0.7rem' }}>
                ● Real-Time Speech Stream
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Live Pacing Speedometer</span>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-emerald)', marginTop: '0.2rem' }}>
                  {demoWpm} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>WPM</span>
                </div>
                <span style={{ fontSize: '0.68rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>✓ Optimal Band 8.5 Cadence</span>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Crutch Filler Counter</span>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-rose)', marginTop: '0.2rem' }}>
                  0 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>fillers</span>
                </div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-sub)' }}>Clean speech flow (No um/uh)</span>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lexical Density</span>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-purple)', marginTop: '0.2rem' }}>
                  C2 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Level</span>
                </div>
                <span style={{ fontSize: '0.68rem', color: 'var(--accent-purple)', fontWeight: 700 }}>Verified Collocations</span>
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.85rem 1rem', borderRadius: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontStyle: 'italic' }}>
                "Without a shadow of a doubt, environmental degradation represents an existential crisis..."
              </span>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                Band 8.5 Collocation
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* Core Features Grid Section */}
      <section id="features" style={{ padding: '4.5rem 1.5rem', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
              Unrivaled Speaking Engine
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
              Engineered Specifically for the Band 7.5+ Threshold
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '640px', margin: '0.5rem auto 0' }}>
              Every feature solves a specific exam fear: hesitation pauses, panic during interruptions, blank minds on Part 2, and flat intonation.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
            
            {/* Feature 1 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Wand2 size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Band 6.5 ➔ 8.5 Vocab Transformer</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>3-Tier Comparative Matrix</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Transform mundane responses into C2 idiomatic mastery. Side-by-side comparison reveals the exact collocations native speakers use, complete with cadence audio and 1-click note saving.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                <span style={{ color: 'var(--accent-rose)', textDecoration: 'line-through' }}>"Big city"</span> ➔ <strong style={{ color: 'var(--accent-emerald)' }}>"Sprawling metropolis teeming with energy"</strong>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #f43f5e, #fb7185)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Clock size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>1-Min Part 2 Scratchpad & Spidergram</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-rose)' }}>Authentic 60s Chimes & Outline</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                The real exam gives you 60 seconds of paper and pencil. Our Spidergram simulator trains you to outline 4 narrative quadrants in 60s with audio ticking chimes and power collocation stickers.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                Structure: <strong>1. Hook</strong> ➔ <strong>2. Background Arc</strong> ➔ <strong>3. Conflict</strong> ➔ <strong>4. Reflection</strong>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #fbbf24, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Award size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Diagnostic Progress Report</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-amber)' }}>Exportable PDF Diagnostic File</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Complete any mock session and immediately export your personal IELTS speaking diagnostic file — complete with CEFR band benchmark, detailed criterion breakdown, and progress tracking for your study portfolio.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                Tracks: <strong>Fluency (FC)</strong>, <strong>Lexical (LR)</strong>, <strong>Grammar (GRA)</strong>, <strong>Pronunciation (PR)</strong>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #06b6d4, #38bdf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Waves size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Connected Speech & Linking Gym</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>British Cadence Mastery</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Eliminate robotic word-by-word pausing. Master the 4 core native phonetics: Intrusive 'R', Consonant Catenation, Vanishing T/D Elision, and Assimilation with side-by-side audio playback.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                Example: <em>"Law and order"</em> ➔ <strong style={{ color: 'var(--accent-cyan)' }}>[lor-an-order]</strong> (Zero robotic stops)
              </div>
            </div>

            {/* Feature 5 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #ea580c, #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Flame size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Gordon Ramsay AI Roast Mode</h3>
                  <span style={{ fontSize: '0.72rem', color: '#f97316' }}>Brutal Examiner Honesty</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Tired of polite, useless AI compliments? Toggle Roast Mode for razor-sharp, brutal critiques that call out your repetitive words and awkward pauses with the surgical Band 8.5 antidote.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#fca5a5' }}>
                "Stop treating 'important' like universal currency. Use 'paramount', 'pivotal', and 'vital'."
              </div>
            </div>

            {/* Feature 6 */}
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #c084fc, #9333ea)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>30-Min Live AI Practice Partner</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-purple)' }}>Continuous Dialogue</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Engage in an open, uninterrupted conversation up to 30 minutes with our AI speaking coach. Perfect for overcoming the fear of talking to an English speaker before test day.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                Features: Natural interruptions, turn-taking, and spontaneous topic pivots.
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Examiner Persona Gauntlet Showcase */}
      <section id="personas" style={{ padding: '4.5rem 1.5rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-purple)', marginBottom: '0.5rem' }}>
              Audio Psychology
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
              The Examiner Persona Gauntlet
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '640px', margin: '0.5rem auto 0' }}>
              In real IELTS, examiners aren't robots—they have personalities. Choose your examiner archetype to build bulletproof composure.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
            {EXAMINER_PERSONAS.map((p) => {
              const isPlaying = playingExaminerId === p.id;
              return (
                <div key={p.id} className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                  <img
                    src={p.avatar}
                    alt={p.name}
                    style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      margin: '0 auto 0.75rem',
                      border: `2px solid ${p.badgeColor}`
                    }}
                  />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>{p.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', display: 'block', marginBottom: '0.4rem' }}>
                    {p.title}
                  </span>
                  <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: p.badgeColor, color: p.badgeColor, marginBottom: '0.75rem' }}>
                    {p.badge}
                  </span>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-sub)', minHeight: '44px', lineHeight: 1.4, marginBottom: '1rem' }}>
                    {p.tagline}
                  </p>
                  <button
                    onClick={() => handlePlayExaminerVoice(p)}
                    className="glass-button"
                    style={{ width: '100%', padding: '0.45rem', fontSize: '0.75rem' }}
                  >
                    <Volume2 size={14} />
                    <span>{isPlaying ? 'Playing Voice...' : 'Preview Voice'}</span>
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Arcade Stamina Section */}
      <section id="arcade" style={{ padding: '4.5rem 1.5rem', background: 'linear-gradient(180deg, rgba(244,63,94,0.06), transparent)' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'center' }}>
          
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid var(--accent-rose)',
            color: 'var(--accent-rose)',
            fontSize: '0.8rem',
            fontWeight: 800,
            marginBottom: '1rem'
          }}>
            <Flame size={15} />
            <span>Vocal Stamina Arcade</span>
          </div>

          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem' }}>
            Sudden Death: 60-Second Fluency Survival
          </h2>

          <p style={{ fontSize: '1rem', color: 'var(--text-sub)', maxWidth: '640px', margin: '0 auto 2.5rem' }}>
            Start with 100 HP. Speak continuously into your mic. If you freeze for more than 2 seconds, your health drains. Utter crutch fillers like "um" or "like" for -15 damage. Hit verified Band 8.5 collocations to heal +20 HP!
          </p>

          <button
            onClick={onGetStarted}
            className="glass-button glass-button-primary"
            style={{
              padding: '0.95rem 2rem',
              fontSize: '1rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
              borderRadius: '1rem'
            }}
          >
            <span>Play Fluency Survival Free →</span>
          </button>
        </div>
      </section>

      {/* Interactive Try Speaking Practice Section */}
      <section id="try-drill" style={{ padding: '4.5rem 1.5rem' }}>
        <div style={{ maxWidth: '840px', margin: '0 auto', textAlign: 'center' }}>
          
          <span className="glass-badge" style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
            Instant Vocal Sandbox
          </span>
          <h2 style={{ fontSize: '2.3rem', fontWeight: 900, marginBottom: '1rem' }}>
            Test Your Voice Cadence Right Now
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
            Experience how the IELTS Speaking Operating System assesses your speech velocity.
          </p>

          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left', border: '1.5px solid var(--accent-cyan)' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 800, textTransform: 'uppercase' }}>
              Sample Part 1 Forecast Prompt:
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: '0.3rem 0 1rem' }}>
              "Do you prefer working independently or in a team environment?"
            </h3>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                  Band 8.5+ Model Opening:
                </span>
                <span className="glass-badge" style={{ fontSize: '0.65rem' }}>Native Benchmark</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#e2e8f0', fontStyle: 'italic', lineHeight: 1.5 }}>
                "To be completely candid, while collaborative synergy fosters multifaceted innovation, I invariably gravitate toward independent work when deep, uninterrupted cognitive focus is of paramount significance."
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                onClick={onGetStarted}
                className="glass-button glass-button-primary"
                style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }}
              >
                <Mic size={16} />
                <span>Answer This Question in Speaking Studio</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Pricing Section ("Choose Your Plan") */}
      <section id="pricing" style={{ padding: '4.5rem 1.5rem', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
              Affordable & Transparent
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
              Choose Your IELTS Speaking Plan
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '640px', margin: '0.5rem auto 0' }}>
              Priced at less than the cost of a single 30-minute private tutor session. Cancel anytime.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className="glass-panel"
                style={{
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: plan.isPopular ? '2px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                  position: 'relative'
                }}
              >
                {plan.isPopular && (
                  <div style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
                    color: '#000',
                    fontWeight: 800,
                    fontSize: '0.68rem',
                    padding: '0.2rem 0.8rem',
                    borderRadius: '99px',
                    textTransform: 'uppercase'
                  }}>
                    Most Popular
                  </div>
                )}

                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff' }}>{plan.name}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)', margin: '0.35rem 0 1rem', minHeight: '36px' }}>
                    {plan.description}
                  </p>

                  <div style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.3rem' }}>
                      <span style={{ fontSize: '2.6rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif" }}>
                        {plan.price}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        / {plan.period}
                      </span>
                    </div>
                    {plan.subPrice && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                        {plan.subPrice}
                      </span>
                    )}
                  </div>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {plan.features.map((feat, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.8rem', color: '#e2e8f0' }}>
                        <Check size={14} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    if (onSelectPlan) onSelectPlan(plan.id);
                    else onGetStarted();
                  }}
                  className={`glass-button ${plan.isPopular ? 'glass-button-primary' : ''}`}
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    borderRadius: '0.85rem',
                    background: plan.isPopular 
                      ? 'linear-gradient(135deg, #38bdf8, #818cf8)' 
                      : plan.id === 'pro' 
                        ? 'linear-gradient(135deg, #c084fc, #9333ea)' 
                        : 'rgba(255,255,255,0.08)',
                    color: plan.isPopular ? '#000' : '#fff'
                  }}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" style={{ padding: '4.5rem 1.5rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
              Questions & Answers
            </span>
            <h2 style={{ fontSize: '2.3rem', fontWeight: 900 }}>
              Frequently Asked Questions
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="glass-panel"
                  style={{ padding: '1.25rem', cursor: 'pointer' }}
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{faq.q}</h4>
                    <ChevronRight size={16} color="var(--accent-cyan)" style={{ transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                  </div>
                  {isOpen && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '0.75rem', lineHeight: 1.5 }}>
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(5, 8, 16, 0.85)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <Logo size={24} />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.85rem 0' }}>
            cishya ielts prep · The world's most advanced AI IELTS Speaking Operating System
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Instant Google Sign-In</span>
            <span>•</span>
            <span>Free Forever Starter</span>
            <span>•</span>
            <span>Cambridge Rubric Compliance</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
