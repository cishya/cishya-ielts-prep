/**
 * src/components/reading/QuestionNavigator.jsx
 *
 * Interactive question navigation grid for IELTS Academic Reading.
 * Shows:
 * - Answered status (filled background)
 * - Flagged status (amber marker)
 * - Active question highlight
 * - Quick jump to question
 */

import React from 'react';

export default function QuestionNavigator({
  questions = [],
  answers = {},
  flaggedQuestionIds = new Set(),
  activeQuestionId = null,
  onSelectQuestion = null,
}) {
  const answeredCount = questions.filter((q) => {
    const val = answers[q.id]?.value !== undefined ? answers[q.id].value : answers[q.id];
    return val !== undefined && val !== null && String(val).trim() !== '';
  }).length;

  const flaggedCount = flaggedQuestionIds.size;

  return (
    <div
      style={{
        padding: '1rem',
        borderRadius: '16px',
        background: 'rgba(15, 23, 42, 0.5)',
        border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Header status count */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.85rem',
          fontSize: '0.82rem',
        }}
      >
        <div style={{ color: 'var(--text-sub, #cbd5e1)', fontWeight: 600 }}>
          Questions: <span style={{ color: '#06b6d4' }}>{answeredCount}</span> / {questions.length}
        </div>
        {flaggedCount > 0 && (
          <div style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '4px' }}>
            🚩 {flaggedCount} flagged
          </div>
        )}
      </div>

      {/* Grid of question buttons */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(36px, 1fr))',
          gap: '6px',
        }}
      >
        {questions.map((q) => {
          const val = answers[q.id]?.value !== undefined ? answers[q.id].value : answers[q.id];
          const isAnswered = val !== undefined && val !== null && String(val).trim() !== '';
          const isFlagged = flaggedQuestionIds.has(q.id);
          const isActive = activeQuestionId === q.id;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuestion && onSelectQuestion(q.id)}
              style={{
                position: 'relative',
                height: '36px',
                borderRadius: '8px',
                border: isActive
                  ? '2px solid #06b6d4'
                  : isAnswered
                  ? '1px solid rgba(6, 182, 212, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                background: isAnswered
                  ? 'linear-gradient(135deg, rgba(6, 182, 212, 0.3), rgba(59, 130, 246, 0.3))'
                  : 'rgba(255, 255, 255, 0.03)',
                color: isAnswered ? '#ffffff' : 'var(--text-sub, #94a3b8)',
                fontWeight: isActive || isAnswered ? 700 : 500,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease',
              }}
              title={`Question ${q.order}${isAnswered ? ' (Answered)' : ''}${isFlagged ? ' (Flagged)' : ''}`}
            >
              {q.order}
              {isFlagged && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#f59e0b',
                    boxShadow: '0 0 6px #f59e0b',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
