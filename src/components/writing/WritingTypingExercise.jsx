/**
 * src/components/writing/WritingTypingExercise.jsx
 *
 * Computer-Delivered IELTS Typing Speed & Ergonomics Trainer:
 * - Live Words Per Minute (WPM) calculation
 * - Real-time character accuracy & error counting
 * - IELTS Academic essay passages and paragraph prompts
 * - Pacing feedback to comfortably exceed the 150w / 20m and 250w / 40m benchmarks
 */

import React, { useState, useEffect, useRef } from 'react';
import { Keyboard, Play, RotateCcw, Award, Zap, CheckCircle2, AlertCircle } from 'lucide-react';

const TYPING_PASSAGES = [
  {
    id: 'tp_1',
    title: 'Task 2 Introduction & Thesis Flow',
    text: 'In contemporary socio-economic discourse, the escalating environmental footprint of international consumerism has precipitated urgent demands for statutory regulatory reform. While certain free-market advocates argue that voluntary carbon offset schemes suffice, I contend that legally mandated corporate emissions caps represent the only viable safeguard against irreversible ecological destabilization.',
  },
  {
    id: 'tp_2',
    title: 'Task 1 Academic Synthesis Pacing',
    text: 'The comparative line graph delineates the fluctuating proportion of tertiary graduates entering public administration versus private financial consultancies between 2005 and 2022. Overall, it is manifest that while state sector recruitment experienced steady stagnation, commercial enterprise hiring witnessed a dramatic surge culminating in a notable peak.',
  },
  {
    id: 'tp_3',
    title: 'Body Paragraph Cohesion & Evidence',
    text: 'Primarily, the centralization of employment infrastructure within metropolitan capitals drives acute demographic imbalance. When research hubs and multinational headquarters remain exclusively concentrated in capital centers, tertiary graduates inevitably relocate, exerting immense pressure on urban transport networks and affordable housing inventory.',
  }
];

