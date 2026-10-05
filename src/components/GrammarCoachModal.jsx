import React, { useState } from 'react';
import { X, Sparkles, RefreshCw, BookOpen, Shuffle } from 'lucide-react';

const GRAMMAR_STRUCTURES = [
  { id: 'conditional', label: 'Conditional Clauses',    example: 'If I were to choose...',                    pattern: 'If I were to [verb], I would [verb]...' },
  { id: 'passive',     label: 'Passive Voice',           example: 'It is widely acknowledged that...',          pattern: 'It is often [past participle] that...' },
  { id: 'relative',    label: 'Relative Clauses',        example: 'The experience that shaped me most was...', pattern: '[Noun], which/who [clause], [main verb]...' },
  { id: 'nominal',     label: 'Nominalization',           example: 'The rapid urbanisation of cities...',       pattern: 'The [noun form] of [concept] has led to...' },
  { id: 'perfect',     label: 'Perfect Tenses',           example: 'I have always believed that...',            pattern: 'I have [past participle] ... for as long as I can remember.' },
  { id: 'inversion',   label: 'Inversion for Emphasis',  example: 'Not only does technology connect us, but...', pattern: 'Not only does/is [subject] [verb], but also...' },
];

const PART3_TOPICS = [
  'The role of technology in modern education',
  'How cities should manage population growth',
  'Whether traditional values still matter today',
  'The impact of social media on young people',
  'How governments should approach environmental issues',
  'Whether money is the main motivator for people at work',
  'The importance of arts education in schools',
  'How globalisation affects local cultures',
  'The relationship between work and personal happiness',
  'Whether individuals or governments are responsible for environmental protection',
];

