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
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import ExaminerVoiceSummaryCard from './ExaminerVoiceSummaryCard';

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

// ─── Feedback Report Error Boundary ──────────────────────────────────────────
class FeedbackReportErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[FeedbackReportErrorBoundary] Caught display error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1.5px solid rgba(239, 68, 68, 0.35)',
          borderRadius: '1rem',
          padding: '1.5rem',
          marginBottom: '1.25rem',
          color: '#f87171'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <AlertTriangle size={20} color="#f87171" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Feedback Report Display Recovery</h3>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', lineHeight: 1.5, margin: '0 0 1rem 0' }}>
            The speech evaluation was processed, but a visual layout error occurred while rendering the card details.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="glass-button glass-button-primary"
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              Retry Display
            </button>
            {this.props.onRetry && (
              <button
                onClick={this.props.onRetry}
                className="glass-button"
                style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
              >
                Record Again
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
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
      if (/allowance|quota|monthly AI|monthly/i.test(rejectionReason)) {
        title = 'Practice Allowance Limit Reached';
      } else if (/provider|unreachable|timeout|offline|network/i.test(rejectionReason)) {
        title = 'Assessment Service Connection Error';
      } else {
        title = 'Cannot Assess — Recording Quality Issue';
      }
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
              {isEnglish === false
                ? '← Try Again in English'
                : /allowance|quota|monthly/i.test(body)
                  ? '← Practice Another Question'
                  : '← Try Recording Again'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Disclaimer Banner ────────────────────────────────────────────────────────
function DisclaimerBanner({ hasPR }) {
  const { language } = useTranslation();
  return (
    <div style={{
      display: 'flex', gap: '0.5rem', alignItems: 'flex-start',
      background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.2)',
      borderRadius: '0.65rem', padding: '0.6rem 0.85rem', marginBottom: '1.25rem',
      fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.5,
    }}>
      <Info size={14} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
      <span>
        <strong style={{ color: 'var(--accent-cyan)' }}>
          {language === 'uz' ? "Sun‘iy intellekt amaliy baholashi." : "AI practice estimate only."}
        </strong>{' '}
        {hasPR ? (
          language === 'uz' ? (
            <>Natijalar audio akustik tahlil va nutq transkriptiga asoslangan. Talaffuz Gemini audio modeli orqali baholandi. Bu rasmiy IELTS sertifikati emas, amaliy mashg‘ulot uchun qo‘llanmadir.</>
          ) : (
            <>Results are based on audio acoustic analysis & speech transcript. Pronunciation is assessed via Gemini AI audio model. This is an AI practice estimate, not an official IELTS score. Treat as a practice guide.</>
          )
        ) : (
          language === 'uz' ? (
            <>Natijalar nutq transkripti va fonetik tahlilga asoslangan. Talaffuz mezonlari (so‘z urg‘ulari, bog‘lovchi nutq, sur‘at va intonatsiya) nutqingizdan to‘g‘ridan-to‘g‘ri ajratib ko‘rsatildi.</>
          ) : (
            <>Results are based on speech transcript & phonetic diagnostics. Pronunciation features (syllable stress, connected speech, cadence, intonation) are extracted directly from your spoken response. This is an AI practice estimate, not an official IELTS score.</>
          )
        )}
      </span>
    </div>
  );
}

// ─── Topic Relevance Banner ───────────────────────────────────────────────────
function TopicRelevanceBanner({ topicRelevance }) {
  const status = topicRelevance?.status;
  const relevanceScore = topicRelevance?.relevanceScore;
  const isOffTopic = status === 'off_topic' || status === 'memorised_script';
  const isPartiallyOffTopic = !isOffTopic && status === 'partially_on_topic';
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

// ─── Candidate Speech Card (Prominently Visible in Feedback Section) ───────────
function CandidateSpeechCard({ 
  transcript, 
  audioUrl, 
  stats, 
  observations, 
  qualityObservations = [], 
  audioHash = null,
  segments = [] 
}) {
  const { language } = useTranslation();
  if (!transcript || transcript.trim().length === 0) return null;

  const wordCount = stats?.wordCount || transcript.split(/\s+/).filter(Boolean).length;
  const duration = stats?.durationSeconds;
  const wpm = stats?.speechRate;

  // Aggregate quality signals defensively
  const obsList = Array.isArray(observations)
    ? observations
    : (typeof observations === 'string' && observations.trim() ? [observations.trim()] : []);
  const qObsList = Array.isArray(qualityObservations)
    ? qualityObservations
    : (typeof qualityObservations === 'string' && qualityObservations.trim() ? [qualityObservations.trim()] : []);
  const allObservations = [...obsList, ...qObsList];
  const segList = Array.isArray(segments) ? segments : [];

  const hasAmbientNoise = allObservations.some(obs => {
    const text = typeof obs === 'string' ? obs : obs?.reason || obs?.message || obs?.measurement || '';
    const code = typeof obs === 'object' ? (obs?.code || obs?.reason || '') : '';
    return code === 'ambient_noise' || /ambient|background noise|noise floor|ac_fan|hiss/i.test(text);
  });

  const hasUncertainSpans = segList.some(s => s?.uncertain || s?.uncertainty === 'uncertain') || allObservations.some(obs => {
    const text = typeof obs === 'string' ? obs : obs?.reason || obs?.message || obs?.measurement || '';
    const code = typeof obs === 'object' ? (obs?.code || obs?.reason || '') : '';
    return code === 'uncertain' || code === 'low_confidence' || /unclear|uncertain|masked/i.test(text);
  });

  const hasCompetingSpeech = allObservations.some(obs => {
    const text = typeof obs === 'string' ? obs : obs?.reason || obs?.message || obs?.measurement || '';
    const code = typeof obs === 'object' ? (obs?.code || obs?.reason || '') : '';
    return code === 'competing_speech' || /competing|another voice|overlapping voice/i.test(text);
  });

  return (
    <div style={{
      background: 'rgba(0,0,0,0.28)',
      border: '1.5px solid rgba(56, 189, 248, 0.22)',
      borderRadius: '0.85rem',
      padding: '1rem 1.15rem',
      marginBottom: '1.25rem',
      position: 'relative',
    }}>
      {/* Header with Title & Metatags */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '180px', flex: '1 1 auto' }}>
          <div style={{
            background: 'rgba(56, 189, 248, 0.12)',
            padding: '0.4rem',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Mic size={16} color="var(--accent-cyan)" />
          </div>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff', wordBreak: 'break-word' }}>
              {language === 'uz' ? "Sizning Og‘zaki Nutqingiz" : "Your Spoken Response"}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', wordBreak: 'break-word' }}>
              {language === 'uz' ? "Ushbu mashg‘ulotda baholangan javobingiz" : "Candidate speech evaluated for this practice session"}
            </div>
          </div>
        </div>

        {/* Badges: Word count, duration, WPM */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#fff',
            padding: '0.15rem 0.5rem',
            borderRadius: '99px',
          }}>
            {wordCount} {language === 'uz' ? "ta so‘z" : "words"}
          </span>
          {duration > 0 && (
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--accent-cyan)',
              padding: '0.15rem 0.5rem',
              borderRadius: '99px',
            }}>
              {duration}s
            </span>
          )}
          {wpm > 0 && (
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'var(--accent-emerald)',
              padding: '0.15rem 0.5rem',
              borderRadius: '99px',
            }}>
              {wpm} WPM
            </span>
          )}
        </div>
      </div>

      {/* Candidate Audio Replay Player if audioUrl is available */}
      {audioUrl && (
        <div style={{
          marginBottom: '0.85rem',
          background: 'rgba(0,0,0,0.3)',
          padding: '0.5rem 0.75rem',
          borderRadius: '0.6rem',
          border: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.3rem',
        }}>
          <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {language === 'uz' ? "Yozib olingan ovozingizni qayta tinglash:" : "Listen to your recorded speech:"}
          </div>
          <audio
            controls
            src={audioUrl}
            style={{ width: '100%', height: '34px', borderRadius: '0.4rem', outline: 'none' }}
          />
        </div>
      )}

      {/* The Full Candidate Speech Transcript */}
      <div style={{
        background: 'rgba(0,0,0,0.35)',
        borderLeft: '3px solid var(--accent-cyan)',
        borderRadius: '0 0.55rem 0.55rem 0',
        padding: '0.85rem 1rem',
        fontSize: '0.82rem',
        lineHeight: 1.65,
        color: '#f1f5f9',
        fontStyle: 'normal',
        wordBreak: 'break-word',
      }}>
        "{transcript}"
      </div>

      {/* Non-intrusive reliability callouts for noisy / real-world acoustic conditions */}
      {(hasAmbientNoise || hasUncertainSpans || hasCompetingSpeech) && (
        <div style={{
          marginTop: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem',
        }}>
          {hasAmbientNoise && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'rgba(56, 189, 248, 0.07)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              borderRadius: '0.55rem',
              padding: '0.45rem 0.65rem',
              fontSize: '0.73rem',
              color: 'var(--text-sub)',
              lineHeight: 1.4,
            }}>
              <span style={{ fontSize: '0.85rem', flexShrink: 0 }}>🎙️</span>
              <span>
                {language === 'uz'
                  ? "Atrofdagi ba'zi shovqinlar aniqlandi. Nutqingiz baribir to'liq baholana oladi."
                  : "Some background noise was detected. Your recording can still be assessed."}
              </span>
            </div>
          )}

          {hasUncertainSpans && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'rgba(251, 191, 36, 0.07)',
              border: '1px solid rgba(251, 191, 36, 0.22)',
              borderRadius: '0.55rem',
              padding: '0.45rem 0.65rem',
              fontSize: '0.73rem',
              color: 'var(--text-sub)',
              lineHeight: 1.4,
            }}>
              <span style={{ fontSize: '0.85rem', flexShrink: 0 }}>🔍</span>
              <span>
                {language === 'uz'
                  ? "Nutqning ayrim so'zlari shovqin sababli noaniq bo'ldi. Ular xato sifatida belgilanmadi."
                  : "A few words around this point were unclear. We have not marked them as mistakes."}
              </span>
            </div>
          )}

          {hasCompetingSpeech && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'rgba(168, 85, 247, 0.07)',
              border: '1px solid rgba(168, 85, 247, 0.22)',
              borderRadius: '0.55rem',
              padding: '0.45rem 0.65rem',
              fontSize: '0.73rem',
              color: 'var(--text-sub)',
              lineHeight: 1.4,
            }}>
              <span style={{ fontSize: '0.85rem', flexShrink: 0 }}>🗣️</span>
              <span>
                {language === 'uz'
                  ? "Orqa fonda boshqa ovoz eshitildi. Mikrofonga yaqinroq gapirish tavsiya etiladi."
                  : "Another voice overlaps this section. Try moving closer to the microphone."}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Acoustic observations & SHA-256 evidence integrity badge */}
      <div style={{
        marginTop: '0.65rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.5rem',
        fontSize: '0.68rem',
        color: 'var(--text-muted)',
      }}>
        {obsList.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>
              {language === 'uz' ? "Akustik sifat:" : "Audio clarity:"}
            </span>
            <span>
              {obsList.map(o => typeof o === 'string' ? o : o?.measurement || o?.reason || o?.message || '').filter(Boolean).join(' · ')}
            </span>
          </div>
        )}

        {typeof audioHash === 'string' && audioHash.length > 0 && (
          <div style={{
            fontSize: '0.62rem',
            fontFamily: 'monospace',
            color: 'var(--text-muted)',
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '0.15rem 0.45rem',
            borderRadius: '0.35rem',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
          }}>
            <span style={{ color: 'var(--accent-emerald)' }}>✓ Schema 2026.2</span>
            <span>SHA-256: {audioHash.slice(0, 10)}…</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Provisional Band Card ────────────────────────────────────────────────────
function ProvisionalBandCard({ provisionalBand, provisionalNote, stats, assessmentStatus, section, hasPR, topicRelevance }) {
  const { language } = useTranslation();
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
          {language === 'uz' 
            ? (hasPR ? 'Taxminiy Band Balli (Barcha 4 mezon)' : 'Amaliy Baholash (FC + LR + GRA)') 
            : (hasPR ? 'Estimated Band Score (All 4 Criteria)' : 'Practice Estimate (FC + LR + GRA)')}
        </div>
        {hasProvisional ? (
          <>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
              <BandPill band={provisionalBand} size="lg" />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, wordBreak: 'break-word' }}>
                {isCapped ? (
                  <span style={{ color: 'var(--accent-rose)', fontWeight: 700 }}>
                    (Capped · {topicRelevance.status === 'off_topic' ? (language === 'uz' ? 'Mavzudan tashqari' : 'Off-Topic') : (language === 'uz' ? 'Qisman bog‘liq' : 'Tangential')})
                  </span>
                ) : assessmentStatus === 'limited_evidence' ? (
                  language === 'uz' ? '(qisqa javob · past ishonch)' : '(short answer · low confidence)'
                ) : hasPR ? (
                  language === 'uz' ? '(To‘liq 4 mezonli audio baholash)' : '(Full 4-criteria audio assessment)'
                ) : (
                  language === 'uz' ? '(FC+LR+GRA · matn tahlili)' : '(FC+LR+GRA · text analysis)'
                )}
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', fontStyle: 'italic', wordBreak: 'break-word' }}>
              {hasPR 
                ? (language === 'uz' ? 'Gemini AI audio tahlili · Rasmiy IELTS bali emas' : 'Audio-assessed via Gemini AI · Not an official IELTS score') 
                : (language === 'uz' ? 'Matn tahliliga asoslangan · Rasmiy IELTS bali emas' : 'PR evaluated via Audio AI · Not an official IELTS score')}
            </div>
          </>
        ) : (
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            {language === 'uz' ? "Yetarli ma'lumot yo‘q" : "Insufficient data"}
          </div>
        )}
      </div>

      {stats && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            { label: language === 'uz' ? 'Davomiylik' : 'Duration', value: `${stats.durationSeconds}s` },
            { label: language === 'uz' ? 'So‘zlar' : 'Words', value: stats.wordCount || '—' },
            { label: language === 'uz' ? 'Tezlik' : 'Rate', value: stats.speechRate ? `${stats.speechRate} WPM` : '—' },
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', flexWrap: 'wrap', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: `${meta.color}99`, textTransform: 'uppercase', wordBreak: 'break-word' }}>
            {meta.abbr} · {label}
          </span>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.5rem', borderRadius: '99px', flexShrink: 0 }}>
            {language === 'uz' ? 'Baholanmadi' : 'Not Assessed'}
          </span>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45, fontStyle: 'italic', wordBreak: 'break-word' }}>
          {unavailableReason}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const rawPositives = Array.isArray(data.positives) ? data.positives : (Array.isArray(data.evidence?.strengths) ? data.evidence.strengths : []);
  const rawNegatives = Array.isArray(data.negatives) ? data.negatives : (Array.isArray(data.evidence?.limitations) ? data.evidence.limitations : []);

  const positives = rawPositives.map(p => typeof p === 'string' ? p : p?.strength || p?.text || p?.observation || (typeof p === 'object' ? JSON.stringify(p) : String(p || ''))).filter(Boolean);
  const negatives = rawNegatives.map(n => typeof n === 'string' ? n : n?.limitation || n?.text || n?.observation || (typeof n === 'object' ? JSON.stringify(n) : String(n || ''))).filter(Boolean);
  const summary   = data.summary || data.rubricSummary || '';
  const prevents  = typeof data.whatPreventsHigher === 'string' ? data.whatPreventsHigher : (data.whatPreventsHigher?.action || null);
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
          flexWrap: 'wrap', gap: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', flex: '1 1 auto', minWidth: 0 }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: meta.color, textTransform: 'uppercase', flexShrink: 0 }}>
            {meta.abbr}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-sub)', fontWeight: 600, wordBreak: 'break-word' }}>{label}</span>
          {limited && (
            <span style={{ fontSize: '0.62rem', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '0.1rem 0.4rem', borderRadius: '99px', fontWeight: 700, flexShrink: 0 }}>
              {language === 'uz' ? 'PAST ISHONCH' : 'LOW CONFIDENCE'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {hasBand ? (
            <BandPill band={band} size="sm" />
          ) : keyName === 'pr' ? (
            <span style={{
              fontSize: '0.66rem',
              fontWeight: 800,
              color: 'var(--accent-amber)',
              background: 'rgba(251, 191, 36, 0.12)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              padding: '0.15rem 0.55rem',
              borderRadius: '99px',
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}>
              <span>🎙️</span>
              <span>{language === 'uz' ? 'Nutqiy Tahlil' : 'Speech Diagnostic'}</span>
            </span>
          ) : (
            <BandPill band="—" size="sm" />
          )}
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
          {/* Pronunciation Diagnostics: Acoustic and Phonetic Evidence from Candidate's Speech */}
          {keyName === 'pr' && (data.intelligibility || data.stressAndRhythm || data.intonation || data.diagnostics) && (
            <div style={{ marginBottom: '0.85rem', background: 'rgba(56, 189, 248, 0.05)', padding: '0.65rem 0.85rem', borderRadius: '0.6rem', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Headphones size={13} />
                <span>{language === 'uz' ? "🎙️ Nutqingizdan olingan talaffuz va urg‘u tahlili" : "🎙️ Speech-Grounded Pronunciation & Stress Diagnostics"}</span>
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
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.25rem' }}>
                  <strong style={{ color: '#fff' }}>Intonation: </strong>{data.intonation}
                </div>
              )}

              {/* Phonetic Traps & Silent Letters from Candidate's Spoken Words */}
              {Array.isArray(data.diagnostics?.phoneticAlerts) && data.diagnostics.phoneticAlerts.length > 0 && (
                <div style={{ marginTop: '0.45rem', marginBottom: '0.45rem', background: 'rgba(251, 191, 36, 0.08)', padding: '0.45rem 0.65rem', borderRadius: '0.45rem', border: '1px solid rgba(251, 191, 36, 0.25)' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#fbbf24', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertTriangle size={12} />
                    <span>{language === 'uz' ? "Tovushlar va Talaffuz Tuzoqlari (Nutqingizdan aniqlangan):" : "Phonetic Traps & Silent Letters (Found in your speech):"}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {data.diagnostics.phoneticAlerts.map((pa, idx) => (
                      <div key={idx} style={{ fontSize: '0.72rem', color: 'var(--text-sub)' }}>
                        <span style={{ color: '#fff', fontWeight: 700 }}>"{pa?.word || ''}"</span> {pa?.ipa && <span style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>({pa.ipa})</span>} → {pa?.note || ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Syllable Stress Evidence from Candidate's Spoken Words */}
              {Array.isArray(data.diagnostics?.wordStressFindings) && data.diagnostics.wordStressFindings.length > 0 && (
                <div style={{ marginTop: '0.45rem', marginBottom: '0.45rem' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
                    {language === 'uz' ? "So‘z urg‘usi va bo‘g‘inlar (Nutqingizdan aniqlangan):" : "Word Stress Patterns (Found in your speech):"}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    {data.diagnostics.wordStressFindings.map((w, idx) => (
                      <div key={idx} style={{ fontSize: '0.73rem', background: 'rgba(0,0,0,0.3)', padding: '0.35rem 0.6rem', borderRadius: '0.4rem', borderLeft: '2px solid var(--accent-cyan)' }}>
                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>"{w?.word || ''}"</span> → <strong style={{ color: '#fff' }}>{w?.stress || ''}</strong> {w?.ipa && <span style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>{w.ipa}</span>}
                        {w?.note && <div style={{ color: 'var(--text-sub)', fontSize: '0.68rem', marginTop: '0.1rem' }}>{w.note}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Connected Speech Linking Opportunities */}
              {Array.isArray(data.diagnostics?.linkingPairs) && data.diagnostics.linkingPairs.length > 0 && (
                <div style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>
                    {language === 'uz' ? "Ulanuvchi nutq (Connected Speech):" : "Connected Speech & Linking:"}
                  </div>
                  {data.diagnostics.linkingPairs.map((l, idx) => (
                    <div key={idx} style={{ fontSize: '0.72rem', color: 'var(--text-sub)', marginBottom: '0.15rem' }}>
                      🔗 {typeof l === 'string' ? l : (l?.note || l?.pair || '')}
                    </div>
                  ))}
                </div>
              )}

              {data.diagnostics?.rhythmNote && !data.stressAndRhythm && (
                <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', marginTop: '0.25rem' }}>
                  ⏱️ <strong style={{ color: '#fff' }}>Cadence: </strong>{data.diagnostics.rhythmNote}
                </div>
              )}

              {data.diagnostics?.intonationNote && !data.intonation && (
                <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', marginTop: '0.25rem' }}>
                  📈 <strong style={{ color: '#fff' }}>Intonation: </strong>{data.diagnostics.intonationNote}
                </div>
              )}
            </div>
          )}

          {positives.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                {language === 'uz' ? "✓ Ko‘rsatilgan kuchli tomonlar" : "✓ Demonstrated Strengths"}
              </div>
              {positives.map((p, i) => {
                const hasQuote = p.includes('"') || p.includes('words spoken') || p.includes('WPM');
                return (
                  <div key={i} style={{ fontSize: '0.76rem', color: 'var(--text-sub)', padding: '0.35rem 0.55rem', background: 'rgba(52,211,153,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.45, display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                    {hasQuote && (
                      <span style={{ fontSize: '0.58rem', fontWeight: 800, background: 'rgba(52,211,153,0.2)', color: 'var(--accent-emerald)', padding: '0.05rem 0.35rem', borderRadius: '0.25rem', flexShrink: 0 }}>
                        EVIDENCE
                      </span>
                    )}
                    <span>{p}</span>
                  </div>
                );
              })}
            </div>
          )}

          {negatives.length > 0 && (
            <div style={{ marginBottom: prevents ? '0.5rem' : 0 }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                {language === 'uz' ? "⚠ Kuzatilgan kamchiliklar (Nutqingiz asosida)" : "⚠ Limitations & Speech Flaws (with exact evidence)"}
              </div>
              {negatives.filter(n => !n.startsWith('Note:')).map((n, i) => {
                const hasQuote = n.includes('"') || n.includes('In your speech:') || n.includes('Overused basic word');
                return (
                  <div key={i} style={{ fontSize: '0.76rem', color: 'var(--text-sub)', padding: '0.35rem 0.55rem', background: 'rgba(251,191,36,0.06)', borderRadius: '0.4rem', marginBottom: '0.25rem', lineHeight: 1.45, display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                    {hasQuote && (
                      <span style={{ fontSize: '0.58rem', fontWeight: 800, background: 'rgba(251,191,36,0.25)', color: '#fbbf24', padding: '0.05rem 0.35rem', borderRadius: '0.25rem', flexShrink: 0 }}>
                        SPEECH FLAW
                      </span>
                    )}
                    <span>{n}</span>
                  </div>
                );
              })}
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
      {Array.isArray(fillerExamples) && fillerExamples.length > 0 && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--accent-rose)' }}>{language === 'uz' ? "Aniqlangan fillers: " : "Fillers detected: "}</strong>
          {fillerExamples.slice(0, 5).map(f => {
            if (typeof f === 'string') return `"${f}"`;
            return `"${f?.word || f}" ×${f?.count || 1}`;
          }).join('  ·  ')}
        </div>
      )}

      {/* Discourse markers found */}
      {Array.isArray(discourseMarkersFound) && discourseMarkersFound.length > 0 && (
        <div style={{ marginTop: '0.35rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--accent-cyan)' }}>{language === 'uz' ? "Aniqlangan bog‘lovchilar: " : "Connectors found: "}</strong>
          {discourseMarkersFound.slice(0, 6).map(m => typeof m === 'string' ? `"${m}"` : `"${m?.marker || m?.word || ''}"`).filter(Boolean).join('  ·  ')}
        </div>
      )}
    </div>
  );
}

// ─── Grammar Corrections ──────────────────────────────────────────────────────
function GrammarCorrections({ corrections }) {
  const { language } = useTranslation();
  if (!Array.isArray(corrections) || !corrections.length) return null;
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <BookOpen size={13} /> {language === 'uz' ? "Grammatika bo‘yicha tuzatishlar (nutqingizdan)" : "Confirmed Grammar Issues (from your words)"}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {corrections.map((c, i) => {
          if (!c) return null;
          const orig = typeof c.original === 'string' ? c.original : JSON.stringify(c.original || '');
          const corr = typeof c.corrected === 'string' ? c.corrected : JSON.stringify(c.corrected || '');
          const expl = typeof c.explanation === 'string' ? c.explanation : (c.message || '');
          return (
            <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.6rem', padding: '0.6rem 0.8rem', border: `1px solid ${c.severity === 2 ? 'rgba(248,113,113,0.25)' : 'rgba(251,191,36,0.2)'}` }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                <code style={{ fontSize: '0.78rem', color: '#f87171', background: 'rgba(248,113,113,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem', fontFamily: 'monospace' }}>
                  "{orig}"
                </code>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>→</span>
                <code style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', background: 'rgba(52,211,153,0.1)', padding: '0.05rem 0.35rem', borderRadius: '0.3rem', fontFamily: 'monospace' }}>
                  "{corr}"
                </code>
                <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.4rem', borderRadius: '99px' }}>
                  {c.severity === 2 ? (language === 'uz' ? 'Jiddiy' : 'Major') : (language === 'uz' ? 'Kichik' : 'Minor')}
                </span>
              </div>
              {expl && <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{expl}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Priority Actions ─────────────────────────────────────────────────────────
function PriorityActions({ actions, onSaveAction }) {
  const [saved, setSaved] = useState({});
  const { language } = useTranslation();
  if (!Array.isArray(actions) || !actions.length) return null;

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
  audioUrl,
  // Legacy fields passed by SpeakingStudio for the Roast Mode section
  evaluation,
  isRoastMode,
  setIsRoastMode,
  onCloseFeedback,
}) {
  const { language } = useTranslation();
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

  const hasPRDiagnostics = Boolean(
    data.pronunciationDiagnostics ||
    cf?.pr?.diagnostics ||
    cr?.pr?.diagnostics ||
    (cf?.pr?.positives && cf.pr.positives.length > 0) ||
    (cr?.pr?.strengths && cr.pr.strengths.length > 0)
  );

  const getCrit = (key) => {
    // Check normalized criteria from assessment contract first
    const c = cr?.[key];
    if (c && (c.band != null || (key === 'pr' && (hasPR || hasPRDiagnostics)))) {
      return {
        score: c.score || (c.band != null ? (typeof c.band === 'number' ? c.band.toFixed(1) : String(c.band)) : '—'),
        band: c.band,
        label: CRIT_META[key]?.label || key.toUpperCase(),
        summary: c.rubricMatch || c.summary || cf?.[key]?.summary || '',
        positives: (c.strengths && c.strengths.length > 0) ? c.strengths : (cf?.[key]?.positives || []),
        negatives: (c.limitations && c.limitations.length > 0) ? c.limitations : (cf?.[key]?.negatives || []),
        whatPreventsHigher: c.whatPreventsHigher || cf?.[key]?.whatPreventsHigher || null,
        intelligibility: c.intelligibility || cf?.[key]?.intelligibility || null,
        stressAndRhythm: c.stressAndRhythm || cf?.[key]?.stressAndRhythm || null,
        intonation: c.intonation || cf?.[key]?.intonation || null,
        diagnostics: c.diagnostics || data.pronunciationDiagnostics || cf?.[key]?.diagnostics || null,
      };
    }
    if (cf?.[key]) {
      return {
        ...cf[key],
        diagnostics: data.pronunciationDiagnostics || cf[key].diagnostics,
      };
    }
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
    <FeedbackReportErrorBoundary onRetry={onRetry}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* Top Header: Close Feedback & Purge Recording */}
      {onCloseFeedback && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.85rem' }}>
          <button
            onClick={onCloseFeedback}
            className="glass-button"
            style={{
              padding: '0.45rem 0.95rem',
              fontSize: '0.75rem',
              borderRadius: '0.65rem',
              color: 'var(--accent-rose)',
              background: 'rgba(244, 63, 94, 0.08)',
              borderColor: 'rgba(244, 63, 94, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontWeight: 700,
            }}
            title="Close this report and purge audio recording from memory"
          >
            <RotateCcw size={13} />
            <span>{language === 'uz' ? "Hisobotni yopish va yozuvni tozalash" : "Close Feedback & Clear Recording"}</span>
          </button>
        </div>
      )}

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

      {/* 3.2 AI Natural Voice Examiner Summary (English & Uzbek) */}
      {assessmentStatus !== 'cannot_assess' && (
        <ExaminerVoiceSummaryCard
          evaluation={data}
          activePrompt={activePrompt}
          capturedTranscript={verbatimTranscript}
        />
      )}

      {/* 3.5 Candidate Speech Card — Directly visible in the feedback section with audio replay */}
      {Boolean(verbatimTranscript && verbatimTranscript.trim()) && (
        <CandidateSpeechCard
          transcript={verbatimTranscript}
          audioUrl={audioUrl}
          stats={normStats}
          observations={audioObservations}
          qualityObservations={data.qualityObservations || data.capture?.qualityObservations}
          audioHash={data.sourceAudioHash || data.sourceAudioSha256 || data.identity?.sourceAudioSha256}
          segments={data.segments}
        />
      )}

      {/* 4. Criterion cards */}
      {assessmentStatus !== 'cannot_assess' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {['fc', 'lr', 'gra', 'pr'].map(key => {
            const isPR = key === 'pr';
            const critData = getCrit(key);
            const prAvailable = isPR && (hasPR || hasPRDiagnostics);
            return (
              <CriterionCard
                key={key}
                keyName={key}
                data={isPR ? (prAvailable ? critData : null) : critData}
                isUnavailable={isPR && !prAvailable && Boolean(data.isTyped)}
                unavailableReason={data.prUnavailableReason || (data.isTyped ? (language === 'uz' ? 'Yozma javoblarda talaffuz baholanmaydi.' : 'Typed responses do not assess spoken pronunciation.') : (language === 'uz' ? 'Talaffuz tahlili uchun nutqiy yozuv talab qilinadi.' : 'Pronunciation requires spoken speech input.'))}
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
            <CheckCircle2 size={13} color="var(--accent-emerald)" /> {language === 'uz' ? "Ko‘rsatilgan kuchli tomonlar" : "Strengths Demonstrated"}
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
          style={{ width: '100%', padding: '0.7rem', fontSize: '0.82rem', justifyContent: 'center', marginBottom: onCloseFeedback ? '0.65rem' : 0 }}
        >
          <Sparkles size={15} />
          <span>{language === 'uz' ? "✨ Javobimni Band 8.5 darajasida qayta yozish" : "✨ Rewrite My Answer at Band 8.5 Level"}</span>
        </button>
      )}

      {/* 10. Close Feedback & Clear Recording Bottom CTA */}
      {onCloseFeedback && (
        <button
          onClick={onCloseFeedback}
          className="glass-button"
          style={{
            width: '100%',
            padding: '0.75rem',
            fontSize: '0.82rem',
            borderRadius: '0.75rem',
            color: 'var(--text-sub)',
            justifyContent: 'center',
            fontWeight: 700,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <RotateCcw size={14} style={{ marginRight: '0.4rem' }} />
          <span>{language === 'uz' ? "Hisobotni yopish va yangi mashqqa o'tish" : "Close Feedback & Practice Another Question"}</span>
        </button>
      )}

      </div>
    </FeedbackReportErrorBoundary>
  );
}
