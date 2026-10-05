import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  X, 
  RotateCcw, 
  Play, 
  Pause, 
  Volume2, 
  Sparkles, 
  Bookmark, 
  Mic, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Lightbulb,
  Zap,
  ArrowRight
} from 'lucide-react';

const QUICK_STICKERS = [
  "Left an indelible mark",
  "A pivotal turning point",
  "Against overwhelming odds",
  "A bittersweet milestone",
  "Fiercely determined",
  "Resonated deeply with me",
  "An unforgettable catalyst",
  "Shed invaluable light on"
];

// Web Audio API Synth for authentic exam chimes (requires zero external assets)
const playBeep = (freq = 440, type = 'sine', duration = 0.15) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // AudioContext not allowed or unsupported
  }
};

export default function Part2ScratchpadModal({
  isOpen,
  onClose,
  cueCard = null,
  onLaunchSpeakingStudio,
  onSaveNote,
  onShowToast
}) {
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [scratchMode, setScratchMode] = useState('spidergram'); // 'spidergram' | 'scratchpad'
  
  // Spidergram 4-quadrants
  const [quadrants, setQuadrants] = useState({
    q1: '', // Who / Setting & Hook
    q2: '', // Narrative Arc & Context
    q3: '', // Climax / Sensory Details
    q4: ''  // Reflection & Golden Takeaway
  });

  // Lined scratchpad text
  const [freeNotes, setFreeNotes] = useState('');

  const timerRef = useRef(null);

  const activeCueCard = cueCard || {
    title: "Describe an ambitious project you managed or completed successfully",
    bullets: [
      "What the project was and why it was challenging",
      "Who you worked with or how you prepared",
      "What obstacles arose and how you solved them",
      "And explain how you felt when it was finished"
    ]
  };

  // Timer Countdown Logic
  useEffect(() => {
    if (isTimerRunning && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev === 11) {
            // Warning beep at 10 seconds remaining
            playBeep(587.33, 'triangle', 0.25); // D5 chime
          }
          if (prev <= 1) {
            // End chime
            clearInterval(timerRef.current);
            setIsTimerRunning(false);
            playBeep(880, 'sine', 0.45); // A5 chime
            speakExaminerInstruction("Your one minute preparation time is now complete. Please begin speaking your two-minute response now.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning, secondsLeft]);

  // Reset timer on open
  useEffect(() => {
    if (isOpen) {
      setSecondsLeft(60);
      setIsTimerRunning(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const speakExaminerInstruction = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const native = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
    if (native) utterance.voice = native;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartExamPrep = () => {
    setSecondsLeft(60);
    setIsTimerRunning(true);
    speakExaminerInstruction("You have one minute to prepare your talk; you can make some notes if you wish.");
    playBeep(523.25, 'sine', 0.2); // C5 chime
  };

  const handlePauseResumeTimer = () => {
    setIsTimerRunning(prev => !prev);
  };

  const handleReset = () => {
    setIsTimerRunning(false);
    setSecondsLeft(60);
  };

  const handleInsertSticker = (sticker) => {
    if (scratchMode === 'spidergram') {
      // Append to the quadrant with least text or q1
      setQuadrants(prev => ({
        ...prev,
        q1: prev.q1 ? `${prev.q1}, ${sticker}` : sticker
      }));
    } else {
      setFreeNotes(prev => (prev ? `${prev}\n• ${sticker}` : `• ${sticker}`));
    }
    if (onShowToast) onShowToast(`Added collocation: "${sticker}"`);
  };

  const handleSaveNotes = () => {
    const combinedNotes = scratchMode === 'spidergram'
      ? `[1. Hook]: ${quadrants.q1}\n[2. Context]: ${quadrants.q2}\n[3. Climax]: ${quadrants.q3}\n[4. Takeaway]: ${quadrants.q4}`
      : freeNotes;

    if (onSaveNote) {
      onSaveNote({
        id: 'scratch_' + Date.now(),
        topic: `Part 2 Prep: ${activeCueCard.title}`,
        type: '1-Min Spidergram Notes',
        text: combinedNotes,
        meaning: `Prepared notes within 60s for cue card "${activeCueCard.title}"`,
        example: QUICK_STICKERS.slice(0, 3).join(' | '),
        savedAt: new Date().toLocaleDateString()
      });
      if (onShowToast) onShowToast("📝 1-Minute Prep Notes saved to your Notebook!");
    }
  };

  const handleStartTwoMinSpeaking = () => {
    onClose();
    if (onLaunchSpeakingStudio) {
      onLaunchSpeakingStudio({
        topicId: activeCueCard.id || 'cue-prep',
        section: 'Part 2',
        title: `Part 2: ${activeCueCard.title}`,
        category: 'Part 2 Master Story Drill',
        bullets: activeCueCard.bullets,
        masterScript: scratchMode === 'spidergram'
          ? `Notes Outline:\n• Hook: ${quadrants.q1}\n• Story Arc: ${quadrants.q2}\n• Turning Point: ${quadrants.q3}\n• Lasting Impact: ${quadrants.q4}`
          : freeNotes
      });
    }
  };

  const progressPercent = ((60 - secondsLeft) / 60) * 100;
  const isUrgent = secondsLeft <= 15 && secondsLeft > 0;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 16, 0.88)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '1rem'
    }}>
      <div 
        className="glass-card animate-scale-up"
        style={{
          width: '100%',
          maxWidth: '960px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          border: '1px solid rgba(244, 63, 94, 0.35)',
          boxShadow: '0 25px 60px -15px rgba(244, 63, 94, 0.25)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(9, 12, 20, 0.98))'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: isUrgent ? 'linear-gradient(135deg, #f43f5e, #fb7185)' : 'linear-gradient(135deg, #38bdf8, #818cf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isUrgent ? '0 0 20px rgba(244, 63, 94, 0.5)' : '0 0 20px rgba(56, 189, 248, 0.35)',
              transition: 'all 0.3s'
            }}>
              <Clock size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                  1-Minute Part 2 Scratchpad & Spidergram Simulator
                </h2>
                <span className="glass-badge" style={{ color: isUrgent ? 'var(--accent-rose)' : 'var(--accent-cyan)', borderColor: isUrgent ? 'var(--accent-rose)' : 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                  {secondsLeft === 0 ? 'Time is Up!' : isTimerRunning ? 'Countdown Active' : 'Real Exam Simulation'}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Master the official 60-second cue card preparation using the high-scoring 4-Quadrant Mind Map
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-sub)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Center Body */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1 }}>
          
          {/* Top Bar: Cue Card Banner & 60s Countdown Timer */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
            gap: '1rem',
            marginBottom: '1.25rem'
          }}>
            {/* Cue Card Prompt */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '0.85rem',
              padding: '1rem'
            }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
                Active Cue Card Topic:
              </span>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0 0.5rem' }}>
                {activeCueCard.title}
              </h3>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.45 }}>
                {activeCueCard.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            {/* 60-Second Countdown Meter Card */}
            <div style={{
              background: isUrgent ? 'rgba(244, 63, 94, 0.12)' : 'rgba(56, 189, 248, 0.08)',
              border: `1.5px solid ${isUrgent ? 'var(--accent-rose)' : 'var(--accent-cyan)'}`,
              borderRadius: '0.85rem',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              textAlign: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: isUrgent ? 'var(--accent-rose)' : 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  {secondsLeft === 0 ? 'Examiner Says: Speak Now!' : 'Official Preparation Time'}
                </span>
                <div style={{
                  fontSize: '2.5rem',
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 800,
                  color: isUrgent ? 'var(--accent-rose)' : '#ffffff',
                  lineHeight: 1.1,
                  margin: '0.2rem 0'
                }}>
                  {secondsLeft}s
                </div>
                
                {/* Progress bar */}
                <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${progressPercent}%`,
                    height: '100%',
                    background: isUrgent ? 'var(--accent-rose)' : 'var(--accent-cyan)',
                    transition: 'width 1s linear'
                  }} />
                </div>
              </div>

              {/* Timer Controls */}
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem' }}>
                {!isTimerRunning ? (
                  <button
                    onClick={handleStartExamPrep}
                    className="glass-button glass-button-primary"
                    style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem' }}
                  >
                    <Play size={14} />
                    <span>{secondsLeft === 60 ? 'Start 60s Prep' : 'Restart Prep'}</span>
                  </button>
                ) : (
                  <button
                    onClick={handlePauseResumeTimer}
                    className="glass-button"
                    style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem', borderColor: 'var(--accent-amber)', color: 'var(--accent-amber)' }}
                  >
                    <Pause size={14} />
                    <span>Pause Timer</span>
                  </button>
                )}
                
                <button
                  onClick={handleReset}
                  className="glass-button"
                  style={{ padding: '0.45rem 0.75rem', fontSize: '0.75rem' }}
                  title="Reset to 60s"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick-Insert High-Scoring Collocation Stickers */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '0.75rem',
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={13} /> Quick Native Collocation Stickers (Tap to auto-insert):
              </span>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  onClick={() => setScratchMode('spidergram')}
                  style={{
                    padding: '0.25rem 0.55rem',
                    borderRadius: '0.4rem',
                    fontSize: '0.7rem',
                    background: scratchMode === 'spidergram' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                    border: scratchMode === 'spidergram' ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                    color: scratchMode === 'spidergram' ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  🕸️ Spidergram
                </button>
                <button
                  onClick={() => setScratchMode('scratchpad')}
                  style={{
                    padding: '0.25rem 0.55rem',
                    borderRadius: '0.4rem',
                    fontSize: '0.7rem',
                    background: scratchMode === 'scratchpad' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                    border: scratchMode === 'scratchpad' ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                    color: scratchMode === 'scratchpad' ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  📝 Yellow Paper
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {QUICK_STICKERS.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleInsertSticker(s)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '99px',
                    padding: '0.25rem 0.65rem',
                    fontSize: '0.72rem',
                    color: '#e2e8f0',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Note-Taking Surface */}
          {scratchMode === 'spidergram' ? (
            /* 4-Quadrant Spidergram Mind Map */
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.85rem'
            }}>
              {/* Q1: Persona / Setting & Hook */}
              <div style={{
                background: 'rgba(56, 189, 248, 0.04)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '0.85rem',
                padding: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                    1. Who / Setting & Native Hook
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>0 - 25s mark</span>
                </div>
                <textarea
                  className="glass-input"
                  rows={3}
                  style={{ fontSize: '0.8rem', lineHeight: 1.4 }}
                  placeholder="e.g., Marcus, mentor at university. Hook: 'Without a heartbeat, I would mention...'"
                  value={quadrants.q1}
                  onChange={(e) => setQuadrants({ ...quadrants, q1: e.target.value })}
                />
              </div>

              {/* Q2: Narrative Arc / Context */}
              <div style={{
                background: 'rgba(192, 132, 252, 0.04)',
                border: '1px solid rgba(192, 132, 252, 0.2)',
                borderRadius: '0.85rem',
                padding: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-purple)', textTransform: 'uppercase' }}>
                    2. Background Story Arc
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>25 - 60s mark</span>
                </div>
                <textarea
                  className="glass-input"
                  rows={3}
                  style={{ fontSize: '0.8rem', lineHeight: 1.4 }}
                  placeholder="e.g., Struggling during junior year hackathon; chaotic deadlines, lack of direction..."
                  value={quadrants.q2}
                  onChange={(e) => setQuadrants({ ...quadrants, q2: e.target.value })}
                />
              </div>

              {/* Q3: Crisis / Climax / Turning Point */}
              <div style={{
                background: 'rgba(251, 191, 36, 0.04)',
                border: '1px solid rgba(251, 191, 36, 0.2)',
                borderRadius: '0.85rem',
                padding: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase' }}>
                    3. Turning Point / Core Conflict
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>60 - 90s mark</span>
                </div>
                <textarea
                  className="glass-input"
                  rows={3}
                  style={{ fontSize: '0.8rem', lineHeight: 1.4 }}
                  placeholder="e.g., Code crashed 4 hours before deadline. Marcus stepped in, calm under fire..."
                  value={quadrants.q3}
                  onChange={(e) => setQuadrants({ ...quadrants, q3: e.target.value })}
                />
              </div>

              {/* Q4: Reflection & Golden Takeaway */}
              <div style={{
                background: 'rgba(52, 211, 153, 0.04)',
                border: '1px solid rgba(52, 211, 153, 0.2)',
                borderRadius: '0.85rem',
                padding: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-emerald)', textTransform: 'uppercase' }}>
                    4. Reflection & Philosophical Takeaway
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>90 - 120s finish</span>
                </div>
                <textarea
                  className="glass-input"
                  rows={3}
                  style={{ fontSize: '0.8rem', lineHeight: 1.4 }}
                  placeholder="e.g., Left an indelible mark; resilience trumps panic; still apply his philosophy today..."
                  value={quadrants.q4}
                  onChange={(e) => setQuadrants({ ...quadrants, q4: e.target.value })}
                />
              </div>
            </div>
          ) : (
            /* Lined Exam Yellow Scratchpad */
            <div style={{
              background: '#fef3c7',
              color: '#1f2937',
              borderRadius: '0.85rem',
              padding: '1.25rem',
              boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)',
              fontFamily: "'Courier New', Courier, monospace"
            }}>
              <div style={{ borderBottom: '1.5px dashed #d97706', paddingBottom: '0.4rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: '#92400e' }}>
                <span>OFFICIAL IELTS CANDIDATE NOTES SHEET (PART 2)</span>
                <span>PENCIL ONLY</span>
              </div>
              <textarea
                style={{
                  width: '100%',
                  minHeight: '160px',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#111827',
                  fontSize: '0.9rem',
                  lineHeight: '1.8',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                placeholder="Jot down keywords and acronyms only:
• M - Marcus (mentor)
• 2024 junior crisis
• Indelible mark on worldview
• Climax: code crash / calm under fire"
                value={freeNotes}
                onChange={(e) => setFreeNotes(e.target.value)}
              />
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <button
            onClick={handleSaveNotes}
            className="glass-button"
            style={{ padding: '0.55rem 1rem', fontSize: '0.8rem' }}
          >
            <Bookmark size={15} />
            <span>Save Scratchpad to Notes</span>
          </button>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              onClick={handleStartTwoMinSpeaking}
              className="glass-button glass-button-primary"
              style={{ padding: '0.55rem 1.25rem', fontSize: '0.8rem' }}
            >
              <Mic size={15} />
              <span>Deliver 2-Min Response in Studio →</span>
            </button>
            <button
              onClick={onClose}
              className="glass-button"
              style={{ padding: '0.55rem 1rem', fontSize: '0.8rem' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
