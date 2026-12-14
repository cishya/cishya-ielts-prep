/**
 * src/components/listening/ListeningQuestionRenderer.jsx
 *
 * Dedicated Question Renderer for IELTS Listening:
 * - Form completion & note completion with inline blanks and word limit indicators
 * - Single choice & multiple selection
 * - Matching questions
 * - Review flag toggling
 */

import React from 'react';

export default function ListeningQuestionRenderer({
  question,
  value,
  onChange,
  disabled = false,
  isFlagged = false,
  onToggleFlag = null,
}) {
  const currentVal = value !== undefined && value !== null ? value : '';

  const countWords = (text) => {
    if (!text || typeof text !== 'string') return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const maxWords = question.inputRules?.maxWords || null;
  const wordCount = typeof currentVal === 'string' ? countWords(currentVal) : 0;
  const isOverWordLimit = maxWords && wordCount > maxWords;

  return (
    <div
      id={`lis-question-${question.id}`}
      style={{
        padding: '1.25rem',
        borderRadius: '16px',
        background: isFlagged
          ? 'rgba(245, 158, 11, 0.08)'
          : 'rgba(255, 255, 255, 0.03)',
        border: isFlagged
          ? '1px solid rgba(245, 158, 11, 0.4)'
          : '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        marginBottom: '1rem',
        transition: 'all 0.2s ease',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(59, 130, 246, 0.2))',
              color: '#c084fc',
              fontWeight: 700,
              fontSize: '0.82rem',
              border: '1px solid rgba(168, 85, 247, 0.3)',
            }}
          >
            {question.order}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {question.type.replace(/_/g, ' ')}
          </span>
        </div>

        {onToggleFlag && (
          <button
            type="button"
            onClick={onToggleFlag}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isFlagged ? '#f59e0b' : 'var(--text-muted, #64748b)',
              fontSize: '0.78rem',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title={isFlagged ? 'Remove review flag' : 'Flag for review'}
          >
            <span>{isFlagged ? '🚩 Flagged' : '🏳️ Flag'}</span>
          </button>
        )}
      </div>

      {/* Instructions */}
      {question.instructions && (
        <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-sub, #94a3b8)', marginBottom: '0.5rem' }}>
          {question.instructions}
        </div>
      )}

      {/* Prompt */}
      <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-main, #f8fafc)', marginBottom: '0.85rem', lineHeight: 1.5 }}>
        {question.prompt}
      </div>

      {/* RENDERER: Single Choice */}
      {question.type === 'single_choice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {(question.options || []).map((opt) => {
            const optLetter = opt.trim().charAt(0);
            const isSelected = String(currentVal).toUpperCase() === optLetter.toUpperCase();

            return (
              <label
                key={opt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.95rem',
                  borderRadius: '10px',
                  background: isSelected ? 'rgba(168, 85, 247, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                  border: isSelected ? '1px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: disabled ? 'default' : 'pointer',
                }}
              >
                <input
                  type="radio"
                  name={`lis_q_${question.id}`}
                  value={optLetter}
                  checked={isSelected}
                  disabled={disabled}
                  onChange={() => onChange(optLetter)}
                  style={{ accentColor: '#c084fc', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '0.9rem', color: isSelected ? '#ffffff' : 'var(--text-sub, #cbd5e1)' }}>
                  {opt}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* RENDERER: Multiple Choice (Multi-select) */}
      {question.type === 'multiple_choice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {(question.options || []).map((opt) => {
            const optLetter = opt.trim().charAt(0);
            const selectedList = Array.isArray(currentVal) ? currentVal : [];
            const isChecked = selectedList.includes(optLetter);

            const handleToggle = () => {
              if (disabled) return;
              if (isChecked) {
                onChange(selectedList.filter((x) => x !== optLetter));
              } else {
                if (question.markSlots && selectedList.length >= question.markSlots) {
                  onChange([...selectedList.slice(1), optLetter]);
                } else {
                  onChange([...selectedList, optLetter]);
                }
              }
            };

            return (
              <label
                key={opt}
                onClick={handleToggle}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.95rem',
                  borderRadius: '10px',
                  background: isChecked ? 'rgba(168, 85, 247, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                  border: isChecked ? '1px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: disabled ? 'default' : 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={disabled}
                  onChange={() => {}}
                  style={{ accentColor: '#c084fc', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '0.9rem', color: isChecked ? '#ffffff' : 'var(--text-sub, #cbd5e1)' }}>
                  {opt}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* RENDERER: Matching */}
      {question.type === 'matching' && (
        <div>
          <select
            value={currentVal}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            style={{
              padding: '0.65rem 1rem',
              borderRadius: '10px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              fontSize: '0.9rem',
              outline: 'none',
              cursor: disabled ? 'default' : 'pointer',
            }}
          >
            <option value="">-- Select option --</option>
            {(question.options || []).map((opt) => (
              <option key={opt} value={opt} style={{ background: '#0f172a', color: '#fff' }}>
                Option {opt}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* RENDERER: Form / Note Completion & Short Answer */}
      {[
        'form_completion',
        'note_completion',
        'table_completion',
        'flowchart_completion',
        'summary_completion',
        'sentence_completion',
        'short_answer',
        'plan_map_diagram_label',
      ].includes(question.type) && (
        <div>
          <input
            type="text"
            value={currentVal}
            disabled={disabled}
            placeholder={question.inputRules?.placeholder || 'Write your answer...'}
            onChange={(e) => onChange(e.target.value)}
            style={{
              width: '100%',
              padding: '0.7rem 1rem',
              borderRadius: '10px',
              background: 'rgba(15, 23, 42, 0.6)',
              border: isOverWordLimit
                ? '1px solid #ef4444'
                : '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              fontSize: '0.92rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />

          {maxWords && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '0.35rem',
                fontSize: '0.75rem',
                color: isOverWordLimit ? '#ef4444' : 'var(--text-muted, #94a3b8)',
              }}
            >
              <span>{maxWords > 1 ? `Max ${maxWords} words` : 'Single word / number'}</span>
              <span>{wordCount} / {maxWords} words</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
