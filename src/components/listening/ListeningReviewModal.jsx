/**
 * src/components/listening/ListeningReviewModal.jsx
 *
 * Post-Submission Review Modal for IELTS Listening:
 * - Band estimate (for 40-question forms) or raw mark totals (for drills)
 * - Filtering by outcome (All / Correct / Incorrect / Unanswered)
 * - Candidate vs Accepted answer comparison
 * - Audio timestamp interval badge and evidence quote
 * - Full transcript toggle
 */

import React, { useState } from 'react';

export default function ListeningReviewModal({
  result,
  contentSet,
  onClose,
  onRetry,
}) {
  const [filter, setFilter] = useState('all');
  const [showFullTranscript, setShowFullTranscript] = useState(false);

  if (!result) return null;

  const rawMarks = result.rawMarks || { score: 0, totalAvailable: 0, percentage: 0 };
  const band = result.bandEstimate;
  const items = result.itemResults || [];

  const filteredItems = items.filter((item) => {
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'incorrect') return !item.isCorrect && item.status !== 'unanswered';
    if (filter === 'unanswered') return item.status === 'unanswered';
    return true;
  });

  const correctCount = items.filter((i) => i.isCorrect).length;
  const incorrectCount = items.filter((i) => !i.isCorrect && item.status !== 'unanswered').length;
  const unansweredCount = items.filter((i) => i.status === 'unanswered').length;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(5, 8, 16, 0.85)',
        backdropFilter: 'blur(20px)',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '850px',
          maxHeight: '90vh',
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.12))',
          borderRadius: '24px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.75rem 2rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(59, 130, 246, 0.08))',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '1.25rem' }}>🎧</span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                {contentSet?.title || 'IELTS Listening Review'}
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-sub, #94a3b8)' }}>
              Deterministic scoring verified against reviewed audio answer keys and timestamps.
            </p>
          </div>

          {/* Score Badge */}
          <div
            style={{
              textAlign: 'right',
              padding: '0.65rem 1.25rem',
              borderRadius: '16px',
              background: 'rgba(168, 85, 247, 0.15)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
            }}
          >
            {band ? (
              <>
                <div style={{ fontSize: '0.72rem', color: '#c084fc', textTransform: 'uppercase', fontWeight: 600 }}>
                  Estimated Band
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                  {band.toFixed(1)}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '0.72rem', color: '#c084fc', textTransform: 'uppercase', fontWeight: 600 }}>
                  Raw Score
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>
                  {rawMarks.score} / {rawMarks.totalAvailable}
                </div>
              </>
            )}
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
              {rawMarks.percentage}% Accuracy
            </div>
          </div>
        </div>

        {/* Filters and Transcript Action */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[
              { id: 'all', label: `All (${items.length})` },
              { id: 'correct', label: `Correct (${correctCount})`, color: '#10b981' },
              { id: 'incorrect', label: `Incorrect (${incorrectCount})`, color: '#ef4444' },
              { id: 'unanswered', label: `Unanswered (${unansweredCount})`, color: '#f59e0b' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: '8px',
                  border: filter === f.id ? '1px solid #c084fc' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: filter === f.id ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                  color: filter === f.id ? '#ffffff' : (f.color || 'var(--text-sub, #94a3b8)'),
                  fontSize: '0.82rem',
                  fontWeight: filter === f.id ? 600 : 500,
                  cursor: 'pointer',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFullTranscript((s) => !s)}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              background: showFullTranscript ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            {showFullTranscript ? 'Hide Transcript' : '📜 View Full Transcript'}
          </button>
        </div>

        {/* Full Transcript Drawer */}
        {showFullTranscript && contentSet?.sections?.[0]?.transcript && (
          <div
            style={{
              padding: '1.25rem 2rem',
              maxHeight: '180px',
              overflowY: 'auto',
              background: 'rgba(0, 0, 0, 0.3)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.85rem',
              color: '#cbd5e1',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.6,
            }}
          >
            {contentSet.sections[0].transcript}
          </div>
        )}

        {/* Items List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {filteredItems.map((item, idx) => {
            const isCorrect = item.isCorrect;
            const statusLabel = item.status === 'word_limit_exceeded'
              ? 'Word Limit Exceeded'
              : item.status === 'unanswered'
              ? 'Unanswered'
              : isCorrect
              ? 'Correct'
              : 'Incorrect';

            const statusColor = isCorrect ? '#10b981' : item.status === 'unanswered' ? '#f59e0b' : '#ef4444';

            return (
              <div
                key={item.questionId || idx}
                style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  background: isCorrect ? 'rgba(16, 185, 129, 0.04)' : 'rgba(239, 68, 68, 0.04)',
                  border: isCorrect ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>
                    Question {idx + 1} ({item.questionId})
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: statusColor,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      background: `${statusColor}18`,
                    }}
                  >
                    {statusLabel} (+{item.awardedMarks}/{item.maxMarks} marks)
                  </span>
                </div>

                {/* Answers */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '0.75rem',
                    margin: '0.75rem 0',
                    fontSize: '0.88rem',
                  }}
                >
                  <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)', marginBottom: '2px' }}>
                      Your Answer:
                    </div>
                    <div style={{ fontWeight: 600, color: isCorrect ? '#10b981' : '#f87171' }}>
                      {item.submittedValue ? String(item.submittedValue) : '— (No answer)'}
                    </div>
                  </div>

                  <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)', marginBottom: '2px' }}>
                      Accepted Answer(s):
                    </div>
                    <div style={{ fontWeight: 600, color: '#c084fc' }}>
                      {item.acceptedAnswers?.join('  OR  ') || '—'}
                    </div>
                  </div>
                </div>

                {/* Timestamp evidence & quote */}
                {item.evidenceRef && (
                  <div
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      background: 'rgba(168, 85, 247, 0.06)',
                      borderLeft: '3px solid #c084fc',
                      fontSize: '0.82rem',
                      color: '#cbd5e1',
                      margin: '0.6rem 0',
                    }}
                  >
                    {item.evidenceRef.audioTimestampRange && (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: '#c084fc',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: 'rgba(168, 85, 247, 0.2)',
                          marginRight: '8px',
                        }}
                      >
                        ⏱️ {item.evidenceRef.audioTimestampRange[0]}s – {item.evidenceRef.audioTimestampRange[1]}s
                      </span>
                    )}
                    "{item.evidenceRef.quote}"
                  </div>
                )}

                {item.explanation && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', marginTop: '0.5rem', lineHeight: 1.5 }}>
                    <strong style={{ color: '#ffffff' }}>Why: </strong>
                    {item.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1.25rem 2rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#ffffff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              🔄 Retry Form
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.65rem 1.5rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Done & Return to Library
          </button>
        </div>
      </div>
    </div>
  );
}
