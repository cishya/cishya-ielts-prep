/**
 * src/components/listening/ListeningNumbersSpellingView.jsx
 *
 * Section 1 Rapid Numbers, Postcodes & Spelling Drills for IELTS Listening:
 * - High-speed audio generation of UK postcodes, flight numbers, surnames, and telephone sequences
 * - Real-time auto-validation with streak tracking
 * - Highlighting common pitfalls (A/E/I/8 confusion, double numbers, "oh" vs zero)
 */

import React, { useState } from 'react';
import { Hash, Play, CheckCircle2, XCircle, RotateCcw, Zap, Sparkles, ArrowRight } from 'lucide-react';

const DRILL_SETS = [
  {
    id: 'ns_1',
    category: 'UK Postal Codes',
    prompt: 'Listen to the customer provide their residential postcode:',
    target: 'SW1A 1AA',
    spokenText: 'S - W - one - A - space - one - double A',
    tip: "In UK postcodes, listen carefully for letters like 'W' and 'A' vs digits. Double letters are spoken as 'double A'."
  },
  {
    id: 'ns_2',
    category: 'Surname Spelling',
    prompt: 'Listen to the receptionist verify the guest surname:',
    target: 'BRAITHWAITE',
    spokenText: 'B - R - A - I - T - H - W - A - I - T - E',
    tip: "A vs E vs I: Remember /eɪ/ is 'A', /iː/ is 'E', and /aɪ/ is 'I'."
  },
  {
    id: 'ns_3',
    category: 'Flight Reference Code',
    prompt: 'Listen to the booking agent confirm the flight reservation number:',
    target: 'BA 7094 K',
    spokenText: 'B - A - seven - zero - nine - four - K',
    tip: "Zero may be read as 'oh' or 'zero'. Always check spacing requirements in the rubric."
  },
  {
    id: 'ns_4',
    category: 'Telephone Number',
    prompt: 'Listen to the coordinator provide the emergency contact number:',
    target: '0207 946 0192',
    spokenText: 'zero - two - zero - seven - nine - four - six - zero - one - nine - two',
    tip: "UK landlines group 4-3-4 digits. Keep typing continuously without pausing."
  },
  {
    id: 'ns_5',
    category: 'Street Address',
    prompt: 'Listen to the delivery driver confirm the road name:',
    target: 'CRANBOURNE TERRACE',
    spokenText: 'C - R - A - N - B - O - U - R - N - E - space - Terrace',
    tip: "Check spelling of 'bourne' vs 'burn'. Silent 'e' at the end of French-derived place names."
  }
];

export default function ListeningNumbersSpellingView() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [evaluated, setEvaluated] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streak, setStreak] = useState(0);

  const activeDrill = DRILL_SETS[currentIdx];

  const handlePlayAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activeDrill.spokenText);
    utterance.lang = 'en-GB';
    utterance.rate = 0.85; // Slightly measured for letter-by-letter clarity

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const cleanVal = (v) => v.replace(/\s+/g, '').toUpperCase();
  const isMatch = cleanVal(userInput) === cleanVal(activeDrill.target);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!userInput.trim()) return;
    setEvaluated(true);
    if (isMatch) {
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setUserInput('');
    setEvaluated(false);
    setCurrentIdx((prev) => (prev + 1) % DRILL_SETS.length);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(168, 85, 247, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#c084fc',
            }}
          >
            <Hash size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Section 1 Rapid Numbers & Spelling Sprint
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Master UK postcodes, unusual surnames, telephone numbers, and alphanumeric reference codes
            </p>
          </div>
        </div>

        {/* Streak counter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 0.85rem',
            borderRadius: '99px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#34d399',
            fontWeight: 700,
            fontSize: '0.82rem',
          }}
        >
          <Zap size={14} fill="#34d399" /> Current Streak: {streak}
        </div>
      </div>

      {/* Main Sprint Card */}
      <div
        className="glass-panel"
        style={{
          padding: '1.75rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.2rem 0.65rem',
              borderRadius: '99px',
              background: 'rgba(168, 85, 247, 0.18)',
              color: '#c084fc',
            }}
          >
            {activeDrill.category}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)' }}>
            Card {currentIdx + 1} of {DRILL_SETS.length}
          </span>
        </div>

        <p style={{ fontSize: '0.95rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
          {activeDrill.prompt}
        </p>

        {/* Play Audio Trigger */}
        <div
          style={{
            padding: '1.25rem',
            borderRadius: '16px',
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={handlePlayAudio}
              type="button"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                border: 'none',
                background: isPlaying ? '#ef4444' : 'linear-gradient(135deg, #a855f7, #6366f1)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
              }}
            >
              <Play size={18} fill="#ffffff" style={{ marginLeft: '2px' }} />
            </button>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                {isPlaying ? 'Speaking code sequence...' : 'Listen to Code Sequence'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
                Listen once and type immediately without rewinding
              </div>
            </div>
          </div>

          <button
            onClick={handlePlayAudio}
            type="button"
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#ffffff',
              fontSize: '0.78rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <RotateCcw size={13} /> Replay
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.5rem' }}>
            Your Answer:
          </label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              value={userInput}
              onChange={(e) => {
                setUserInput(e.target.value);
                setEvaluated(false);
              }}
              placeholder="e.g. SW1A 1AA or BRAITHWAITE"
              style={{
                flex: 1,
                padding: '0.85rem 1.1rem',
                borderRadius: '12px',
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                fontSize: '1.1rem',
                fontWeight: 700,
                letterSpacing: '1px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={!userInput.trim()}
              style={{
                padding: '0.85rem 1.75rem',
                borderRadius: '12px',
                border: 'none',
                background: userInput.trim() ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'rgba(255, 255, 255, 0.08)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: userInput.trim() ? 'pointer' : 'not-allowed',
                boxShadow: userInput.trim() ? '0 4px 14px rgba(168, 85, 247, 0.35)' : 'none',
              }}
            >
              Verify
            </button>
          </div>
        </form>

        {/* Verification Result */}
        {evaluated && (
          <div
            style={{
              padding: '1.25rem',
              borderRadius: '14px',
              background: isMatch ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${isMatch ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: isMatch ? '#34d399' : '#f87171', fontSize: '0.95rem' }}>
                {isMatch ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                {isMatch ? '100% Accurate!' : 'Spelling / Formatting Discrepancy'}
              </div>
              <button
                onClick={handleNext}
                type="button"
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'rgba(168, 85, 247, 0.25)',
                  color: '#c084fc',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                Next Drill <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ fontSize: '0.88rem', color: '#ffffff', marginBottom: '0.4rem' }}>
              Target: <strong style={{ color: '#c084fc' }}>{activeDrill.target}</strong> · You entered: <span style={{ textDecoration: isMatch ? 'none' : 'line-through' }}>{userInput}</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-sub, #cbd5e1)', marginTop: '0.4rem' }}>
              💡 <strong>Examiner Tip:</strong> {activeDrill.tip}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
