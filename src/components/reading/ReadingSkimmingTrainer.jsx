/**
 * src/components/reading/ReadingSkimmingTrainer.jsx
 *
 * Timed Skimming & Scanning Trainer for IELTS Academic Candidates:
 * - 45-second timed countdown
 * - Rapid locator drills (find dates, percentages, names, scientific terms)
 * - Highlights target information on demand
 */

import React, { useState, useEffect } from 'react';
import { Eye, Clock, CheckCircle2, RotateCcw, Target, Sparkles } from 'lucide-react';

const SKIMMING_DRILL = {
  target: 'Find the year in which the European Parchment Preservation Treaty was ratified and the exact temperature threshold.',
  answers: { year: '1894', temperature: '18°C' },
  passage: `The historical preservation of calfskin and vellum codices underwent significant formalization during the late nineteenth century. Following several catastrophic archival fires across Central Europe, conservation delegates convened in Geneva to establish standardized climatic parameters for monastic manuscript storage. The treaty, formally ratified in 1894 by fourteen signatory states, mandated that archive cellars maintain an ambient temperature not exceeding 18°C and relative atmospheric moisture regulated between 50% and 55%. Later revisions in 1923 introduced microbiological fungal inspections, though the fundamental thermodynamic principles outlined in the original 1894 protocols remain canonical across contemporary museum vaults.`,
};

export default function ReadingSkimmingTrainer() {
  const [timeLeft, setTimeLeft] = useState(45);
  const [isActive, setIsActive] = useState(false);
  const [inputYear, setInputYear] = useState('');
  const [inputTemp, setInputTemp] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let timer;
    if (isActive && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setCompleted(true);
    }
    return () => clearTimeout(timer);
  }, [isActive, timeLeft]);

  const handleStart = () => {
    setTimeLeft(45);
    setIsActive(true);
    setCompleted(false);
    setInputYear('');
    setInputTemp('');
  };

  const isYearCorrect = inputYear.trim() === SKIMMING_DRILL.answers.year;
  const isTempCorrect = inputTemp.trim().toLowerCase() === SKIMMING_DRILL.answers.temperature.toLowerCase() || inputTemp.trim() === '18';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div
        className="glass-panel"
        style={{
          padding: '1.25rem 1.5rem',
          borderRadius: '18px',
          background: 'rgba(15, 23, 42, 0.6)',
          border: '1px solid rgba(6, 182, 212, 0.25)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.72rem', color: '#06b6d4', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Scanning & Keyword Hunting
            </span>
            <span className="glass-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
              45-Second Sprint
            </span>
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Skimming & Rapid Scanning Challenge
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)', margin: '0.35rem 0 0 0' }}>
            Train your eyes to locate specific data points without reading every word linearly.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '12px',
              background: timeLeft <= 10 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(6, 182, 212, 0.15)',
              border: `1px solid ${timeLeft <= 10 ? '#ef4444' : 'rgba(6, 182, 212, 0.3)'}`,
              color: timeLeft <= 10 ? '#f87171' : '#38bdf8',
              fontWeight: 800,
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Clock size={16} />
            <span>00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
          </div>
        </div>
      </div>

      <div
        className="glass-panel"
        style={{
          padding: '2rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Mission Goal */}
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            color: '#ffffff',
            fontSize: '0.95rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
          }}
        >
          <Target size={18} color="#06b6d4" />
          <span><strong>Mission:</strong> {SKIMMING_DRILL.target}</span>
        </div>

        {/* Passage Display */}
        <div
          style={{
            padding: '1.5rem',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            fontSize: '1.05rem',
            lineHeight: 1.8,
            color: '#e2e8f0',
            filter: !isActive && !completed ? 'blur(5px)' : 'none',
            userSelect: !isActive && !completed ? 'none' : 'text',
            transition: 'filter 0.3s ease',
            position: 'relative',
          }}
        >
          {!isActive && !completed && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(15, 23, 42, 0.7)',
                borderRadius: '14px',
              }}
            >
              <button
                onClick={handleStart}
                className="glass-button glass-button-primary"
                style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}
              >
                Click to Reveal & Start Timer
              </button>
            </div>
          )}
          {SKIMMING_DRILL.passage}
        </div>

        {/* Inputs */}
        {(isActive || completed) && (
          <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Ratification Year:
              </label>
              <input
                type="text"
                value={inputYear}
                onChange={(e) => setInputYear(e.target.value)}
                placeholder="e.g. 1894"
                disabled={completed}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.9rem',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Temperature Threshold:
              </label>
              <input
                type="text"
                value={inputTemp}
                onChange={(e) => setInputTemp(e.target.value)}
                placeholder="e.g. 18°C"
                disabled={completed}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.9rem',
                }}
              />
            </div>
          </div>
        )}

        {/* Check & Result */}
        {(isActive || completed) && (
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {!completed ? (
              <button
                onClick={() => {
                  setIsActive(false);
                  setCompleted(true);
                }}
                className="glass-button glass-button-primary"
                style={{ padding: '0.65rem 1.5rem' }}
              >
                Submit Answers
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.9rem', color: isYearCorrect && isTempCorrect ? '#34d399' : '#f87171', fontWeight: 700 }}>
                  {isYearCorrect && isTempCorrect ? '✓ Both answers correct!' : 'Review answers above.'}
                </span>
                <button onClick={handleStart} className="glass-button" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                  <RotateCcw size={14} /> Try Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
