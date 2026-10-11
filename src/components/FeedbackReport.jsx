/**
 * FeedbackReport.jsx
 * Evidence-first IELTS Speaking feedback display.
 * Used by both SpeakingStudio (per-answer) and MockExamView (full mock).
 *
 * Displays:
 *  1. Assessment status banner
 *  2. Provisional band (PR unavailable notice)
 *  3. Four criterion cards (PR shows as unavailable)
 *  4. Delivery statistics
 *  5. Grammar corrections (quoted from transcript)
 *  6. Priority improvement actions
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Check,
  Info,
  TrendingUp,
  Mic,
  Target,
  Headphones,
} from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

// ─── Criterion color map ──────────────────────────────────────────────────────
const CRIT_META = {
  fc:  { label: 'Fluency & Coherence',          color: 'var(--accent-cyan)',    abbr: 'FC'  },
  lr:  { label: 'Lexical Resource',             color: 'var(--accent-purple)',  abbr: 'LR'  },
  gra: { label: 'Grammatical Range & Accuracy', color: 'var(--accent-emerald)', abbr: 'GRA' },
  pr:  { label: 'Pronunciation',                color: 'var(--accent-amber)',   abbr: 'PR'  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function bandColor(band) {
  if (!band || isNaN(band)) return 'var(--text-muted)';
  const n = parseFloat(band);
  if (n >= 7.5) return 'var(--accent-emerald)';
  if (n >= 6.0) return 'var(--accent-cyan)';
  if (n >= 5.0) return 'var(--accent-amber)';
  return 'var(--accent-rose)';
}

function BandPill({ band, size = 'md' }) {
  const fontSize = size === 'lg' ? '2rem' : size === 'md' ? '1.4rem' : '1rem';
  return (
    <span style={{
      fontSize, fontWeight: 900, color: bandColor(band), fontFamily: "'Outfit', sans-serif",
      lineHeight: 1,
    }}>
      {band ?? '—'}
    </span>
  );
}

// ─── Status Banner ────────────────────────────────────────────────────────────
function StatusBanner({ status, limitations, onRetry, rejectionReason, isEnglish, languageDetected }) {
  if (!status || status === 'assessable') return null;

  const isCannotAssess = status === 'cannot_assess';
  const bg    = isCannotAssess ? 'rgba(239,68,68,0.08)' : 'rgba(251,191,36,0.08)';
  const border = isCannotAssess ? 'rgba(239,68,68,0.4)' : 'rgba(251,191,36,0.35)';
  const Icon  = isCannotAssess ? XCircle : AlertTriangle;
  const color = isCannotAssess ? '#f87171' : '#fbbf24';

  let title = 'Limited Evidence — Short Response';
  let body = 'Your response was too brief to assess all criteria confidently. Results below are provisional estimates with low confidence. Speak for the full expected duration for a more reliable assessment.';

  if (isCannotAssess) {
    if (isEnglish === false) {
      title = languageDetected && languageDetected !== 'unclear' && languageDetected !== 'Non-English / Unclear'
        ? `Cannot Assess — Non-English Speech Detected (${languageDetected})`
        : 'Cannot Assess — Non-English Speech Detected';
      body = rejectionReason || 'Your response was detected in a language other than English. The IELTS Speaking test is an English proficiency examination and requires spoken English. Please record your answer in English.';
    } else if (rejectionReason) {
      title = 'Cannot Assess — Recording Quality Issue';
      body = rejectionReason;
    } else {
      title = 'Cannot Assess — Insufficient Speech Captured';
      body = 'No usable English speech transcript was captured. Ensure your microphone is enabled, speak clearly in English for at least 15 seconds, and try again.';
    }
  }

  return (
    <div style={{ background: bg, border: `1.5px solid ${border}`, borderRadius: '0.85rem', padding: '1.15rem 1.25rem', marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Icon size={20} color={color} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 800, color, marginBottom: '0.35rem' }}>{title}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-sub)', lineHeight: 1.55 }}>{body}</div>
          {limitations?.length > 0 && (
            <ul style={{ marginTop: '0.5rem', paddingLeft: '1rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {limitations.map((l, i) => <li key={i}>{l}</li>)}
            </ul>
          )}
          {onRetry && isCannotAssess && (
            <button
              onClick={onRetry}
              className="glass-button glass-button-primary"
              style={{
                marginTop: '0.85rem',
                padding: '0.55rem 1.15rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #f43f5e, #fb7185)'
              }}
            >
              ← Try Again in English
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Disclaimer Banner ────────────────────────────────────────────────────────
function DisclaimerBanner({ hasPR }) {
  return (
    <div style={{
      display: 'flex', gap: '0.5rem', alignItems: 'flex-start',
      background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.2)',
      borderRadius: '0.65rem', padding: '0.6rem 0.85rem', marginBottom: '1.25rem',
      fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.5,
    }}>
      <Info size={14} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
      <span>
        <strong style={{ color: 'var(--accent-cyan)' }}>AI practice estimate only.</strong>{' '}
        {hasPR ? (
          <>Results are based on audio acoustic analysis & speech transcript. Pronunciation is assessed via Gemini AI audio model. This is an AI practice estimate, not an official IELTS score. Treat as a practice guide.</>
        ) : (
          <>Results are based on transcript text analysis. Pronunciation is not assessed (requires audio analysis). This is not an official IELTS score. Treat as a practice guide.</>
        )}
      </span>
    </div>
  );
}

// ─── Topic Relevance Banner ───────────────────────────────────────────────────
function TopicRelevanceBanner({ topicRelevance }) {
  const status = topicRelevance?.status;
  const relevanceScore = topicRelevance?.relevanceScore;
  const isOffTopic = status === 'off_topic' || status === 'memorised_script' || (relevanceScore != null && relevanceScore < 50);
  const isPartiallyOffTopic = !isOffTopic && (status === 'partially_on_topic' || (relevanceScore != null && relevanceScore < 80));
  const [expanded, setExpanded] = useState(isOffTopic || isPartiallyOffTopic);

  if (!topicRelevance) return null;

  const { questionAsked, candidateMainTopic, examinerVerdict, penaltyApplied } = topicRelevance;

  if (!isOffTopic && !isPartiallyOffTopic) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.25)',
        borderRadius: '0.65rem', padding: '0.6rem 0.85rem', marginBottom: '1.25rem',
        fontSize: '0.74rem', color: 'var(--text-sub)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <CheckCircle2 size={15} color="var(--accent-emerald)" />
          <span>
            <strong style={{ color: 'var(--accent-emerald)' }}>Topic Relevance: 100% On-Topic.</strong> Directly addressed the prompt question with coherent topic development.
          </span>
        </div>
      </div>
    );
  }

  const bg = isOffTopic ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.08)';
  const border = isOffTopic ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.35)';
  const borderLeft = isOffTopic ? '4px solid #ef4444' : '4px solid #f59e0b';
  const color = isOffTopic ? '#f87171' : '#fbbf24';
  const title = status === 'memorised_script'
    ? 'Unconnected or Prepared Content Observation'
    : isOffTopic
      ? 'Off-Topic Response Detected'
      : 'Partially Tangential Response';

  return (
    <div style={{
      background: bg,
      border: `1.5px solid ${border}`,
      borderLeft,
      borderRadius: '0.85rem',
      padding: '1rem 1.15rem',
      marginBottom: '1.25rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <Target size={18} color={color} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color, display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span>{title}</span>
              <span style={{
                fontSize: '0.66rem',
                fontWeight: 800,
                background: isOffTopic ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                color,
                padding: '0.1rem 0.45rem',
                borderRadius: '99px',
                letterSpacing: '0.02em',
              }}>
                Relevance: {relevanceScore ?? (isOffTopic ? 30 : 65)}%
              </span>
            </div>
            {penaltyApplied && (
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff', marginTop: '0.25rem' }}>
                💡 {penaltyApplied}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => setExpanded(p => !p)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem' }}
          title={expanded ? 'Collapse details' : 'Expand details'}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <div style={{ marginTop: '0.65rem', fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
        {examinerVerdict}
      </div>

      {expanded && (
        <div style={{ marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.65rem', fontSize: '0.74rem' }}>
          {questionAsked && (
            <div style={{ marginBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Question Asked: </span>
              <span style={{ color: '#fff', fontStyle: 'italic' }}>"{questionAsked}"</span>
            </div>
          )}
          {candidateMainTopic && (
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>What You Discussed: </span>
              <span style={{ color }}>"{candidateMainTopic}"</span>
            </div>
          )}
          <div style={{
            background: 'rgba(0,0,0,0.25)',
            borderRadius: '0.5rem',
            padding: '0.6rem 0.75rem',
            color: 'var(--text-muted)',
            lineHeight: 1.45,
            borderLeft: `2px solid ${color}`,
          }}>
            <strong style={{ color: '#fff' }}>Topic Relevance Guidance: </strong>
            In IELTS Speaking, addressing the prompt question helps demonstrate relevant topical vocabulary (Lexical Resource) and maintain coherent discussion (Fluency & Coherence). Wandering off-topic limits the evidence available to assess your spontaneous conversational ability.
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Verbatim Audio Transcript Card ──────────────────────────────────────────
function VerbatimTranscriptCard({ transcript, observations }) {
  const [expanded, setExpanded] = useState(false);
  if (!transcript || transcript.trim().length === 0) return null;

  return (
    <div style={{
      background: 'rgba(0,0,0,0.2)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '0.75rem',
      marginBottom: '1.25rem',
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setExpanded(p => !p)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '0.7rem 0.95rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Headphones size={15} color="var(--accent-cyan)" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
            What the AI Examiner Heard (Verbatim Audio Transcript)
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            · {transcript.split(/\s+/).filter(Boolean).length} words
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
          <span>{expanded ? 'Hide' : 'View'}</span>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </button>

      {expanded && (
        <div style={{ padding: '0 0.95rem 0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <p style={{
            fontSize: '0.8rem',
            color: 'var(--text-sub)',
            lineHeight: 1.6,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            background: 'rgba(0,0,0,0.3)',
            padding: '0.75rem 0.85rem',
            borderRadius: '0.5rem',
            margin: '0.6rem 0 0.4rem',
            borderLeft: '2px solid var(--accent-cyan)',
          }}>
            "{transcript}"
          </p>

          {observations && observations.length > 0 && (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>Audio observations: </span>
              {observations.join(' · ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Provisional Band Card ────────────────────────────────────────────────────
function ProvisionalBandCard({ provisionalBand, provisionalNote, stats, assessmentStatus, section, hasPR, topicRelevance }) {
  const hasProvisional = provisionalBand != null;
  const isCapped = topicRelevance?.penaltyApplied != null;
  return (
    <div style={{
      background: 'rgba(0,0,0,0.25)',
      border: `1.5px solid ${hasProvisional ? (isCapped ? 'var(--accent-rose)' : 'var(--accent-cyan)') : 'rgba(255,255,255,0.1)'}`,
      borderRadius: '1rem', padding: '1.25rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem',
    }}>
      <div>
        <div style={{ fontSize: '0.68rem', color: hasPR ? 'var(--accent-emerald)' : 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
          {hasPR ? 'Estimated Band Score (All 4 Criteria)' : 'Practice Estimate (FC + LR + GRA)'}
        </div>
        {hasProvisional ? (
          <>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.2rem' }}>
              <BandPill band={provisionalBand} size="lg" />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                {isCapped ? (
                  <span style={{ color: 'var(--accent-rose)', fontWeight: 700 }}>
                    (Capped · {topicRelevance.status === 'off_topic' ? 'Off-Topic' : 'Tangential'})
                  </span>
                ) : assessmentStatus === 'limited_evidence' ? (
                  '(short answer · low confidence)'
                ) : hasPR ? (
                  '(Full 4-criteria audio assessment)'
                ) : (
                  '(FC+LR+GRA · text analysis)'
                )}
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', fontStyle: 'italic' }}>
              {hasPR ? 'Audio-assessed via Gemini AI · Not an official IELTS score' : 'PR evaluated via Audio AI · Not an official IELTS score'}
            </div>
          </>
        ) : (
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            Insufficient data
          </div>
        )}
      </div>

      {stats && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Duration', value: `${stats.durationSeconds}s` },
            { label: 'Words', value: stats.wordCount || '—' },
            { label: 'Rate', value: stats.speechRate ? `${stats.speechRate} WPM` : '—' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Criterion Card ───────────────────────────────────────────────────────────
function CriterionCard({ keyName, data, isUnavailable, unavailableReason }) {
  const [expanded, setExpanded] = useState(true);
  const { language } = useTranslation();
  const meta = CRIT_META[keyName];
  const uzLabels = {
    fc: 'Ravonlik va izchillik (FC)',
    lr: 'Lug‘at boyligi (LR)',
    gra: 'Grammatik doira va aniqlik (GRA)',
    pr: 'Talaffuz (PR)',
  };
  const label = language === 'uz' ? (uzLabels[keyName] || meta.label) : meta.label;
  const band = data?.score ?? data?.band ?? null;
  const hasBand = band != null && band !== '—';

  if (isUnavailable) {
    return (
      <div style={{
        background: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.06)',
        borderLeft: `3px solid ${meta.color}55`, borderRadius: '0.75rem', padding: '0.85rem 1rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: `${meta.color}99`, textTransform: 'uppercase' }}>
            {meta.abbr} · {label}
          </span>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.5rem', borderRadius: '99px' }}>
            {language === 'uz' ? 'Baholanmadi' : 'Not Assessed'}
          </span>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45, fontStyle: 'italic' }}>
          {unavailableReason}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const positives = data.positives || data.evidence?.strengths || [];
  const negatives = data.negatives || data.evidence?.limitations || [];
  const summary   = data.summary || data.rubricSummary || '';
  const prevents  = data.whatPreventsHigher;
  const limited   = data.limitedEvidenceNote;

  return (
    <div style={{
      background: 'rgba(0,0,0,0.2)', border: `1px solid ${meta.color}33`,
      borderLeft: `3px solid ${meta.color}`, borderRadius: '0.75rem', overflow: 'hidden',
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(p => !p)}
        style={{
          width: '100%', background: 'none', border: 'none', cursor: 'pointer',
          padding: '0.75rem 1rem', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: meta.color, textTransform: 'uppercase' }}>
            {meta.abbr}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-sub)', fontWeight: 600 }}>{label}</span>
          {limited && (
            <span style={{ fontSize: '0.62rem', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '0.1rem 0.4rem', borderRadius: '99px', fontWeight: 700 }}>
              {language === 'uz' ? 'PAST ISHONCH' : 'LOW CONFIDENCE'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BandPill band={hasBand ? band : '—'} size="sm" />
          {expanded ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
        </div>
      </button>

      {/* Summary always visible */}
      {summary && (
        <div style={{ padding: '0 1rem 0.65rem', fontSize: '0.775rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
          {summary}
        </div>
      )}

      {/* Expanded details */}
      {expanded && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '0.75rem 1rem' }}>
          {keyName === 'pr' && (data.intelligibility || data.stressAndRhythm || data.intonation) && (
            <div style={{ marginBottom: '0.75rem', background: 'rgba(56, 189, 248, 0.05)', padding: '0.55rem 0.75rem', borderRadius: '0.5rem', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                🎙️ Acoustic Audio Diagnostics
              </div>
              {data.intelligibility && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.25rem' }}>
                  <strong style={{ color: '#fff' }}>Intelligibility: </strong>{data.intelligibility}
                </div>
              )}
              {data.stressAndRhythm && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.25rem' }}>
                  <strong style={{ color: '#fff' }}>Stress & Rhythm: </strong>{data.stressAndRhythm}
                </div>
              )}
              {data.intonation && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>
                  <strong style={{ color: '#fff' }}>Intonation: </strong>{data.intonation}
                </div>
              )}
            </div>
          )}
          {positives.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                {language === 'uz' ? "✓ Ko‘rsatilgan kuchli tomonlar" : "✓ Demonstrated Strengths"}
              </div>
              {positives.map((p, i) => (
                <div key={i} style={{ fontSize: '0.76rem', color: 'var(--text-sub)', padding: '0.3rem 0.5rem', background: 'rgba(52,211,153,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.4 }}>
                  {p}
                </div>
              ))}
            </div>
          )}
          {negatives.length > 0 && (
            <div style={{ marginBottom: prevents ? '0.5rem' : 0 }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                {language === 'uz' ? "⚠ Kuzatilgan kamchiliklar" : "⚠ Limitations Observed"}
              </div>
              {negatives.filter(n => !n.startsWith('Note:')).map((n, i) => (
                <div key={i} style={{ fontSize: '0.76rem', color: 'var(--text-sub)', padding: '0.3rem 0.5rem', background: 'rgba(251,191,36,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.4 }}>
                  {n}
                </div>
              ))}
            </div>
          )}
          {prevents && (
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem', lineHeight: 1.45 }}>
              <strong style={{ color: 'var(--accent-purple)' }}>{language === 'uz' ? "Ballni oshirish uchun: " : "To move higher: "}</strong>{prevents}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Delivery Statistics Panel ────────────────────────────────────────────────
function DeliveryStats({ stats }) {
  const { language } = useTranslation();
  if (!stats) return null;
  const { wordCount, durationSeconds, speechRate, fillerCount, fillerRate, fillerExamples, discourseMarkersFound, categoriesFound, sentenceCount, avgSentenceLength } = stats;

  const items = [
    { label: language === 'uz' ? 'So‘zlar' : 'Words', value: wordCount ?? '—', note: null },
    { label: language === 'uz' ? 'Davomiyligi' : 'Duration', value: durationSeconds ? `${durationSeconds}s` : '—', note: null },
    { label: language === 'uz' ? 'Tezlik' : 'Rate', value: speechRate ? `${speechRate} WPM` : '—', note: language === 'uz' ? 'taxminiy' : 'approximate' },
    { label: language === 'uz' ? 'Fillers' : 'Fillers', value: fillerCount ?? '—', note: fillerRate != null ? `${(fillerRate * 100).toFixed(1)}% of words` : null, flagged: fillerCount > 3 },
    { label: language === 'uz' ? 'Bog‘lovchilar' : 'Connectors', value: discourseMarkersFound?.length ?? '—', note: categoriesFound ? `${categoriesFound} categories` : null },
    { label: language === 'uz' ? 'Gaplar' : 'Sentences', value: sentenceCount ?? '—', note: avgSentenceLength ? `avg ${avgSentenceLength} words` : null },
  ];

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <Activity size={13} /> {language === 'uz' ? "Yetkazib berish statistikasi" : "Delivery Statistics"} <span style={{ fontWeight: 400, opacity: 0.6 }}>({language === 'uz' ? "transkriptdan olingan · taxminiy" : "from transcript · approximate"})</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
        {items.map((item, i) => (
          <div key={i} style={{
            background: 'rgba(0,0,0,0.2)', padding: '0.55rem 0.65rem', borderRadius: '0.55rem',
            border: item.flagged ? '1px solid rgba(248,113,113,0.35)' : '1px solid rgba(255,255,255,0.05)',
          }}>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.15rem' }}>{item.label}</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: item.flagged ? 'var(--accent-rose)' : '#fff' }}>{item.value}</div>
            {item.note && <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{item.note}</div>}
          </div>
        ))}
      </div>

      {/* Filler examples */}
      {fillerExamples?.length > 0 && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--accent-rose)' }}>{language === 'uz' ? "Aniqlangan fillers: " : "Fillers detected: "}</strong>
          {fillerExamples.slice(0, 5).map(f => `"${f.word}" ×${f.count}`).join('  ·  ')}
        </div>
      )}

      {/* Discourse markers found */}
      {discourseMarkersFound?.length > 0 && (
        <div style={{ marginTop: '0.35rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--accent-cyan)' }}>{language === 'uz' ? "Aniqlangan bog‘lovchilar: " : "Connectors found: "}</strong>
          {discourseMarkersFound.slice(0, 6).map(m => `"${m}"`).join('  ·  ')}
        </div>
      )}
    </div>
  );
}

// ─── Grammar Corrections ──────────────────────────────────────────────────────
function GrammarCorrections({ corrections }) {
  const { language } = useTranslation();
  if (!corrections?.length) return null;
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <BookOpen size={13} /> {language === 'uz' ? "Grammatika bo‘yicha tuzatishlar (nutqingizdan)" : "Confirmed Grammar Issues (from your words)"}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {corrections.map((c, i) => (
          <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.6rem', padding: '0.6rem 0.8rem', border: `1px solid ${c.severity === 2 ? 'rgba(248,113,113,0.25)' : 'rgba(251,191,36,0.2)'}` }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
              <code style={{ fontSize: '0.78rem', color: '#f87171', background: 'rgba(248,113,113,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem', fontFamily: 'monospace' }}>
                "{c.original}"
              </code>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>→</span>
              <code style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', background: 'rgba(52,211,153,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem', fontFamily: 'monospace' }}>
                "{c.corrected}"
              </code>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: '99px' }}>
                {c.severity === 2 ? (language === 'uz' ? 'Jiddiy' : 'Major') : (language === 'uz' ? 'Kichik' : 'Minor')}
              </span>
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{c.explanation}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Priority Actions ─────────────────────────────────────────────────────────
function PriorityActions({ actions, onSaveAction }) {
  const [saved, setSaved] = useState({});
  const { language } = useTranslation();
  if (!actions?.length) return null;

  const handleSave = (action, i) => {
    if (onSaveAction) onSaveAction(action, i);
    setSaved(p => ({ ...p, [i]: true }));
  };

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <TrendingUp size={13} /> {language === 'uz' ? "Keyingi urinish uchun 3 ta ustuvor qadam" : "3 Priority Improvement Actions"}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {actions.slice(0, 3).map((a, i) => {
          const critMeta = Object.values(CRIT_META).find(m => m.abbr === a.criterion) || { color: 'var(--accent-cyan)', label: a.criterion };
          return (
            <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.75rem', padding: '0.8rem 0.9rem', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--text-muted)' }}>{i + 1}.</span>
                  <span style={{ fontSize: '0.62rem', fontWeight: 800, color: critMeta.color, background: `${critMeta.color}18`, padding: '0.1rem 0.45rem', borderRadius: '99px' }}>
                    {a.criterion}
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>{a.title}</span>
                </div>
                <button
                  onClick={() => handleSave(a, i)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: saved[i] ? 'var(--accent-emerald)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.68rem' }}
                >
                  {saved[i] ? <Check size={12} /> : <Bookmark size={12} />}
                  <span>{saved[i] ? 'Saved' : 'Save'}</span>
                </button>
              </div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-sub)', lineHeight: 1.5, marginBottom: '0.35rem' }}>{a.action}</div>
              {a.example && (
                <div style={{ fontSize: '0.73rem', color: 'var(--accent-cyan)', fontStyle: 'italic', borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '0.5rem', lineHeight: 1.45 }}>
                  {a.example}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main FeedbackReport Component ───────────────────────────────────────────
export default function FeedbackReport({
  result,
  onRetry,
  onSaveAction,
  onOpenVocabTransformer,
  capturedTranscript,
  activePrompt,
  // Legacy fields passed by SpeakingStudio for the Roast Mode section
  evaluation,
  isRoastMode,
  setIsRoastMode,
}) {
  // Support both new result shape and legacy evaluation shape
  const data = result || evaluation;
  if (!data) return null;

  // ── Normalise to unified shape ────────────────────────────────────
  const assessmentStatus = data.assessmentStatus ||
    (data.insufficientData ? 'cannot_assess' : 'assessable');

  const provisionalBand = data.provisionalBand ??
    (data.overallBand ? parseFloat(data.overallBand) : null);

  const stats = data.deliveryStats || data.stats || {};

  // Delivery stats — normalise field names
  const normStats = {
    wordCount:     stats.wordCount ?? 0,
    durationSeconds: stats.durationSeconds ?? 0,
    speechRate:    stats.speechRate ?? stats.wpm ?? 0,
    fillerCount:   stats.fillerCount ?? 0,
    fillerRate:    stats.fillerRate ?? (stats.fillerCount && stats.wordCount ? stats.fillerCount / stats.wordCount : 0),
    fillerExamples: stats.fillerExamples ?? stats.detectedFillers ?? [],
    discourseMarkersFound: stats.discourseMarkersFound ?? [],
    categoriesFound: stats.categoriesFound ?? null,
    sentenceCount: stats.sentenceCount ?? null,
    avgSentenceLength: stats.avgSentenceLength ?? null,
  };

  // Criterion feedback — unified contract, new shape or legacy
  const cf = data.criterionFeedback;
  const ca = data.criterionAssessments;
  const cr = data.criteria;

  const hasPR = Boolean(
    data.hasAcousticPronunciation ||
    (data.criteria?.pr?.band != null && !isNaN(parseFloat(data.criteria.pr.band))) ||
    (cf?.pr?.score && cf.pr.score !== '—' && cf.pr.score !== null)
  );

  const getCrit = (key) => {
    // Check normalized criteria from assessment contract first
    const c = cr?.[key];
    if (c && (c.band != null || (key === 'pr' && hasPR))) {
      return {
        score: c.score || (c.band != null ? (typeof c.band === 'number' ? c.band.toFixed(1) : String(c.band)) : '—'),
        band: c.band,
        label: CRIT_META[key]?.label || key.toUpperCase(),
        summary: c.rubricMatch || c.summary || '',
        positives: c.strengths || [],
        negatives: c.limitations || [],
        whatPreventsHigher: c.whatPreventsHigher,
        intelligibility: c.intelligibility,
        stressAndRhythm: c.stressAndRhythm,
        intonation: c.intonation,
      };
    }
    if (cf?.[key]) return cf[key];
    if (ca?.[key]) return ca[key];
    return null;
  };

  const prCrit = getCrit('pr');

  const corrections = data.confirmedCorrections || [];
  const priorityActions = data.priorityActions || data.mistakesAndUpgrades?.map(m => ({
    criterion: m.category?.includes('Fluency') ? 'FC' : m.category?.includes('Lexical') ? 'LR' : m.category?.includes('Grammar') ? 'GRA' : 'FC',
    title: m.issue?.split(':')[0] || m.issue || '',
    action: m.fix || '',
    example: null,
  })) || [];

  const audioLimitations = data.audioQuality?.limitations || [];
  const topicRelevance = data.topicRelevance;
  const verbatimTranscript = data.candidateVerbatimTranscript || capturedTranscript;
  const audioObservations = data.audioQuality?.observations || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* 1. AI Disclaimer (only when assessable) */}
      {assessmentStatus !== 'cannot_assess' && <DisclaimerBanner hasPR={hasPR} />}

      {/* 2. Assessment status */}
      <StatusBanner
        status={assessmentStatus}
        limitations={audioLimitations}
        onRetry={onRetry}
        rejectionReason={data.rejectionReason || data.insufficientDataReason}
        isEnglish={data.isEnglish}
        languageDetected={data.languageDetected || data.audioQuality?.languageDetected}
      />

      {/* 2.5 Topic Relevance Banner */}
      {assessmentStatus !== 'cannot_assess' && topicRelevance && (
        <TopicRelevanceBanner topicRelevance={topicRelevance} />
      )}

      {/* 3. Band + top stats */}
      {assessmentStatus !== 'cannot_assess' && (
        <ProvisionalBandCard
          provisionalBand={provisionalBand}
          provisionalNote={data.provisionalNote}
          stats={normStats}
          assessmentStatus={assessmentStatus}
          section={activePrompt?.section}
          hasPR={hasPR}
          topicRelevance={topicRelevance}
        />
      )}

      {/* 3.5 Verbatim Audio Transcript Card — Always show captured speech so candidates see what was heard */}
      {Boolean(verbatimTranscript && verbatimTranscript.trim()) && (
        <VerbatimTranscriptCard
          transcript={verbatimTranscript}
          observations={audioObservations}
        />
      )}

      {/* 4. Criterion cards */}
      {assessmentStatus !== 'cannot_assess' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {['fc', 'lr', 'gra', 'pr'].map(key => {
            const isPR = key === 'pr';
            const critData = getCrit(key);
            const prAvailable = isPR && hasPR;
            return (
              <CriterionCard
                key={key}
                keyName={key}
                data={isPR ? (prAvailable ? critData : null) : critData}
                isUnavailable={isPR && !prAvailable}
                unavailableReason={data.prUnavailableReason || 'Acoustic evaluation (intonation, stress, phonemes) is analyzed when the audio recording is processed.'}
              />
            );
          })}
        </div>
      )}

      {/* 5. Delivery stats */}
      {(assessmentStatus !== 'cannot_assess' || (normStats && (normStats.wordCount > 0 || normStats.durationSeconds > 0))) && (
        <DeliveryStats stats={normStats} />
      )}

      {/* 6. Grammar corrections */}
      {assessmentStatus !== 'cannot_assess' && corrections.length > 0 && <GrammarCorrections corrections={corrections} />}

      {/* 7. Strengths (legacy goodPoints) */}
      {data.goodPoints?.length > 0 && assessmentStatus !== 'cannot_assess' && (
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <CheckCircle2 size={13} color="var(--accent-emerald)" /> Strengths Demonstrated
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {data.goodPoints.slice(0, 5).map((pt, i) => (
              <div key={i} style={{ fontSize: '0.775rem', color: 'var(--text-sub)', background: 'rgba(52,211,153,0.07)', padding: '0.45rem 0.7rem', borderRadius: '0.5rem', borderLeft: '2px solid var(--accent-emerald)', lineHeight: 1.4 }}>
                {pt}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Priority actions */}
      <PriorityActions
        actions={priorityActions}
        onSaveAction={onSaveAction}
      />

      {/* 9. Vocab Transformer button */}
      {onOpenVocabTransformer && assessmentStatus !== 'cannot_assess' && (
        <button
          onClick={() => onOpenVocabTransformer(capturedTranscript || '')}
          className="glass-button glass-button-primary"
          style={{ width: '100%', padding: '0.7rem', fontSize: '0.82rem', justifyContent: 'center' }}
        >
          <Sparkles size={15} />
          <span>✨ Rewrite My Answer at Band 8.5 Level</span>
        </button>
      )}

    </div>
  );
}