export default function WritingTypingExercise() {
  const [selectedPassageIdx, setSelectedPassageIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [duration, setDuration] = useState(60); // 60s, 120s
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const inputRef = useRef(null);
  const timerRef = useRef(null);

  const passage = TYPING_PASSAGES[selectedPassageIdx];
  const targetChars = passage.text;

  // Start / stop timer
  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            setIsFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive, timeRemaining]);

  // Handle typing input
  const handleInputChange = (e) => {
    const val = e.target.value;
    if (!isActive && !isFinished) {
      setIsActive(true);
    }

    setTypedText(val);

    // If candidate reached or exceeded the passage length
    if (val.length >= targetChars.length) {
      setIsActive(false);
      setIsFinished(true);
    }
  };

  const handleStart = () => {
    setTypedText('');
    setTimeRemaining(duration);
    setIsActive(true);
    setIsFinished(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsFinished(false);
    setTypedText('');
    setTimeRemaining(duration);
    clearInterval(timerRef.current);
  };

  // Compute metrics
  const elapsedSeconds = Math.max(1, duration - timeRemaining);
  const wordsTyped = typedText.trim().split(/\s+/).filter(Boolean).length;
  const currentWpm = Math.round((wordsTyped / (elapsedSeconds / 60)) || 0);

  let correctCharCount = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === targetChars[i]) {
      correctCharCount++;
    }
  }
  const accuracy = typedText.length > 0 ? Math.round((correctCharCount / typedText.length) * 100) : 100;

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
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399',
            }}
          >
            <Keyboard size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Computer-Delivered IELTS Typing Sprint
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Train typing speed and muscle memory using authentic academic IELTS essay passages
            </p>
          </div>
        </div>

        {/* Live Metrics Pill Strip */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '99px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              fontWeight: 700,
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Zap size={14} /> {currentWpm} WPM
          </div>
          <div
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '99px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.82rem',
            }}
          >
            {accuracy}% Accuracy
          </div>
          <div
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '99px',
              background: timeRemaining <= 10 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: `1px solid ${timeRemaining <= 10 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
              color: timeRemaining <= 10 ? '#f87171' : '#ffffff',
              fontWeight: 800,
              fontSize: '0.85rem',
            }}
          >
            ⏱️ {timeRemaining}s
          </div>
        </div>
      </div>

      {/* Main Typing Workspace */}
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
        {/* Controls: Passage selector & Timer duration */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {TYPING_PASSAGES.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedPassageIdx(idx);
                  handleReset();
                }}
                type="button"
                style={{
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  border: selectedPassageIdx === idx ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: selectedPassageIdx === idx ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: selectedPassageIdx === idx ? '#34d399' : 'var(--text-muted, #94a3b8)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Passage {idx + 1}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)' }}>Sprint Time:</span>
            {[60, 120].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setDuration(t);
                  setTimeRemaining(t);
                  handleReset();
                }}
                type="button"
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  border: duration === t ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: duration === t ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: duration === t ? '#34d399' : 'var(--text-muted, #94a3b8)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {t}s
              </button>
            ))}
          </div>
        </div>

        {/* Target Passage Character Display with live color highlighting */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderRadius: '16px',
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '1.5rem',
            fontSize: '1.1rem',
            lineHeight: 1.8,
            fontFamily: 'monospace',
            letterSpacing: '0.3px',
            maxHeight: '220px',
            overflowY: 'auto',
          }}
        >
          {targetChars.split('').map((char, index) => {
            let color = 'rgba(255, 255, 255, 0.4)';
            let bg = 'transparent';

            if (index < typedText.length) {
              if (typedText[index] === char) {
                color = '#34d399';
              } else {
                color = '#f87171';
                bg = 'rgba(239, 68, 68, 0.25)';
              }
            } else if (index === typedText.length) {
              bg = 'rgba(16, 185, 129, 0.4)';
              color = '#ffffff';
            }

            return (
              <span key={index} style={{ color, background: bg, borderRadius: '2px' }}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Typing Input Field */}
        <div style={{ marginBottom: '1.5rem' }}>
          <textarea
            ref={inputRef}
            value={typedText}
            onChange={handleInputChange}
            disabled={isFinished}
            placeholder={isFinished ? 'Sprint completed! Check your results below.' : 'Start typing here... the timer begins on your first keystroke.'}
            rows={4}
            style={{
              width: '100%',
              padding: '1rem',
              borderRadius: '14px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1.5px solid rgba(16, 185, 129, 0.35)',
              color: '#ffffff',
              fontSize: '1rem',
              lineHeight: 1.6,
              outline: 'none',
              fontFamily: 'monospace',
              resize: 'none',
            }}
          />
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)' }}>
            Target: <strong>{passage.title}</strong> ({targetChars.split(/\s+/).length} words)
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleReset}
              type="button"
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
            <button
              onClick={handleStart}
              type="button"
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#022c22',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
              }}
            >
              <Play size={15} fill="#022c22" /> {isActive ? 'Restart Sprint' : 'Start Focus Sprint'}
            </button>
          </div>
        </div>

        {/* Completion Modal / Summary Card */}
        {isFinished && (
          <div
            style={{
              marginTop: '1.75rem',
              padding: '1.5rem',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#34d399', fontSize: '1.1rem' }}>
                <CheckCircle2 size={20} /> Sprint Complete!
              </div>
              <button
                onClick={handleStart}
                type="button"
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  background: '#10b981',
                  color: '#022c22',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                Try Again
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(0, 0, 0, 0.25)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>Speed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>{currentWpm} WPM</div>
              </div>
              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(0, 0, 0, 0.25)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>Accuracy</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: accuracy >= 95 ? '#34d399' : '#facc15' }}>{accuracy}%</div>
              </div>
              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(0, 0, 0, 0.25)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>Words Typed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>{wordsTyped} words</div>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0 }}>
              💡 <strong>Examiner Benchmark:</strong> In Computer-delivered IELTS, an average typing speed of <strong>35–45 WPM</strong> allows you to comfortably finish Task 1 in 15 minutes and Task 2 in 30 minutes, leaving a full 15 minutes for proofreading and vocabulary enhancement.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
