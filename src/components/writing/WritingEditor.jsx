/**
 * src/components/writing/WritingEditor.jsx
 *
 * Distraction-free, responsive IELTS Writing essay editor with live word counters,
 * autosave status, paragraph statistics, and typography scaling.
 * Styled with native Cishya luxury optical glass design language.
 */

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Cloud, CloudOff, RefreshCw } from 'lucide-react';

export default function WritingEditor({
  taskType = 'task1',
  value = '',
  onChange,
  minWords = 150,
  saveStatus = 'saved', // 'saved' | 'saving' | 'error' | 'offline_cached'
  disabled = false,
  placeholder = 'Begin typing your academic response here...',
}) {
  const [fontSize, setFontSize] = useState('base'); // 'sm' | 'base' | 'lg'

  // Live word and paragraph stats
  const trimmed = (value || '').trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(Boolean) : [];
  const paragraphCount = paragraphs.length;

  const progressPercent = Math.min(100, Math.round((wordCount / minWords) * 100));
  const isTargetMet = wordCount >= minWords;

  const fontStyle = {
    sm: { fontSize: '0.88rem', lineHeight: '1.65' },
    base: { fontSize: '0.98rem', lineHeight: '1.75' },
    lg: { fontSize: '1.12rem', lineHeight: '1.85' },
  }[fontSize];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: '20px',
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Top Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          padding: '0.85rem 1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
        }}
      >
        {/* Word count target badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              border: isTargetMet
                ? '1px solid rgba(16, 185, 129, 0.4)'
                : '1px solid rgba(245, 158, 11, 0.4)',
              background: isTargetMet
                ? 'rgba(16, 185, 129, 0.15)'
                : 'rgba(245, 158, 11, 0.15)',
              color: isTargetMet ? '#34d399' : '#fbbf24',
              transition: 'all 0.25s ease',
            }}
          >
            {isTargetMet ? (
              <CheckCircle2 size={14} color="#34d399" />
            ) : (
              <AlertTriangle size={14} color="#fbbf24" />
            )}
            <span>
              {wordCount} / {minWords} words
            </span>
            {isTargetMet ? (
              <span style={{ fontSize: '0.7rem', color: '#a7f3d0', fontWeight: 500 }}>
                (Target Met)
              </span>
            ) : (
              <span style={{ fontSize: '0.7rem', color: '#fde68a', fontWeight: 500 }}>
                ({minWords - wordCount} needed)
              </span>
            )}
          </div>

          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
            {paragraphCount} {paragraphCount === 1 ? 'paragraph' : 'paragraphs'}
          </span>
        </div>

        {/* Right tools: Font zoom & Autosave status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {/* Font scale buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '2px',
            }}
          >
            {[
              { id: 'sm', label: 'A-' },
              { id: 'base', label: 'A' },
              { id: 'lg', label: 'A+' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFontSize(f.id)}
                style={{
                  padding: '0.2rem 0.55rem',
                  fontSize: '0.74rem',
                  fontWeight: fontSize === f.id ? 700 : 500,
                  borderRadius: '6px',
                  border: 'none',
                  background: fontSize === f.id ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                  color: fontSize === f.id ? '#ffffff' : '#94a3b8',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Autosave status indicator */}
          <div style={{ fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            {saveStatus === 'saving' && (
              <span style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
                <span>Saving...</span>
              </span>
            )}
            {saveStatus === 'saved' && (
              <span style={{ color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Cloud size={14} color="#34d399" />
                <span>Saved</span>
              </span>
            )}
            {saveStatus === 'offline_cached' && (
              <span style={{ color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <CloudOff size={14} color="#fbbf24" />
                <span>Cached offline</span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span style={{ color: '#f87171', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <AlertTriangle size={14} color="#f87171" />
                <span>Save issue</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Progress Line */}
      <div style={{ width: '100%', height: '3px', background: 'rgba(255, 255, 255, 0.05)' }}>
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            background: isTargetMet ? '#10b981' : '#f59e0b',
            transition: 'width 0.3s ease, background-color 0.3s ease',
          }}
        />
      </div>

      {/* Main TextArea */}
      <div style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column' }}>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          spellCheck={true}
          style={{
            width: '100%',
            flex: 1,
            minHeight: '440px',
            background: 'transparent',
            border: 'none',
            color: '#f8fafc',
            outline: 'none',
            resize: 'vertical',
            padding: '0.5rem',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            ...fontStyle,
          }}
        />
      </div>

      {/* Bottom Status Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 1.25rem',
          background: 'rgba(255, 255, 255, 0.02)',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '0.74rem',
          color: '#64748b',
        }}
      >
        <span>Press Enter twice for paragraph breaks</span>
        <span>
          {taskType === 'task1' ? 'Task 1 (1/3 band weighting)' : 'Task 2 (2/3 band weighting)'}
        </span>
      </div>
    </div>
  );
}
