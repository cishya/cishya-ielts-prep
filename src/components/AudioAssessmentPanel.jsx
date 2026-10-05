/**
 * AudioAssessmentPanel.jsx
 * Displays rich, evidence-based assessment results from the full audio pipeline.
 *
 * Handles all integration states:
 *  - needs_configuration  → shows setup instructions
 *  - backend_offline      → shows how to start the backend
 *  - partial              → Gemini ok, timestamps/VAD unavailable
 *  - full                 → all services available
 *  - assessment_failed    → Gemini call failed
 *
 * All feedback is clearly labeled as AI practice estimates.
 * PR criterion is shown with real audio observations when available.
 * Timestamps and pauses are shown only when actually available.
 */

import React, { useState } from 'react';
import {
  Info,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mic,
  BarChart2,
  Clock,
  Activity,
  BookOpen,
  TrendingUp,
  Volume2,
  Pause,
  Zap,
  Settings,
  Loader,
  Check,
} from 'lucide-react';

// ─── Integration state displays ───────────────────────────────────────────────

function SetupPanel({ setupInstructions, integrationState }) {
  const [expanded, setExpanded] = useState(false);

  const isOffline  = integrationState === 'backend_offline';
  const needsSetup = integrationState === 'needs_configuration';

  return (
    <div style={{ background: isOffline ? 'rgba(251,191,36,0.06)' : 'rgba(56,189,248,0.06)', border: `1.5px solid ${isOffline ? 'rgba(251,191,36,0.3)' : 'rgba(56,189,248,0.3)'}`, borderRadius: '0.85rem', padding: '1.1rem', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        {isOffline ? <AlertTriangle size={17} color="#fbbf24" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                   : <Settings size={17} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: isOffline ? '#fbbf24' : 'var(--accent-cyan)', marginBottom: '0.2rem' }}>
            {isOffline ? 'Assessment Backend Offline' : 'Gemini API Configuration Required'}
          </div>
          <div style={{ fontSize: '0.77rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '0.45rem' }}>
            {isOffline
              ? 'The backend server is not running. Start it to enable AI audio assessment, word timestamps, and pause detection.'
              : 'A Gemini API key is required for audio assessment. Set it up in 2 minutes — the key is free for development use.'}
          </div>

          <button onClick={() => setExpanded(p => !p)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.74rem', color: 'var(--accent-cyan)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem', padding: 0 }}>
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {expanded ? 'Hide' : 'Show'} setup instructions
          </button>

          {expanded && setupInstructions?.length > 0 && (
            <div style={{ marginTop: '0.65rem', background: 'rgba(0,0,0,0.3)', borderRadius: '0.55rem', padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
              {setupInstructions.map((line, i) => (
                <div key={i} style={{ color: line.startsWith('  ') ? 'var(--accent-cyan)' : line === '' ? undefined : 'var(--text-sub)' }}>
                  {line || '\u00a0'}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fallback: text-only analysis is still available */}
      <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid rgba(255,255,255,0.07)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        <strong style={{ color: 'var(--text-sub)' }}>Text analysis is still available below.</strong>{' '}
        Set up the backend to unlock audio-based PR assessment, word timestamps, and pause detection.
      </div>
    </div>
  );
}

// ─── Capability status strip ──────────────────────────────────────────────────

function CapabilityStrip({ pipelineStatus, capabilities }) {
  const items = [
    { label: 'Gemini AI', ok: pipelineStatus?.gemini?.status === 'ok', key: 'gemini' },
    { label: 'Pronunciation', ok: capabilities?.pronunciationAssessment, key: 'pr' },
    { label: 'Word timestamps', ok: capabilities?.wordTimestamps, key: 'ts' },
    { label: 'Pause detection', ok: capabilities?.pauseDetection, key: 'vad' },
  ];

  return (
    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
      {items.map(item => (
        <span key={item.key} style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
          fontSize: '0.65rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '99px',
          background: item.ok ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.05)',
          color: item.ok ? 'var(--accent-emerald)' : 'var(--text-muted)',
          border: `1px solid ${item.ok ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.08)'}`,
        }}>
          {item.ok ? <Check size={9} /> : <XCircle size={9} />}
          {item.label}
        </span>
      ))}
    </div>
  );
}

// ─── Overall band display ─────────────────────────────────────────────────────

function OverallBand({ geminiAssessment }) {
  if (!geminiAssessment) return null;
  const band = geminiAssessment.provisionalBand;
  const note = geminiAssessment.provisionalNote;

  return (
    <div style={{ background: 'rgba(0,0,0,0.25)', border: `1.5px solid ${band ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '1rem', padding: '1.25rem', marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.62rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '0.2rem' }}>
        Provisional Practice Estimate (All 4 Criteria)
      </div>
      {band != null ? (
        <>
          <div style={{ fontSize: '2.75rem', fontWeight: 900, color: band >= 7 ? 'var(--accent-emerald)' : band >= 5.5 ? 'var(--accent-cyan)' : 'var(--accent-amber)', lineHeight: 1.05, fontFamily: "'Outfit', sans-serif" }}>
            {band}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem', lineHeight: 1.4 }}>
            {note}
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-amber)', marginTop: '0.25rem' }}>Insufficient evidence</div>
          {note && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem', lineHeight: 1.4 }}>{note}</div>}
        </>
      )}
      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.4rem', fontStyle: 'italic' }}>
        AI practice estimate · Unvalidated · Not an official IELTS score
      </div>
    </div>
  );
}

// ─── Criterion card (from Gemini) ─────────────────────────────────────────────

const CRIT_META = {
  fc:  { label: 'Fluency & Coherence',          color: 'var(--accent-cyan)',    icon: Activity },
  lr:  { label: 'Lexical Resource',             color: 'var(--accent-purple)',  icon: BookOpen },
  gra: { label: 'Grammatical Range & Accuracy', color: 'var(--accent-emerald)', icon: TrendingUp },
  pr:  { label: 'Pronunciation',                color: 'var(--accent-amber)',   icon: Volume2 },
};

function CriterionCard({ keyName, data, pronunciationObs }) {
  const [expanded, setExpanded] = useState(false);
  const meta = CRIT_META[keyName];
  const MetaIcon = meta.icon;
  if (!data) return null;

  const band = data.band;
  const hasBand = band != null;
  const isPronunciation = keyName === 'pr';

  return (
    <div style={{ background: 'rgba(0,0,0,0.2)', border: `1px solid ${meta.color}33`, borderLeft: `3px solid ${meta.color}`, borderRadius: '0.75rem', overflow: 'hidden', marginBottom: '0.5rem' }}>
      <button onClick={() => setExpanded(p => !p)} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '0.8rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <MetaIcon size={14} color={meta.color} />
          <span style={{ fontSize: '0.75rem', color: meta.color, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.68rem' }}>{keyName.toUpperCase()}</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-sub)', fontWeight: 600 }}>{meta.label}</span>
          {data.confidence === 'low' && (
            <span style={{ fontSize: '0.6rem', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '0.08rem 0.35rem', borderRadius: '99px', fontWeight: 700 }}>LOW CONF.</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.3rem', fontWeight: 900, color: hasBand ? (band >= 7 ? 'var(--accent-emerald)' : band >= 5.5 ? meta.color : 'var(--accent-amber)') : 'var(--text-muted)' }}>
            {hasBand ? band : '—'}
          </span>
          {expanded ? <ChevronUp size={13} color="var(--text-muted)" /> : <ChevronDown size={13} color="var(--text-muted)" />}
        </div>
      </button>

      {/* Rubric match — always visible */}
      {data.rubricMatch && (
        <div style={{ padding: '0 1rem 0.65rem', fontSize: '0.76rem', color: 'var(--text-sub)', lineHeight: 1.45 }}>
          {data.rubricMatch}
        </div>
      )}

      {expanded && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '0.75rem 1rem' }}>
          {/* Strengths */}
          {(data.strengths?.length > 0 || data.strengthsAndLimitations?.length > 0) && (
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>✓ Strengths</div>
              {(data.strengths || data.strengthsAndLimitations || []).filter((_, i) => i < 3).map((s, i) => (
                <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-sub)', padding: '0.3rem 0.5rem', background: 'rgba(52,211,153,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.4 }}>{s}</div>
              ))}
            </div>
          )}

          {/* Limitations */}
          {data.limitations?.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>⚠ Limitations</div>
              {data.limitations.map((l, i) => (
                <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-sub)', padding: '0.3rem 0.5rem', background: 'rgba(251,191,36,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.4 }}>{l}</div>
              ))}
            </div>
          )}

          {/* PR-specific: intelligibility, stress, intonation */}
          {isPronunciation && (
            <div style={{ marginBottom: '0.5rem' }}>
              {data.intelligibility && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                  <strong style={{ color: meta.color }}>Intelligibility: </strong>{data.intelligibility}
                </div>
              )}
              {data.stressAndRhythm && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                  <strong style={{ color: meta.color }}>Stress & Rhythm: </strong>{data.stressAndRhythm}
                </div>
              )}
              {data.intonation && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                  <strong style={{ color: meta.color }}>Intonation: </strong>{data.intonation}
                </div>
              )}
              {data.caveat && (
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.4rem', lineHeight: 1.4, marginTop: '0.35rem' }}>
                  {data.caveat}
                </div>
              )}
            </div>
          )}

          {/* Pronunciation observations from audio (VAD/timestamp informed) */}
          {isPronunciation && pronunciationObs?.length > 0 && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: meta.color, textTransform: 'uppercase', marginBottom: '0.3rem' }}>Audio Observations</div>
              {pronunciationObs.slice(0, 4).map((obs, i) => (
                <div key={i} style={{ fontSize: '0.73rem', color: 'var(--text-sub)', padding: '0.3rem 0.5rem', background: `${meta.color}0D`, borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.4 }}>
                  <span style={{ fontWeight: 700, color: meta.color, textTransform: 'uppercase', fontSize: '0.6rem' }}>{obs.type?.replace(/_/g, ' ')} </span>
                  {obs.observation}
                  {obs.affectsIntelligibility && <span style={{ color: '#f87171', marginLeft: '0.3rem', fontSize: '0.62rem' }}>· affects intelligibility</span>}
                </div>
              ))}
            </div>
          )}

          {/* What prevents higher */}
          {data.whatPreventsHigher && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.5rem', marginTop: '0.25rem', fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              <strong style={{ color: 'var(--accent-purple)' }}>To move higher: </strong>{data.whatPreventsHigher}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Grammar corrections (from Gemini) ───────────────────────────────────────

function ConfirmedCorrections({ corrections }) {
  if (!corrections?.length) return null;
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.67rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <BookOpen size={12} /> Confirmed Corrections (heard in audio)
      </div>
      {corrections.map((c, i) => (
        <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.6rem', padding: '0.6rem 0.8rem', border: `1px solid ${c.severity === 'major' ? 'rgba(248,113,113,0.25)' : 'rgba(251,191,36,0.2)'}`, marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
            <code style={{ fontSize: '0.77rem', color: '#f87171', background: 'rgba(248,113,113,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem' }}>"{c.original}"</code>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>→</span>
            <code style={{ fontSize: '0.77rem', color: 'var(--accent-emerald)', background: 'rgba(52,211,153,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem' }}>"{c.corrected}"</code>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: '99px' }}>{c.type} · {c.severity}</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{c.explanation}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Pause display ────────────────────────────────────────────────────────────

function PausePanel({ pauseData }) {
  if (!pauseData) return null;
  const { pause_intervals, total_pause_duration, longest_pause, pause_count, total_speech_duration, thresholds } = pauseData;
  const longPauses = (pause_intervals || []).filter(p => p.type === 'long');

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.67rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <Pause size={12} /> Pause Detection — Silero VAD <span style={{ fontWeight: 400, opacity: 0.6 }}>(from audio · approximate)</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem', marginBottom: '0.6rem' }}>
        {[
          { label: 'Pauses', value: pause_count ?? '—' },
          { label: 'Total pause', value: total_pause_duration != null ? `${total_pause_duration.toFixed(1)}s` : '—' },
          { label: 'Longest', value: longest_pause != null ? `${longest_pause.toFixed(1)}s` : '—' },
          { label: 'Speech', value: total_speech_duration != null ? `${total_speech_duration.toFixed(1)}s` : '—' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '0.55rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Notable long pauses */}
      {longPauses.length > 0 && (
        <div>
          <div style={{ fontSize: '0.65rem', color: 'var(--accent-amber)', fontWeight: 700, marginBottom: '0.3rem' }}>Notable pauses (&gt;1.0s):</div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {longPauses.slice(0, 6).map((p, i) => (
              <span key={i} style={{ fontSize: '0.68rem', color: 'var(--accent-amber)', background: 'rgba(251,191,36,0.08)', padding: '0.15rem 0.5rem', borderRadius: '99px', border: '1px solid rgba(251,191,36,0.2)' }}>
                {p.start.toFixed(1)}s–{p.end.toFixed(1)}s ({p.duration.toFixed(1)}s)
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '0.5rem', fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.4 }}>
        {thresholds?.note} Examiner turns and preparation time must be excluded by the user.
      </div>
    </div>
  );
}

// ─── Word timestamps panel ────────────────────────────────────────────────────

function TimestampPanel({ wordTimestamps }) {
  const [showAll, setShowAll] = useState(false);
  if (!wordTimestamps?.words?.length) return null;

  const words = wordTimestamps.words;
  const uncertainWords = words.filter(w => w.uncertain);
  const display = showAll ? words : words.slice(0, 30);

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.67rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <Clock size={12} /> Word Timestamps — faster-whisper <span style={{ fontWeight: 400, opacity: 0.6 }}>(approximate)</span>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.6rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        <span><strong style={{ color: '#fff' }}>{words.length}</strong> words</span>
        {wordTimestamps.language && <span>Language: <strong style={{ color: '#fff' }}>{wordTimestamps.language}</strong> ({(wordTimestamps.language_probability * 100).toFixed(0)}%)</span>}
        {uncertainWords.length > 0 && <span style={{ color: '#fbbf24' }}><strong>{uncertainWords.length}</strong> uncertain</span>}
      </div>

      {/* Word chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', maxHeight: showAll ? 'none' : '120px', overflow: 'hidden', position: 'relative' }}>
        {display.map((w, i) => (
          <span key={i} title={`${w.start.toFixed(2)}s – ${w.end.toFixed(2)}s (conf: ${(w.probability * 100).toFixed(0)}%)`} style={{
            fontSize: '0.72rem', padding: '0.15rem 0.4rem', borderRadius: '0.3rem',
            background: w.uncertain ? 'rgba(251,191,36,0.12)' : 'rgba(56,189,248,0.08)',
            color: w.uncertain ? '#fbbf24' : 'var(--text-sub)',
            border: `1px solid ${w.uncertain ? 'rgba(251,191,36,0.25)' : 'rgba(56,189,248,0.15)'}`,
            cursor: 'default',
          }}>
            {w.word}
            <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginLeft: '0.15rem' }}>{w.start.toFixed(1)}</span>
          </span>
        ))}
      </div>

      {words.length > 30 && (
        <button onClick={() => setShowAll(p => !p)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', color: 'var(--accent-cyan)', marginTop: '0.4rem' }}>
          {showAll ? '▲ Show less' : `▼ Show all ${words.length} words`}
        </button>
      )}

      <div style={{ marginTop: '0.4rem', fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.4 }}>
        {wordTimestamps.note} Yellow = uncertain transcription. Hover a word to see timestamps and confidence.
      </div>
    </div>
  );
}

// ─── Priority actions ─────────────────────────────────────────────────────────

function PriorityActions({ actions }) {
  if (!actions?.length) return null;
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.67rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <TrendingUp size={12} /> 3 Priority Actions (based on this recording)
      </div>
      {actions.slice(0, 3).map((a, i) => {
        const color = a.criterion === 'FC' ? 'var(--accent-cyan)' : a.criterion === 'LR' ? 'var(--accent-purple)' : a.criterion === 'GRA' ? 'var(--accent-emerald)' : 'var(--accent-amber)';
        return (
          <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.75rem', padding: '0.8rem 0.9rem', border: '1px solid rgba(255,255,255,0.07)', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--text-muted)' }}>{i + 1}.</span>
              <span style={{ fontSize: '0.6rem', fontWeight: 800, color, background: `${color}18`, padding: '0.1rem 0.4rem', borderRadius: '99px' }}>{a.criterion}</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>{a.title}</span>
            </div>
            <div style={{ fontSize: '0.775rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: a.example ? '0.35rem' : 0 }}>{a.action}</div>
            {a.example && (
              <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontStyle: 'italic', borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '0.5rem', lineHeight: 1.45 }}>
                {a.example}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Loading state ────────────────────────────────────────────────────────────

export function AudioAssessmentLoading() {
  return (
    <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(0,0,0,0.2)', borderRadius: '1rem', border: '1px solid rgba(56,189,248,0.2)' }}>
      <Loader size={28} color="var(--accent-cyan)" style={{ margin: '0 auto 0.75rem', animation: 'spin 1s linear infinite' }} />
      <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff', marginBottom: '0.3rem' }}>Analyzing audio with Gemini...</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Word timestamps · Pause detection · 4-criterion assessment</div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AudioAssessmentPanel({ result, onRetry }) {
  if (!result) return null;

  const {
    integrationState,
    pipelineStatus,
    capabilities,
    geminiAssessment,
    geminiError,
    wordTimestamps,
    pauseData,
    setupInstructions,
  } = result;

  const showSetupPanel = integrationState === 'needs_configuration' || integrationState === 'backend_offline';
  const assessment = geminiAssessment?.assessment || geminiAssessment;
  const criteria = assessment?.criteria;

  return (
    <div>
      {/* Disclaimer */}
      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start', background: 'rgba(56,189,248,0.05)', border: '1px solid rgba(56,189,248,0.18)', borderRadius: '0.6rem', padding: '0.55rem 0.8rem', marginBottom: '1rem', fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
        <Info size={13} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <span><strong style={{ color: 'var(--accent-cyan)' }}>Audio AI practice estimate.</strong> Based on Gemini audio analysis + local VAD/ASR. Not an official IELTS score. PR assessment uses direct audio evidence.</span>
      </div>

      {/* Capability strip */}
      <CapabilityStrip pipelineStatus={pipelineStatus} capabilities={capabilities} />

      {/* Setup/offline warning */}
      {showSetupPanel && (
        <SetupPanel setupInstructions={setupInstructions} integrationState={integrationState} />
      )}

      {/* Assessment failed state */}
      {integrationState === 'assessment_failed' && geminiError && (
        <div style={{ background: 'rgba(239,68,68,0.07)', border: '1.5px solid rgba(239,68,68,0.3)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171', marginBottom: '0.25rem' }}>Audio Assessment Failed</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{geminiError.message}</div>
          {onRetry && (
            <button onClick={onRetry} className="glass-button" style={{ marginTop: '0.6rem', padding: '0.4rem 0.85rem', fontSize: '0.75rem' }}>
              ← Retry
            </button>
          )}
        </div>
      )}

      {/* Full assessment from Gemini */}
      {assessment && (
        <>
          {/* Audio quality finding */}
          {assessment.audioQuality?.status !== 'assessable' && (
            <div style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.28)', borderRadius: '0.65rem', padding: '0.75rem 0.9rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.2rem' }}>
                {assessment.audioQuality.status === 'limited_evidence' ? '⚠ Limited Evidence' : '⚠ Audio Quality Issue'}
              </div>
              {assessment.audioQuality.observations?.map((o, i) => (
                <div key={i} style={{ fontSize: '0.73rem', color: 'var(--text-sub)', lineHeight: 1.4 }}>{o}</div>
              ))}
            </div>
          )}

          {/* Overall band */}
          <OverallBand geminiAssessment={assessment} />

          {/* Criterion cards */}
          {criteria && (
            <div style={{ marginBottom: '1.25rem' }}>
              {['fc', 'lr', 'gra', 'pr'].map(key => (
                <CriterionCard
                  key={key}
                  keyName={key}
                  data={criteria[key]}
                  pronunciationObs={key === 'pr' ? assessment.pronunciationObservations : null}
                />
              ))}
            </div>
          )}

          {/* Confirmed corrections */}
          <ConfirmedCorrections corrections={assessment.confirmedCorrections} />

          {/* Evidence limitations */}
          {assessment.evidenceLimitations?.length > 0 && (
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '0.6rem', padding: '0.65rem 0.85rem', marginBottom: '1.25rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              <strong style={{ color: 'var(--text-sub)' }}>Evidence limitations: </strong>
              {assessment.evidenceLimitations.join(' · ')}
            </div>
          )}

          {/* Priority actions */}
          <PriorityActions actions={assessment.priorityActions} />
        </>
      )}

      {/* Word timestamps */}
      <TimestampPanel wordTimestamps={wordTimestamps} />

      {/* Pause detection */}
      <PausePanel pauseData={pauseData} />

      {/* Note about unavailable services */}
      {!capabilities?.wordTimestamps && (
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Word timestamps unavailable — Python worker not running (see setup instructions).
        </div>
      )}
      {!capabilities?.pauseDetection && (
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
          Pause detection unavailable — Python worker not running (see setup instructions).
        </div>
      )}
    </div>
  );
}
