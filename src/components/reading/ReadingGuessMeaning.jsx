/**
 * src/components/reading/ReadingGuessMeaning.jsx
 *
 * Guess Meaning from Context Trainer for IELTS Reading:
 * - High-level academic excerpts with a low-frequency target word underlined
 * - 4 multiple-choice definitions
 * - Instant breakdown of context clues (contrast, definition, causal, or synonym clues)
 * - Score counter and streak tracking
 */

import React, { useState } from 'react';
import { Brain, CheckCircle2, XCircle, ArrowRight, Sparkles, HelpCircle, RotateCcw } from 'lucide-react';

const QUESTIONS = [
  {
    id: 'gm_1',
    word: 'precipitous',
    passage: 'Following the depletion of finite regional aquifer reserves, the agricultural sector experienced a <mark>precipitous</mark> decline in crop yields, forcing farmers to abandon high-water cereals within a single season.',
    options: [
      'Gradual and barely perceptible',
      'Extremely steep, rapid, and sudden',
      'Beneficial and economically sustainable',
      'Predictable over multi-decade cycles'
    ],
    correctIndex: 1,
    clueType: 'Causal Clue',
    explanation: 'The context states farmers had to abandon crops "within a single season" right after reserves were depleted, signaling an abrupt and steep fall rather than a gradual shift.'
  },
  {
    id: 'gm_2',
    word: 'ameliorate',
    passage: 'While punitive emissions fines failed to deter suburban commuters, municipal investments into complimentary electrified rapid transit did much to <mark>ameliorate</mark> urban traffic gridlock during morning peak hours.',
    options: [
      'Worsen and aggravate',
      'Make better, improve, or relieve',
      'Ignore completely',
      'Permanently document'
    ],
    correctIndex: 1,
    clueType: 'Contrast Clue',
    explanation: '"While punitive fines failed... investments did much to ameliorate gridlock." The contrast marker "while" indicates a positive outcome opposed to the failure of fines.'
  },
  {
    id: 'gm_3',
    word: 'dearth',
    passage: 'Historians investigating fourteenth-century monastic records frequently struggle with a <mark>dearth</mark> of surviving primary documents, as many archival codices were incinerated during civil rebellions.',
    options: [
      'Excessive abundance',
      'Severe scarcity or lack',
      'Surprising contradiction',
      'Detailed chronological record'
    ],
    correctIndex: 1,
    clueType: 'Cause & Effect Clue',
    explanation: 'Because documents were "incinerated during rebellions", researchers struggle with a scarcity or lack of surviving evidence.'
  },
  {
    id: 'gm_4',
    word: 'ephemeral',
    passage: 'Unlike enduring petroglyphs carved into basalt cliffs, pigments applied to exposed limestone exhibit <mark>ephemeral</mark> longevity, degrading within decades due to acid precipitation.',
    options: [
      'Short-lived and fleeting',
      'Virtually indestructible',
      'Chemically dangerous',
      'Culturally sacred'
    ],
    correctIndex: 0,
    clueType: 'Contrast Clue',
    explanation: 'The text contrasts "enduring petroglyphs" with the pigments that "degrade within decades", indicating they are short-lived.'
  }
];

export default function ReadingGuessMeaning() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const q = QUESTIONS[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === q.correctIndex;

  const handleSelect = (idx) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setAnsweredCount((prev) => prev + 1);
    if (idx === q.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      // Completed all
      setCurrentIndex(QUESTIONS.length);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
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
              Vocabulary Context Engine
            </span>
            <span className="glass-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
              Context Clues Mastery
            </span>
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Guess Meaning from Context Trainer
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)', margin: '0.35rem 0 0 0' }}>
            Learn how IELTS examiners test low-frequency vocabulary through syntax, contrast, and causal cues.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>SCORE</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#06b6d4' }}>
              {score} / {answeredCount}
            </div>
          </div>
        </div>
      </div>

      {currentIndex < QUESTIONS.length ? (
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '20px',
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Target Word Callout */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Question {currentIndex + 1} of {QUESTIONS.length}
              </span>
              <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.6rem', borderRadius: '99px', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', fontWeight: 700 }}>
                Target: {q.word}
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Clue Pattern: <strong>{q.clueType}</strong>
            </span>
          </div>

          {/* Academic Passage Excerpt */}
          <div
            style={{
              padding: '1.5rem',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '1.1rem',
              lineHeight: 1.7,
              color: '#ffffff',
              marginBottom: '1.75rem',
            }}
            dangerouslySetInnerHTML={{
              __html: q.passage.replace(
                '<mark>',
                '<span style="background: rgba(6, 182, 212, 0.25); color: #38bdf8; font-weight: 800; padding: 2px 6px; border-radius: 6px; border: 1px solid rgba(6, 182, 212, 0.5);">'
              ).replace('</mark>', '</span>')
            }}
          />

          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            Select the most accurate meaning of <strong style={{ color: '#fff' }}>"{q.word}"</strong> based on the excerpt:
          </div>

          {/* 4 Multiple Choice Options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.75rem' }}>
            {q.options.map((opt, optIdx) => {
              const isSelected = selectedOption === optIdx;
              let bg = 'rgba(255, 255, 255, 0.02)';
              let border = 'rgba(255, 255, 255, 0.08)';

              if (isAnswered) {
                if (optIdx === q.correctIndex) {
                  bg = 'rgba(16, 185, 129, 0.2)';
                  border = '#10b981';
                } else if (isSelected) {
                  bg = 'rgba(239, 68, 68, 0.2)';
                  border = '#ef4444';
                }
              } else if (isSelected) {
                bg = 'rgba(6, 182, 212, 0.2)';
                border = '#06b6d4';
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelect(optIdx)}
                  disabled={isAnswered}
                  type="button"
                  style={{
                    padding: '0.9rem 1.15rem',
                    borderRadius: '12px',
                    border: `1.5px solid ${border}`,
                    background: bg,
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    textAlign: 'left',
                    cursor: isAnswered ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: `1px solid ${border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {isAnswered && (
            <div
              style={{
                marginTop: '1.5rem',
                padding: '1rem 1.25rem',
                borderRadius: '12px',
                background: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', flex: 1 }}>
                {isCorrect ? <CheckCircle2 size={18} color="#10b981" /> : <XCircle size={18} color="#ef4444" />}
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: isCorrect ? '#34d399' : '#f87171' }}>
                    {isCorrect ? 'Correct Deduction!' : 'Incorrect Deduction'}
                  </div>
                  <div style={{ fontSize: '0.825rem', color: '#e2e8f0', marginTop: '0.2rem' }}>
                    {q.explanation}
                  </div>
                </div>
              </div>

              <button
                onClick={handleNext}
                className="glass-button glass-button-primary"
                style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <span>{currentIndex < QUESTIONS.length - 1 ? 'Next Question' : 'View Results'}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Results View */
        <div
          className="glass-panel"
          style={{
            padding: '3rem 2rem',
            borderRadius: '24px',
            textAlign: 'center',
            background: 'rgba(15, 23, 42, 0.7)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(6, 182, 212, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
            }}
          >
            <Sparkles size={28} color="#06b6d4" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>
            Context Clues Exercise Complete
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 1.5rem auto' }}>
            You correctly deduced <strong>{score}</strong> out of <strong>{QUESTIONS.length}</strong> academic terms using context signals.
          </p>
          <button
            onClick={handleReset}
            className="glass-button glass-button-primary"
            style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem' }}
          >
            <RotateCcw size={16} />
            <span>Practice Again</span>
          </button>
        </div>
      )}
    </div>
  );
}
