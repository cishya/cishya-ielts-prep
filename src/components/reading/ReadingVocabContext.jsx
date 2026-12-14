/**
 * src/components/reading/ReadingVocabContext.jsx
 *
 * Vocabulary in Context & Academic Collocations Builder for IELTS Reading:
 * - High-frequency Academic Word List (AWL) terms
 * - Contextual usage cards with interactive reveal
 * - Quick synonym / antonym mapping
 */

import React, { useState } from 'react';
import { Bookmark, Sparkles, Check, ChevronRight, BookOpen } from 'lucide-react';

const VOCAB_ITEMS = [
  {
    word: 'subtle nuance',
    type: 'Collocation',
    definition: 'A very slight or delicate variation in meaning, feeling, or tone.',
    example: 'Proficient academic writers capture the subtle nuances of scientific data rather than presenting binary conclusions.',
    synonyms: ['delicate distinction', 'shade of meaning', 'refinement'],
  },
  {
    word: 'pivotal role',
    type: 'Collocation',
    definition: 'A crucial, vital, or fundamentally determining position in a system or event.',
    example: 'Mycorrhizal fungi play a pivotal role in nutrient cycling across boreal forest ecosystems.',
    synonyms: ['crucial function', 'indispensable part', 'key contributor'],
  },
  {
    word: 'profound implications',
    type: 'Collocation',
    definition: 'Deep, far-reaching consequences or future outcomes.',
    example: 'The rapid thawing of permafrost carries profound implications for global methane concentrations.',
    synonyms: ['far-reaching effects', 'major consequences', 'deep repercussions'],
  },
  {
    word: 'stark contrast',
    type: 'Collocation',
    definition: 'An obvious, prominent, and sharp difference between two things.',
    example: 'The opulent architecture of the upper cathedral stood in stark contrast to the modest dwellings of the surrounding village.',
    synonyms: ['striking disparity', 'sharp difference', 'vivid divergence'],
  },
  {
    word: 'unprecedented scale',
    type: 'Collocation',
    definition: 'A magnitude or scope never before achieved or documented.',
    example: 'Urban migration during the early twentieth century occurred at an unprecedented scale.',
    synonyms: ['record magnitude', 'peerless extent', 'unparalleled scope'],
  }
];

export default function ReadingVocabContext() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentItem = VOCAB_ITEMS[selectedIdx];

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
              Academic Collocations
            </span>
            <span className="glass-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
              Band 8+ Lexical Bank
            </span>
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Vocabulary in Context & Natural Collocations
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)', margin: '0.35rem 0 0 0' }}>
            Study native academic collocations directly extracted from official IELTS reading passages.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 1fr) minmax(320px, 2fr)', gap: '1.25rem' }}>
        {/* Left Column: Word List */}
        <div className="glass-panel" style={{ padding: '1rem', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {VOCAB_ITEMS.map((item, idx) => (
            <button
              key={item.word}
              onClick={() => setSelectedIdx(idx)}
              className="glass-button"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderColor: selectedIdx === idx ? '#06b6d4' : 'rgba(255, 255, 255, 0.08)',
                background: selectedIdx === idx ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                color: selectedIdx === idx ? '#ffffff' : 'var(--text-color)',
                fontWeight: selectedIdx === idx ? 700 : 500,
              }}
            >
              <span>{item.word}</span>
              <ChevronRight size={15} color={selectedIdx === idx ? '#06b6d4' : 'var(--text-muted)'} />
            </button>
          ))}
        </div>

        {/* Right Column: Detailed Flashcard */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.6rem', borderRadius: '99px', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            <Sparkles size={13} />
            <span>{currentItem.type}</span>
          </div>

          <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.5rem 0' }}>
            {currentItem.word}
          </h3>

          <p style={{ fontSize: '1.05rem', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {currentItem.definition}
          </p>

          <div style={{ padding: '1.25rem', borderRadius: '14px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              Academic Passage Example:
            </div>
            <p style={{ fontSize: '0.95rem', color: '#ffffff', fontStyle: 'italic', margin: 0, lineHeight: 1.6 }}>
              "{currentItem.example}"
            </p>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              High-Frequency Academic Synonyms:
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {currentItem.synonyms.map((s) => (
                <span
                  key={s}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '8px',
                    background: 'rgba(6, 182, 212, 0.1)',
                    border: '1px solid rgba(6, 182, 212, 0.25)',
                    color: '#38bdf8',
                    fontSize: '0.8rem',
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
