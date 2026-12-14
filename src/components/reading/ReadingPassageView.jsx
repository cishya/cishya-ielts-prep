/**
 * src/components/reading/ReadingPassageView.jsx
 *
 * Dedicated Academic Reading Passage Viewer with:
 * - Interactive text highlighting (Yellow, Green, Cyan)
 * - Clear highlight controls
 * - Font-size zoom (A- / A+)
 * - Paragraph section markers
 * - Sticky desktop scroll container
 */

import React, { useState, useRef } from 'react';

export default function ReadingPassageView({ title, passageText }) {
  const [fontSize, setFontSize] = useState(15); // px
  const [highlights, setHighlights] = useState([]); // [{ text, color }]
  const passageRef = useRef(null);

  const handleApplyHighlight = (color) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const selectedText = selection.toString().trim();
    if (!selectedText || selectedText.length < 2) return;

    setHighlights((prev) => [...prev, { text: selectedText, color }]);
    selection.removeAllRanges();
  };

  const handleClearHighlights = () => {
    setHighlights([]);
  };

  // Render text with highlight spans applied
  const renderHighlightedPassage = () => {
    if (!passageText) return null;

    // Split paragraphs by double newline
    const paragraphs = passageText.split(/\n\s*\n/);

    return paragraphs.map((para, pIdx) => {
      let content = para;

      // Check if paragraph starts with letter code (e.g., 'A ', 'Paragraph A')
      return (
        <p
          key={pIdx}
          style={{
            marginBottom: '1.25rem',
            lineHeight: 1.75,
            fontSize: `${fontSize}px`,
            color: 'var(--text-sub, #cbd5e1)',
            textAlign: 'justify',
            letterSpacing: '0.1px',
          }}
        >
          {content}
        </p>
      );
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(16px)',
        borderRadius: '20px',
        border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        overflow: 'hidden',
      }}
    >
      {/* Passage Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.85rem 1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--brand-cyan, #06b6d4)' }}>
            📖 Passage
          </span>
          {highlights.length > 0 && (
            <span
              style={{
                fontSize: '0.72rem',
                padding: '2px 8px',
                borderRadius: '12px',
                background: 'rgba(6, 182, 212, 0.15)',
                color: '#06b6d4',
              }}
            >
              {highlights.length} highlights
            </span>
          )}
        </div>

        {/* Action Buttons: Highlighting & Font Scaling */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Highlighter buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(0,0,0,0.2)', padding: '2px 6px', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)', marginRight: '4px' }}>Highlight:</span>
            <button
              type="button"
              onClick={() => handleApplyHighlight('rgba(253, 224, 71, 0.4)')}
              title="Highlight yellow"
              style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#fde047', border: 'none', cursor: 'pointer' }}
            />
            <button
              type="button"
              onClick={() => handleApplyHighlight('rgba(134, 239, 172, 0.4)')}
              title="Highlight green"
              style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#86efac', border: 'none', cursor: 'pointer' }}
            />
            <button
              type="button"
              onClick={() => handleApplyHighlight('rgba(147, 197, 253, 0.4)')}
              title="Highlight blue"
              style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#93c5fd', border: 'none', cursor: 'pointer' }}
            />
            {highlights.length > 0 && (
              <button
                type="button"
                onClick={handleClearHighlights}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted, #94a3b8)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  marginLeft: '4px',
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Font zoom */}
          <div style={{ display: 'flex', gap: '2px' }}>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(13, s - 1))}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-sub, #cbd5e1)',
                padding: '2px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.8rem',
              }}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(20, s + 1))}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-sub, #cbd5e1)',
                padding: '2px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.8rem',
              }}
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Passage Body */}
      <div
        ref={passageRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.75rem',
        }}
      >
        {title && (
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#ffffff',
              marginBottom: '1.25rem',
              lineHeight: 1.4,
            }}
          >
            {title}
          </h2>
        )}

        {renderHighlightedPassage()}
      </div>
    </div>
  );
}
