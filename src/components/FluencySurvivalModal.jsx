import React, { useState, useEffect, useRef } from 'react';
import { 
  Flame, 
  X, 
  RotateCcw, 
  Play, 
  Pause, 
  Volume2, 
  Zap, 
  Award, 
  ShieldAlert, 
  Sparkles,
  Heart,
  TrendingUp,
  Activity,
  AlertTriangle,
  Bookmark
} from 'lucide-react';
import confetti from 'canvas-confetti';

const SURVIVAL_TOPICS = [
  "Why do people prefer living in high-rise apartments rather than traditional houses?",
  "Should governments allocate public funding to space exploration instead of local healthcare?",
  "How has digital automation impacted face-to-face community relationships?",
  "Describe a high-stakes challenge where you had to make a rapid decision under pressure.",
  "Is formal higher education still the primary vehicle for career success in modern society?",
  "Why are younger generations increasingly drawn to creative entrepreneurship over corporate jobs?"
];

const PENALTY_FILLERS = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'sort of', 'kind of'];

const HEAL_COLLOCATIONS = [
  'paramount', 'pivotal', 'indispensable', 'catalyst', 'paradox', 'resilience', 
  'double-edged sword', 'invariably', 'far-reaching', 'indelible', 'nuance', 
  'cognitive', 'meticulous', 'trajectory', 'vital', 'predominantly', 'profound'
];

// Web Audio API Synthesizer (Instant FX with zero external audio assets)
const playArcadeTone = (type = 'sine', freq = 440, duration = 0.15, vol = 0.2) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
};

