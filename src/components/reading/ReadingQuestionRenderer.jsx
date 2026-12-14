/**
 * src/components/reading/ReadingQuestionRenderer.jsx
 *
 * Reusable renderer for IELTS Reading question types:
 * - single_choice (A, B, C, D)
 * - multiple_choice (Multi-selection with max slots)
 * - true_false_not_given & yes_no_not_given (3-state segmented buttons)
 * - matching_headings & matching_features
 * - sentence_completion, summary_completion, short_answer (Word-limit validated inputs)
 */

import React from 'react';

export default function ReadingQuestionRenderer({
  question,
  value,
  onChange,
  disabled = false,
  isFlagged = false,
  onToggleFlag = null,
}) {
  const currentVal = value !== undefined && value !== null ? value : '';

  // Helpers for word count feedback
  const countWords = (text) => {
    if (!text || typeof text !== 'string') return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const maxWords = question.inputRules?.maxWords || null;
  const wordCount = typeof currentVal === 'string' ? countWords(currentVal) : 0;
  const isOverWordLimit = maxWords && wordCount > maxWords;

  return (
    <div
      id={`question-${question.id}`}
      style={{
        padding: '1.25rem',
        borderRadius: '16px',
        background: isFlagged
          ? 'rgba(245, 158, 11, 0.08)'
          : 'rgba(255, 255, 255, 0.03)',
        border: isFlagged
          ? '1px solid rgba(245, 158, 11, 0.4)'
          : '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        marginBottom: '1.25rem',
        transition: 'all 0.2s ease',
      }}
    >
      {/* Header: Question order & Flag action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(59, 130, 246, 0.2))',
              color: 'var(--brand-cyan, #06b6d4)',
              fontWeight: 700,
              fontSize: '0.85rem',
              border: '1px solid rgba(6, 182, 212, 0.3)',
            }}
          >
            {question.order}
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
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
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.25rem 0.5rem',
              borderRadius: '6px',
            }}
            title={isFlagged ? 'Remove review flag' : 'Flag for review'}
          >
            <span>{isFlagged ? '🚩 Flagged' : '🏳️ Flag'}</span>
          </button>
        )}
      </div>

      {/* Instructions if specific */}
      {question.instructions && (
        <div
          style={{
            fontSize: '0.82rem',
            fontStyle: 'italic',
            color: 'var(--text-sub, #94a3b8)',
            marginBottom: '0.65rem',
            lineHeight: 1.4,
          }}
        >
          {question.instructions}
        </div>
      )}

      {/* Prompt text */}
      <div
        style={{
          fontSize: '0.98rem',
          fontWeight: 500,
          color: 'var(--text-main, #f8fafc)',
          marginBottom: '1rem',
          lineHeight: 1.5,
        }}
      >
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
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  background: isSelected
                    ? 'rgba(6, 182, 212, 0.12)'
                    : 'rgba(255, 255, 255, 0.02)',
                  border: isSelected
                    ? '1px solid rgba(6, 182, 212, 0.5)'
                    : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: disabled ? 'default' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <input
                  type="radio"
                  name={`q_${question.id}`}
                  value={optLetter}
                  checked={isSelected}
                  disabled={disabled}
                  onChange={() => onChange(optLetter)}
                  style={{ accentColor: '#06b6d4', width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '0.92rem', color: isSelected ? '#ffffff' : 'var(--text-sub, #cbd5e1)' }}>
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
                  // Replace oldest or cap
                  const updated = [...selectedList.slice(1), optLetter];
                  onChange(updated);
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
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  background: isChecked
                    ? 'rgba(6, 182, 212, 0.12)'
                    : 'rgba(255, 255, 255, 0.02)',
                  border: isChecked
                    ? '1px solid rgba(6, 182, 212, 0.5)'
                    : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: disabled ? 'default' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={disabled}
                  onChange={() => {}} // handled by label click
                  style={{ accentColor: '#06b6d4', width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '0.92rem', color: isChecked ? '#ffffff' : 'var(--text-sub, #cbd5e1)' }}>
                  {opt}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* RENDERER: TRUE / FALSE / NOT GIVEN & YES / NO / NOT GIVEN */}
      {(question.type === 'true_false_not_given' || question.type === 'yes_no_not_given') && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
          {(question.type === 'true_false_not_given'
            ? ['TRUE', 'FALSE', 'NOT GIVEN']
            : ['YES', 'NO', 'NOT GIVEN']
          ).map((choice) => {
            const isSelected = String(currentVal).toUpperCase() === choice;

            return (
              <button
                key={choice}
                type="button"
                disabled={disabled}
                onClick={() => onChange(choice)}
                style={{
                  padding: '0.65rem 0.5rem',
                  borderRadius: '8px',
                  border: isSelected
                    ? '1px solid rgba(6, 182, 212, 0.8)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  background: isSelected
                    ? 'linear-gradient(135deg, rgba(6, 182, 212, 0.25), rgba(59, 130, 246, 0.25))'
                    : 'rgba(255, 255, 255, 0.03)',
                  color: isSelected ? '#ffffff' : 'var(--text-sub, #94a3b8)',
                  fontWeight: isSelected ? 700 : 500,
                  fontSize: '0.82rem',
                  cursor: disabled ? 'default' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {choice}
              </button>
            );
          })}
        </div>
      )}

      {/* RENDERER: Matching Headings / Features */}
      {question.type === 'matching_headings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <select
            value={currentVal}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              fontSize: '0.9rem',
              outline: 'none',
              cursor: disabled ? 'default' : 'pointer',
            }}
          >
            <option value="">-- Select matching heading --</option>
            {(question.options || []).map((opt) => {
              const valCode = opt.split(')')[0].trim();
              return (
                <option key={opt} value={valCode} style={{ background: '#0f172a', color: '#fff' }}>
                  {opt}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* RENDERER: Completion / Short Answer */}
      {['sentence_completion', 'summary_completion', 'short_answer', 'table_completion'].includes(question.type) && (
        <div>
          <input
            type="text"
            value={currentVal}
            disabled={disabled}
            placeholder={question.inputRules?.placeholder || 'Type your answer here...'}
            onChange={(e) => onChange(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              background: 'rgba(15, 23, 42, 0.6)',
              border: isOverWordLimit
                ? '1px solid #ef4444'
                : '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              fontSize: '0.92rem',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s ease',
            }}
          />

          {/* Word count status helper */}
          {maxWords && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '0.4rem',
                fontSize: '0.78rem',
                color: isOverWordLimit ? '#ef4444' : 'var(--text-muted, #94a3b8)',
              }}
            >
              <span>{maxWords > 1 ? `Max ${maxWords} words` : 'Single word only'}</span>
              <span>{wordCount} / {maxWords} words</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