export default function GrammarCoachModal({ isOpen, onClose, onSaveNote, onShowToast, diagnostics }) {
  const [activeSection, setActiveSection] = useState('upgrader');
  const [inputText, setInputText] = useState('');
  const [upgraded, setUpgraded] = useState(null);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [selectedStructure, setSelectedStructure] = useState(GRAMMAR_STRUCTURES[0]);
  const [rouletteTopic, setRouletteTopic] = useState(PART3_TOPICS[0]);
  const [rouletteInput, setRouletteInput] = useState('');

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    if (!inputText.trim()) return;
    setIsUpgrading(true);
    await new Promise(r => setTimeout(r, 1200));
    const base = inputText.trim().toLowerCase().replace(/^i (think|believe|feel) (that )?/, '');
    const word3 = inputText.trim().split(' ')[2] || 'impact';
    setUpgraded({
      conditional: `If I were to consider this carefully, I would argue that ${base}`,
      passive: `It is widely acknowledged that ${base}`,
      relative: `This is a matter which, in retrospect, has proven to be far more significant than it first appeared.`,
      nominal: `The growing ${word3} of this issue has led to considerable societal reflection and debate.`,
    });
    setIsUpgrading(false);
  };

  const spinRoulette = () => {
    setRouletteTopic(PART3_TOPICS[Math.floor(Math.random() * PART3_TOPICS.length)]);
    setSelectedStructure(GRAMMAR_STRUCTURES[Math.floor(Math.random() * GRAMMAR_STRUCTURES.length)]);
    setRouletteInput('');
  };

  const weakIssues = diagnostics?.gra?.issues || [];
  const sections = [
    { id: 'upgrader', label: '⚡ Upgrader' },
    { id: 'errors',   label: '⚠️ Error Replay' },
    { id: 'roulette', label: '🎲 Roulette' },
  ];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2500,
      background: 'rgba(5,8,20,0.88)',
      backdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '660px', maxHeight: '90vh',
        borderRadius: '1.75rem',
        border: '1.5px solid rgba(52,211,153,0.28)',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 0 60px rgba(52,211,153,0.1), 0 30px 80px rgba(0,0,0,0.65)'
      }}>

        {/* Header */}
        <div style={{ padding: '1.4rem 1.7rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '0.8rem',
              background: 'rgba(52,211,153,0.11)', border: '1px solid rgba(52,211,153,0.28)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <BookOpen size={19} color="var(--accent-emerald)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: "'Outfit',sans-serif", margin: 0, color: '#fff' }}>
                Grammar Coach
              </h2>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0 }}>
                AI-powered Grammatical Range & Accuracy trainer
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.3rem' }}>
            <X size={19} />
          </button>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', padding: '0.9rem 1.7rem 0', gap: '0.45rem', flexShrink: 0 }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
              padding: '0.5rem 0.9rem', borderRadius: '0.7rem', fontSize: '0.76rem', fontWeight: 700,
              background: activeSection === s.id ? 'rgba(52,211,153,0.13)' : 'rgba(255,255,255,0.04)',
              border: activeSection === s.id ? '1px solid rgba(52,211,153,0.38)' : '1px solid rgba(255,255,255,0.08)',
              color: activeSection === s.id ? 'var(--accent-emerald)' : 'var(--text-muted)',
              cursor: 'pointer', transition: 'all 0.2s ease'
            }}>{s.label}</button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.15rem 1.7rem 1.7rem' }}>

          {/* UPGRADER */}
          {activeSection === 'upgrader' && (
            <div style={{ animation: 'fadeIn 0.25s ease' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                Type a basic answer — AI rewrites it using Band 8.5 grammar structures.
              </p>
              <textarea
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder="e.g. I think technology is very important in our lives."
                className="glass-input"
                rows={3}
                style={{ width: '100%', padding: '0.82rem 1rem', borderRadius: '0.85rem', marginBottom: '0.9rem', resize: 'vertical', fontSize: '0.86rem', lineHeight: 1.6, boxSizing: 'border-box' }}
              />
              <button
                onClick={handleUpgrade}
                disabled={!inputText.trim() || isUpgrading}
                className="glass-button glass-button-primary"
                style={{ marginBottom: '1.4rem', padding: '0.82rem 1.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: (!inputText.trim() || isUpgrading) ? 0.6 : 1 }}>
                {isUpgrading
                  ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Upgrading...</>
                  : <><Sparkles size={14} /> Upgrade My Answer</>}
              </button>

              {upgraded && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {[
                    { label: '🔁 Conditional',    text: upgraded.conditional },
                    { label: '📢 Passive Voice',   text: upgraded.passive },
                    { label: '🔗 Relative Clause', text: upgraded.relative },
                    { label: '📎 Nominalization',  text: upgraded.nominal },
                  ].map(item => (
                    <div key={item.label} style={{
                      background: 'rgba(52,211,153,0.05)',
                      border: '1px solid rgba(52,211,153,0.16)',
                      borderRadius: '0.95rem', padding: '0.95rem 1.1rem'
                    }}>
                      <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '0.35rem' }}>
                        {item.label}
                      </div>
                      <p style={{ fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                        "{item.text}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ERROR REPLAY */}
          {activeSection === 'errors' && (
            <div style={{ animation: 'fadeIn 0.25s ease' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.15rem' }}>
                Grammar issues the AI caught in your recent sessions:
              </p>
              {weakIssues.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.7rem' }}>✅</div>
                  No grammar issues detected yet. Complete a mock exam or AI Partner session to see your analysis here.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  {weakIssues.map((issue, i) => (
                    <div key={i} style={{
                      background: 'rgba(251,191,36,0.05)',
                      border: '1px solid rgba(251,191,36,0.18)',
                      borderRadius: '0.85rem', padding: '0.85rem 1.05rem'
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.22rem' }}>
                        ⚠️ Issue {i + 1}
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', margin: 0, lineHeight: 1.5 }}>{issue}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ROULETTE */}
          {activeSection === 'roulette' && (
            <div style={{ animation: 'fadeIn 0.25s ease' }}>
              <div style={{
                background: 'rgba(139,92,246,0.06)',
                border: '1px solid rgba(139,92,246,0.18)',
                borderRadius: '1rem', padding: '1.2rem', marginBottom: '1.1rem'
              }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent-purple)', marginBottom: '0.5rem' }}>📋 TOPIC</div>
                <p style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff', margin: '0 0 0.9rem', lineHeight: 1.5 }}>{rouletteTopic}</p>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '0.35rem' }}>🎯 USE THIS STRUCTURE</div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)', margin: 0 }}>
                  <strong style={{ color: '#fff' }}>{selectedStructure.label}:</strong> {selectedStructure.pattern}
                </p>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.38rem 0 0', fontStyle: 'italic' }}>
                  e.g. "{selectedStructure.example}"
                </p>
              </div>

              <button onClick={spinRoulette} className="glass-button"
                style={{ marginBottom: '1.1rem', padding: '0.72rem 1.2rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <Shuffle size={14} /> Spin New Topic & Structure
              </button>

              <textarea
                value={rouletteInput}
                onChange={e => setRouletteInput(e.target.value)}
                placeholder="Speak your answer aloud, then write it here to review..."
                className="glass-input"
                rows={4}
                style={{ width: '100%', padding: '0.82rem 1rem', borderRadius: '0.85rem', resize: 'vertical', fontSize: '0.86rem', lineHeight: 1.6, boxSizing: 'border-box' }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