export default function FluencySurvivalModal({
  isOpen,
  onClose,
  onSaveNote,
  onShowToast
}) {
  const [gameState, setGameState] = useState('ready'); // 'ready', 'playing', 'won', 'lost'
  const [targetSeconds, setTargetSeconds] = useState(60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [health, setHealth] = useState(100);
  const [combo, setCombo] = useState(0);
  const [currentTopic, setCurrentTopic] = useState(SURVIVAL_TOPICS[0]);
  const [logEvents, setLogEvents] = useState([]);
  const [capturedSpeech, setCapturedSpeech] = useState('');

  const timerRef = useRef(null);
  const pauseCounterRef = useRef(0);
  const recognitionRef = useRef(null);
  const processedWordsSet = useRef(new Set());

  // Pick random topic on open
  useEffect(() => {
    if (isOpen) {
      handleResetGame();
      const rand = SURVIVAL_TOPICS[Math.floor(Math.random() * SURVIVAL_TOPICS.length)];
      setCurrentTopic(rand);
    }
  }, [isOpen]);

  // Speech Recognition setup for live arcade detection
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let latestTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            latestTranscript += event.results[i][0].transcript + ' ';
          }
          
          if (latestTranscript.trim()) {
            pauseCounterRef.current = 0; // speech heard! reset pause counter
            setCapturedSpeech(prev => prev + ' ' + latestTranscript.trim());
            scanWords(latestTranscript.trim());
          }
        };

        recognition.onerror = () => {};
        recognitionRef.current = recognition;
      } catch (e) {}
    }
  }, []);

  const scanWords = (chunk) => {
    const words = chunk.toLowerCase().split(/\s+/).filter(Boolean);
    
    words.forEach(w => {
      // Check for Fillers
      if (PENALTY_FILLERS.includes(w)) {
        penalizeFiller(w);
      }
      
      // Check for High-Scoring Collocations
      if (HEAL_COLLOCATIONS.includes(w)) {
        healCollocation(w);
      }
    });
  };

  const penalizeFiller = (filler) => {
    playArcadeTone('sawtooth', 180, 0.2, 0.3); // Low buzz
    setCombo(0);
    setHealth(prev => {
      const nextHp = Math.max(prev - 15, 0);
      if (nextHp === 0) triggerGameOver();
      return nextHp;
    });
    setLogEvents(prev => [{ type: 'penalty', text: `⚠️ Filler Penalty: -15 HP ("${filler}")`, time: Date.now() }, ...prev.slice(0, 5)]);
  };

  const healCollocation = (colloc) => {
    playArcadeTone('triangle', 659.25, 0.25, 0.25); // High reward chime
    setCombo(prev => prev + 1);
    setHealth(prev => Math.min(prev + 20, 100));
    setLogEvents(prev => [{ type: 'heal', text: `✨ Band 8.5 Collocation Heal: +20 HP ("${colloc}")`, time: Date.now() }, ...prev.slice(0, 5)]);
  };

  // Main game tick interval
  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => {
          const next = prev + 1;
          pauseCounterRef.current += 1;

          // If silence > 2 seconds: drain health!
          if (pauseCounterRef.current >= 2) {
            playArcadeTone('sine', 150, 0.1, 0.15); // low heartbeat
            setHealth(h => {
              const drained = Math.max(h - 8, 0);
              if (drained === 0) triggerGameOver();
              return drained;
            });
            setLogEvents(l => [{ type: 'drain', text: `⏳ Hesitation Drain: -8 HP (Silence > 2s)`, time: Date.now() }, ...l.slice(0, 5)]);
          }

          // Won if time target reached!
          if (next >= targetSeconds) {
            triggerVictory();
          }

          return next;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [gameState, targetSeconds]);

  const triggerGameOver = () => {
    setGameState('lost');
    playArcadeTone('sawtooth', 120, 0.6, 0.35); // Death tone
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
  };

  const triggerVictory = () => {
    setGameState('won');
    playArcadeTone('triangle', 523.25, 0.3, 0.2);
    setTimeout(() => playArcadeTone('triangle', 659.25, 0.4, 0.25), 200);
    setTimeout(() => playArcadeTone('triangle', 783.99, 0.6, 0.3), 400);

    confetti({
      particleCount: 130,
      spread: 80,
      origin: { y: 0.6 }
    });

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
  };

  const handleStartGame = () => {
    setHealth(100);
    setElapsedSeconds(0);
    setCombo(0);
    setLogEvents([]);
    setCapturedSpeech('');
    pauseCounterRef.current = 0;
    setGameState('playing');

    if (recognitionRef.current) {
      try { recognitionRef.current.start(); } catch (e) {}
    }
    playArcadeTone('sine', 440, 0.2, 0.2);
  };

  const handleResetGame = () => {
    setGameState('ready');
    setHealth(100);
    setElapsedSeconds(0);
    setCombo(0);
    setLogEvents([]);
    setCapturedSpeech('');
    pauseCounterRef.current = 0;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
  };

  const handlePickNewTopic = () => {
    const rand = SURVIVAL_TOPICS[Math.floor(Math.random() * SURVIVAL_TOPICS.length)];
    setCurrentTopic(rand);
  };

  if (!isOpen) return null;

  const hpColor = health > 60 ? 'var(--accent-emerald)' : health > 30 ? 'var(--accent-amber)' : 'var(--accent-rose)';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 16, 0.92)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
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
          maxWidth: '840px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          border: `2px solid ${hpColor}`,
          boxShadow: `0 25px 60px -15px ${hpColor}`,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(9, 12, 20, 0.98))',
          transition: 'border 0.3s, box-shadow 0.3s'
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
              background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(244, 63, 94, 0.4)'
            }}>
              <Flame size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                  Sudden Death: 60-Second Fluency Survival
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-rose)', borderColor: 'var(--accent-rose)', fontSize: '0.7rem' }}>
                  Vocal Stamina Arcade
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Speak continuously. Pauses over 2 seconds drain HP; crutch fillers deal -15 damage. Band 8.5 collocations heal +20 HP!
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

        {/* Content Body */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
          
          {/* Health Bar & Survival Stats */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '1rem',
            padding: '1.25rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Heart size={18} color={hpColor} />
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ffffff' }}>
                  STAMINA HEALTH: {health} / 100 HP
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  ⚡ Combo Multiplier: {combo}x
                </span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff' }}>
                  ⏱️ {elapsedSeconds}s / {targetSeconds}s
                </span>
              </div>
            </div>

            {/* Glowing HP Bar */}
            <div style={{ width: '100%', height: '14px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', padding: '2px' }}>
              <div 
                style={{ 
                  height: '100%', 
                  background: hpColor, 
                  borderRadius: '99px',
                  width: `${health}%`,
                  boxShadow: `0 0 15px ${hpColor}`,
                  transition: 'width 0.25s ease, background 0.3s'
                }} 
              />
            </div>
          </div>

          {/* Active Prompt Card */}
          <div style={{
            background: 'rgba(56, 189, 248, 0.05)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            borderRadius: '1rem',
            padding: '1.25rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 800, textTransform: 'uppercase' }}>
                Live Speaking Topic:
              </span>
              {gameState === 'ready' && (
                <button
                  onClick={handlePickNewTopic}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontSize: '0.72rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Draw New Challenge Topic
                </button>
              )}
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.4 }}>
              "{currentTopic}"
            </h3>
          </div>

          {/* Status Display: Ready, Playing, Won, Lost */}
          {gameState === 'ready' && (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-sub)', maxWidth: '520px', margin: '0 auto 1.5rem' }}>
                Hit Start and begin answering out loud into your microphone. Keep speaking fluidly! If you hesitate or say "um", your health drops. If you survive {targetSeconds}s, you win.
              </p>
              <button
                onClick={handleStartGame}
                className="glass-button glass-button-primary"
                style={{ padding: '0.85rem 2.25rem', fontSize: '1rem', background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}
              >
                <Play size={18} />
                <span>Start Survival Drill (60s)</span>
              </button>
            </div>
          )}

          {gameState === 'playing' && (
            <div style={{
              background: 'rgba(0, 0, 0, 0.4)',
              borderRadius: '1rem',
              padding: '1.25rem',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Activity size={15} /> Voice Stream Active: Speak Without Stopping!
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Silence over 2s triggers health drain!
                </span>
              </div>

              {/* Real-time Arcade Event Feed */}
              <div style={{ minHeight: '110px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {logEvents.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic', textAlign: 'center', paddingTop: '1.5rem' }}>
                    Listening to your cadence... Speak steadily to maintain HP.
                  </div>
                ) : (
                  logEvents.map((evt, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        fontSize: '0.78rem', 
                        padding: '0.35rem 0.65rem', 
                        borderRadius: '0.4rem',
                        background: evt.type === 'heal' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                        color: evt.type === 'heal' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                        fontWeight: 600
                      }}
                    >
                      {evt.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {gameState === 'won' && (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.2rem' }}>🏆</div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--accent-emerald)', marginBottom: '0.4rem' }}>
                SURVIVAL VICTORY!
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)', maxWidth: '480px', margin: '0 auto 1.25rem' }}>
                Incredible vocal stamina! You maintained continuous fluency for the full {targetSeconds} seconds without flatlining.
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
                <button onClick={handleStartGame} className="glass-button glass-button-primary" style={{ padding: '0.75rem 1.5rem' }}>
                  <RotateCcw size={16} />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          )}

          {gameState === 'lost' && (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.2rem' }}>💀</div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--accent-rose)', marginBottom: '0.4rem' }}>
                FLATLINED! (GAME OVER)
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)', maxWidth: '480px', margin: '0 auto 1.25rem' }}>
                You survived {elapsedSeconds} seconds. Hesitations or crutch fillers depleted your stamina. Retry and use Band 8+ stallers to keep moving!
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
                <button onClick={handleStartGame} className="glass-button glass-button-primary" style={{ padding: '0.75rem 1.5rem', background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}>
                  <RotateCcw size={16} />
                  <span>Try Again Immediately</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Arcade Rule: Utter words like "paramount", "catalyst", or "pivotal" to trigger +20 HP heals.
          </span>
          <button onClick={onClose} className="glass-button" style={{ padding: '0.45rem 1rem', fontSize: '0.75rem' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
