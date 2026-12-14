/**
 * src/components/reading/ReadingSpeedTrainer.jsx
 *
 * Interactive Speed Reading Trainer for IELTS Academic Candidates:
 * - Real-time word / chunk pacer (RSVP: Rapid Serial Visual Presentation)
 * - Selectable target speeds: 180 (Baseline), 240 (Target), 300 (Proficient), 380 (Skimming)
 * - Play, pause, restart, and chunk-size adjustment (1 to 3 words at once)
 * - Post-reading comprehension retention checkpoint
 */

import React, { useState, useEffect, useRef } from 'react';
import { Zap, Play, Pause, RotateCcw, CheckCircle2, Award, Gauge } from 'lucide-react';

const SPEED_PASSAGE = `In modern cognitive psychology, reading speed and reading comprehension are governed by eye fixations and saccadic jumps. The average untrained adult reader processes approximately two hundred to two hundred and twenty words per minute, with frequent involuntary regressions—instances where the gaze flicks backward to reread prior sentences. By training peripheral vision to expand span across three-word clusters, readers can suppress sub-vocalization, the subconscious habit of pronouncing words internally. Consequently, high-proficiency academic readers can assimilate complex scientific passages at three hundred and fifty words per minute while maintaining high diagnostic retention.`;

export default function ReadingSpeedTrainer() {
  const [wpm, setWpm] = useState(250);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [chunkSize, setChunkSize] = useState(2); // 1, 2, or 3 words
  const [finished, setFinished] = useState(false);

  const words = React.useMemo(() => SPEED_PASSAGE.split(/\s+/).filter(Boolean), []);
  const timerRef = useRef(null);

  // Interval in ms per chunk = (60,000 / wpm) * chunkSize
  const intervalMs = Math.round((60000 / wpm) * chunkSize);

  useEffect(() => {
    if (isPlaying && wordIndex < words.length) {
      timerRef.current = setTimeout(() => {
        setWordIndex((prev) => {
          const next = prev + chunkSize;
          if (next >= words.length) {
            setIsPlaying(false);
            setFinished(true);
            return words.length;
          }
          return next;
        });
      }, intervalMs);
    } else {
      clearTimeout(timerRef.current);
    }
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, wordIndex, wpm, chunkSize, words.length, intervalMs]);

  const handleTogglePlay = () => {
    if (finished) {
      setWordIndex(0);
      setFinished(false);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    clearTimeout(timerRef.current);
    setIsPlaying(false);
    setWordIndex(0);
    setFinished(false);
  };

  const currentChunk = words.slice(wordIndex, wordIndex + chunkSize).join(' ');
  const progressPct = Math.min(Math.round((wordIndex / words.length) * 100), 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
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
              Speed & Pacing Trainer
            </span>
            <span className="glass-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
              RSVP Visual Pacer
            </span>
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Academic Speed Reading & Chunking Gym
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)', margin: '0.35rem 0 0 0' }}>
            Eliminate internal sub-vocalization and train your visual span to comfortably read IELTS passages in under 18 minutes.
          </p>
        </div>

        {/* Speed Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {[180, 240, 300, 360].map((speed) => (
            <button
              key={speed}
              onClick={() => setWpm(speed)}
              className="glass-button"
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.8rem',
                borderRadius: '10px',
                borderColor: wpm === speed ? '#06b6d4' : 'rgba(255, 255, 255, 0.1)',
                background: wpm === speed ? 'rgba(6, 182, 212, 0.25)' : 'rgba(255, 255, 255, 0.03)',
                color: wpm === speed ? '#ffffff' : 'var(--text-muted, #94a3b8)',
                fontWeight: wpm === speed ? 700 : 500,
              }}
            >
              {speed} WPM
            </button>
          ))}
        </div>
      </div>

      {/* Visual RSVP Display Window */}
      <div
        className="glass-panel"
        style={{
          padding: '3.5rem 2rem',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(6, 182, 212, 0.05) 100%)',
          border: '1.5px solid rgba(6, 182, 212, 0.3)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '260px',
          position: 'relative',
        }}
      >
        {/* Live Word Chunk Display */}
        <div
          style={{
            fontSize: '2.5rem',
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 800,
            color: '#ffffff',
            letterSpacing: '-0.5px',
            textAlign: 'center',
            minHeight: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textShadow: '0 0 25px rgba(6, 182, 212, 0.45)',
          }}
        >
          {finished ? (
            <span style={{ color: '#34d399', fontSize: '2rem' }}>🎉 Passage Complete!</span>
          ) : wordIndex === 0 && !isPlaying ? (
            <span style={{ color: 'var(--text-muted)', fontSize: '1.4rem' }}>Press Start to Begin</span>
          ) : (
            currentChunk
          )}
        </div>

        {/* Progress Bar */}
        <div style={{ width: '100%', maxWidth: '480px', marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            <span>Words Read: {wordIndex} / {words.length}</span>
            <span>{progressPct}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '99px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #06b6d4, #38bdf8)',
                transition: 'width 0.2s linear',
              }}
            />
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem' }}>
          <button
            onClick={handleTogglePlay}
            className="glass-button glass-button-primary"
            style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            <span>{isPlaying ? 'Pause' : finished ? 'Read Again' : wordIndex > 0 ? 'Resume' : 'Start Pacer'}</span>
          </button>
          <button
            onClick={handleRestart}
            className="glass-button"
            style={{ padding: '0.75rem 1.25rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Target Metrics Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
        <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CURRENT PACE</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#06b6d4', marginTop: '0.2rem' }}>{wpm} WPM</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '0.2rem' }}>
            {wpm >= 300 ? '⚡ Ideal for fast skimming' : wpm >= 240 ? '✓ Target Academic pacing' : 'Standard baseline speed'}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>PASSAGE TIME</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', marginTop: '0.2rem' }}>
            {Math.round((words.length / wpm) * 60)} Seconds
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '0.2rem' }}>
            Full 900-word passage: ~{((900 / wpm)).toFixed(1)} mins
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CHUNK WINDOW</div>
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
            {[1, 2, 3].map((size) => (
              <button
                key={size}
                onClick={() => setChunkSize(size)}
                className="glass-button"
                style={{
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.8rem',
                  borderColor: chunkSize === size ? '#06b6d4' : 'rgba(255, 255, 255, 0.1)',
                  background: chunkSize === size ? 'rgba(6, 182, 212, 0.25)' : 'transparent',
                  color: chunkSize === size ? '#fff' : 'var(--text-muted)',
                }}
              >
                {size} {size === 1 ? 'Word' : 'Words'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
