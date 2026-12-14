import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Clock,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  RotateCcw,
  Sparkles,
  ArrowRight,
  UserCheck,
  FileText,
  ShieldAlert,
  Play,
  ChevronRight,
  BarChart2,
  TrendingUp,
  Activity,
  Pause,
  FastForward,
  Edit3,
  XCircle,
  Maximize2,
  Minimize2,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { aggregateMockExamScore } from '../utils/ieltsFeedbackEngine';
import FeedbackReport from './FeedbackReport';
import ExaminerAvatarScene from './ExaminerAvatarScene';
import { findPersona, personas } from '../examiner/personas';
import { findExaminerVoice, splitSpeechClauses } from '../examiner/voice';
import { getAuthIdToken } from '../firebase';
import { LOCKED_FEATURE_DETAILS } from '../utils/planConfig';
import { useTranslation } from '../context/LanguageContext';

// ─────────────────────────────────────────────────────────────────────────────
// EXAM QUESTION SETS (AUTHENTIC IELTS FORMAT)
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_EXAM_SETS = [
  {
    id: 'set-1',
    theme: 'Community, Technology & Modern Society',
    examinerId: 'evelyn',
    part1Questions: [
      'Good day. My name is Dr. Evelyn Reed. Before we begin, could you please tell me your full name and where you are from?',
      "Let's talk about where you live. Do you live in a house or an apartment, and what do you like most about where you live?",
      'Do you enjoy cooking? How often do you prepare meals at home?',
      "Let's discuss your free time. What activities do you typically enjoy doing when you want to relax?",
    ],
    part2CueCard: {
      title: 'Describe someone you know who has had a strong positive influence on others.',
      bullets: [
        'Who this person is and how you know them',
        'What specific qualities or actions make them influential',
        'What challenges or obstacles they have helped others overcome',
        'And explain how their influence has affected your own personal perspective',
      ],
    },
    part3Questions: [
      "We've been talking about influential people. Let's look at leadership more broadly — what qualities distinguish a truly inspiring leader from an ordinary manager?",
      'Do you think younger generations today are more inclined to look up to social media influencers rather than traditional community mentors?',
      'How might the rise of artificial intelligence and automation change the type of leadership skills that are valued in future workplaces?',
    ],
  },
  {
    id: 'set-2',
    theme: 'Environment, Education & Global Change',
    examinerId: 'marcus',
    part1Questions: [
      'Good morning. My name is Dr. Marcus Lane. Can you tell me your name and where you currently live?',
      "Let's talk about your daily routine. Do you prefer mornings or evenings for study or work, and why?",
      'Do you spend much time outdoors? What kinds of outdoor activities do you enjoy?',
      "Let's discuss travel. Have you visited any particularly memorable places recently?",
    ],
    part2CueCard: {
      title: 'Describe an important environmental issue in your country.',
      bullets: [
        'What the issue is and where you first heard about it',
        'How serious you think the problem is',
        'What is being done about it by local or national authorities',
        'And explain what you think could be done to improve the situation',
      ],
    },
    part3Questions: [
      "We've been talking about environmental issues. In your view, who bears the greatest responsibility for solving environmental problems — individuals, companies, or governments?",
      'Some people argue that economic development and environmental protection are incompatible goals. To what extent do you agree?',
      'How effective do you think international agreements like the Paris Climate Accord have been in addressing global warming?',
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// INTEGRATED 3D EXAMINER STAGE WITH EMBEDDED LOWER-THIRD HUD
// Declared at module level so React never unmounts it on timer ticks / re-renders!
// ─────────────────────────────────────────────────────────────────────────────
function ExaminerStage({
  effectivePersona,
  avatarSessionState,
  use3DAvatar,
  onToggle3DAvatar,
  ttsMuted,
  onToggleTtsMuted,
  currentQuestionText = null,
  cueBullets = null,
  partTitle = '',
  isExamStarted = true,
  onStartExam = null,
  onStartCandidateAnswer,
  onFinishAnswer = null,
  isLastQuestion = false,
  minTimeNote = null,
  customHUD = null,
  speechSeconds = 0,
  formatTimer,
  onRepeatQuestion = null,
  isZoomed = false,
  onToggleZoom = null,
  onForceEndAndScore = null,
  onCancelExam = null,
  liveTranscript = '',
}) {
  // Embedded Lower-Third HUD rendered inside the bottom of the 3D viewport
  const stageHUD = customHUD || (
    <div
      style={{
        padding: '1.1rem 1.4rem',
        background: 'linear-gradient(to top, rgba(10, 15, 23, 0.96) 0%, rgba(15, 23, 35, 0.88) 75%, transparent 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.85rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background:
                  !isExamStarted
                    ? 'var(--accent-cyan)'
                    : avatarSessionState === 'speaking'
                    ? 'var(--accent-cyan)'
                    : avatarSessionState === 'listening'
                    ? 'var(--accent-emerald)'
                    : avatarSessionState === 'preparing'
                    ? 'var(--accent-amber)'
                    : '#94a3b8',
                boxShadow: '0 0 10px currentColor',
              }}
            />
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                color:
                  !isExamStarted
                    ? 'var(--accent-cyan)'
                    : avatarSessionState === 'speaking'
                    ? 'var(--accent-cyan)'
                    : avatarSessionState === 'listening'
                    ? 'var(--accent-emerald)'
                    : 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {!isExamStarted
                ? `${effectivePersona?.name || 'Examiner'} · Ready to Begin`
                : avatarSessionState === 'speaking'
                ? `${effectivePersona?.name || 'Examiner'} Speaking...`
                : avatarSessionState === 'listening'
                ? 'Your Turn · Candidate Answering'
                : `${effectivePersona?.name || 'Examiner'} · ${partTitle}`}
            </span>

            {isExamStarted && avatarSessionState === 'listening' && formatTimer && (
              <span className="glass-badge" style={{ fontSize: '0.68rem', color: 'var(--accent-emerald)', padding: '0.15rem 0.45rem' }}>
                🎙️ Live ({formatTimer(speechSeconds)})
              </span>
            )}
          </div>

          {/* Current Question Text (Hidden until exam is started and examiner speaks) */}
          {!isExamStarted ? (
            <div
              style={{
                fontSize: '0.98rem',
                fontWeight: 600,
                color: '#cbd5e1',
                lineHeight: 1.45,
                textShadow: '0 2px 10px rgba(0,0,0,0.85)',
              }}
            >
              Examiner is ready. Click "Start the Exam" below when you are prepared to begin.
            </div>
          ) : (
            currentQuestionText && (
              <div
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: '#fff',
                  lineHeight: 1.42,
                  textShadow: '0 2px 10px rgba(0,0,0,0.85)',
                }}
              >
                "{currentQuestionText}"
              </div>
            )
          )}

          {/* Cue Bullets (for Part 2 or multi-prompt tasks) */}
          {cueBullets && cueBullets.length > 0 && (
            <div
              style={{
                marginTop: '0.45rem',
                fontSize: '0.8rem',
                color: '#cbd5e1',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.35rem 0.75rem',
              }}
            >
              {cueBullets.map((b, idx) => (
                <span
                  key={idx}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  • {b}
                </span>
              ))}
            </div>
          )}

          {/* Clean Microphone Live Indicator and Real-time Voice Detection */}
          {avatarSessionState === 'listening' && (
            <div style={{ marginTop: '0.45rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.25rem 0.65rem',
                  background: 'rgba(16,185,129,0.12)',
                  borderRadius: '99px',
                  border: '1px solid rgba(52,211,153,0.3)',
                  width: 'fit-content',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '14px' }}>
                  {[0, 0.15, 0.3, 0.45, 0.6].map((delay, i) => (
                    <span
                      key={i}
                      className="sound-wave-bar"
                      style={{ animationDelay: `${delay}s`, height: `${8 + (i % 3) * 6}px`, width: '3px', background: 'var(--accent-emerald)' }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  Microphone active · Speak your answer aloud naturally
                </span>
                {minTimeNote && (
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
                    ({minTimeNote})
                  </span>
                )}
              </div>
              {liveTranscript && (
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#93c5fd',
                    fontStyle: 'italic',
                    background: 'rgba(15,23,42,0.65)',
                    padding: '0.3rem 0.65rem',
                    borderRadius: '0.35rem',
                    borderLeft: '2px solid var(--accent-cyan)',
                    maxWidth: '640px',
                    lineHeight: 1.35,
                  }}
                >
                  "{liveTranscript}"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons directly inside HUD at bottom of 3D Model */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          {/* Before exam starts: "Start the Exam" button */}
          {!isExamStarted && onStartExam && (
            <button
              type="button"
              onClick={onStartExam}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.65rem 1.45rem',
                fontSize: '0.9rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                borderColor: '#38bdf8',
                boxShadow: '0 0 22px rgba(56, 189, 248, 0.45)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                cursor: 'pointer',
              }}
            >
              <Play size={16} fill="currentColor" />
              <span>Start the Exam</span>
            </button>
          )}

          {/* Examiner is speaking */}
          {isExamStarted && avatarSessionState === 'speaking' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '22px', marginRight: '0.25rem' }}>
                {[0, 0.15, 0.3, 0.45].map((d, i) => (
                  <span
                    key={i}
                    className="sound-wave-bar"
                    style={{ animationDelay: `${d}s`, height: `${10 + (i % 2) * 8}px`, width: '3px', background: 'var(--accent-cyan)' }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={onStartCandidateAnswer}
                className="glass-button"
                style={{ padding: '0.55rem 0.95rem', fontSize: '0.78rem', color: 'var(--accent-amber)', borderColor: 'rgba(251,191,36,0.4)' }}
                title="Answer immediately without waiting for examiner to finish reading"
              >
                <FastForward size={13} />
                <span>Answer Now →</span>
              </button>
            </>
          )}

          {/* Candidate is recording */}
          {isExamStarted && avatarSessionState === 'listening' && onFinishAnswer && (
            <button
              type="button"
              onClick={onFinishAnswer}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.65rem 1.35rem',
                fontSize: '0.85rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                borderColor: '#34d399',
                boxShadow: '0 0 20px rgba(16,185,129,0.35)',
              }}
            >
              <CheckCircle2 size={16} />
              <span>{isLastQuestion ? 'Complete & Submit Exam' : 'Done Answering → Next'}</span>
            </button>
          )}

          {/* Idle state */}
          {isExamStarted && avatarSessionState !== 'speaking' && avatarSessionState !== 'listening' && currentQuestionText && (
            <>
              {onRepeatQuestion && (
                <button
                  type="button"
                  onClick={onRepeatQuestion}
                  className="glass-button"
                  style={{ padding: '0.55rem 0.85rem', fontSize: '0.78rem' }}
                  title="Repeat question"
                >
                  <Volume2 size={13} />
                  <span>Repeat</span>
                </button>
              )}
              <button
                type="button"
                onClick={onStartCandidateAnswer}
                className="glass-button glass-button-primary"
                style={{ padding: '0.55rem 1.15rem', fontSize: '0.8rem' }}
              >
                <Mic size={14} />
                <span>Start Answering</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (isZoomed) {
    return (
      <>
        {/* Placeholder in normal layout while zoomed */}
        <div
          style={{
            height: '460px',
            marginBottom: '1.25rem',
            background: 'rgba(0,0,0,0.25)',
            borderRadius: '1.25rem',
            border: '1px dashed rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
          }}
        >
          3D Examiner view is active in Fullscreen Mode (Press Esc or click Zoom Out to return)
        </div>

        {createPortal(
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 99999999,
              background: '#070a0f',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              margin: 0,
              padding: 0,
            }}
          >
            {/* Top Bar: ONLY Zoom Out, Force End & Score, Cancel Exam */}
            <div
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.5rem',
                zIndex: 50,
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
              }}
            >
              <button
                type="button"
                onClick={onToggleZoom}
                className="glass-button"
                style={{
                  padding: '0.5rem 1.15rem',
                  fontSize: '0.825rem',
                  borderColor: 'var(--accent-cyan)',
                  background: 'rgba(15, 23, 42, 0.92)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  backdropFilter: 'blur(16px)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                }}
                title="Zoom Out / Exit Fullscreen (Esc)"
              >
                <Minimize2 size={15} />
                <span>Zoom Out</span>
              </button>

              {onForceEndAndScore && (
                <button
                  type="button"
                  onClick={onForceEndAndScore}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 1.15rem',
                    fontSize: '0.825rem',
                    color: '#fbbf24',
                    borderColor: 'rgba(251, 191, 36, 0.5)',
                    background: 'rgba(251, 191, 36, 0.18)',
                    fontWeight: 700,
                    backdropFilter: 'blur(16px)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                  }}
                  title="End exam early and score what you have spoken so far"
                >
                  <Award size={15} />
                  <span>Force End & Score</span>
                </button>
              )}

              {onCancelExam && (
                <button
                  type="button"
                  onClick={onCancelExam}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 1.15rem',
                    fontSize: '0.825rem',
                    color: 'var(--accent-rose)',
                    borderColor: 'rgba(244, 63, 94, 0.45)',
                    background: 'rgba(244, 63, 94, 0.18)',
                    fontWeight: 600,
                    backdropFilter: 'blur(16px)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                  }}
                  title="Stop and cancel exam without scoring"
                >
                  <XCircle size={15} />
                  <span>Cancel Exam</span>
                </button>
              )}
            </div>

            {/* 3D WebGL Avatar Scene filling entire screen with Embedded stageHUD at bottom */}
            <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <ExaminerAvatarScene
                personaId={effectivePersona?.id || 'evelyn'}
                state={avatarSessionState}
                aspectRatio="unset"
                maxHeight="none"
                showControls={false}
                force2DFallback={!use3DAvatar}
                overlayFooter={stageHUD}
                isFullscreen={true}
                enableAnxietySimulator={true}
              />
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  return (
    <div
      className="glass-panel"
      style={{
        padding: '0.85rem',
        marginBottom: '1.25rem',
        border: '1.5px solid rgba(56,189,248,0.25)',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '1.25rem',
      }}
    >
      {/* Stage Top Bar: Assessor Info & Quick Toggles */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.65rem',
          padding: '0 0.35rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            className="glass-badge"
            style={{
              color:
                !isExamStarted
                  ? 'var(--accent-cyan)'
                  : avatarSessionState === 'speaking'
                  ? 'var(--accent-cyan)'
                  : avatarSessionState === 'listening'
                  ? 'var(--accent-emerald)'
                  : avatarSessionState === 'preparing'
                  ? 'var(--accent-amber)'
                  : 'var(--text-sub)',
              fontWeight: 700,
            }}
          >
            {!isExamStarted && '● Examiner Ready'}
            {isExamStarted && avatarSessionState === 'speaking' && '● Examiner Speaking'}
            {isExamStarted && avatarSessionState === 'listening' && '● Examiner Listening'}
            {isExamStarted && avatarSessionState === 'preparing' && '● Candidate Prep Time'}
            {isExamStarted && avatarSessionState === 'idle' && '● Examiner Ready'}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {effectivePersona?.name || 'Examiner'} · {partTitle}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {onForceEndAndScore && (
            <button
              type="button"
              onClick={onForceEndAndScore}
              className="glass-button"
              style={{
                padding: '0.3rem 0.75rem',
                fontSize: '0.72rem',
                color: '#fbbf24',
                borderColor: 'rgba(251, 191, 36, 0.4)',
                background: 'rgba(251, 191, 36, 0.12)',
                fontWeight: 700,
              }}
              title="End exam early and generate official score report from completed answers"
            >
              <Award size={13} />
              <span>Force End & Score</span>
            </button>
          )}

          {onCancelExam && (
            <button
              type="button"
              onClick={onCancelExam}
              className="glass-button"
              style={{
                padding: '0.3rem 0.75rem',
                fontSize: '0.72rem',
                color: 'var(--accent-rose)',
                borderColor: 'rgba(244, 63, 94, 0.35)',
                background: 'rgba(244, 63, 94, 0.08)',
                fontWeight: 600,
              }}
              title="Cancel exam session and stop immediately without grading"
            >
              <XCircle size={13} />
              <span>Cancel Exam</span>
            </button>
          )}

          {onToggleZoom && (
            <button
              type="button"
              onClick={onToggleZoom}
              className="glass-button"
              style={{
                padding: '0.3rem 0.75rem',
                fontSize: '0.72rem',
                borderColor: 'rgba(255,255,255,0.15)',
                background: 'rgba(255, 255, 255, 0.04)',
                color: 'var(--text-sub)',
                fontWeight: 600,
              }}
              title="Zoom In to Full Screen"
            >
              <Maximize2 size={13} />
              <span>Zoom In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggle3DAvatar}
            className="glass-button"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.7rem',
              borderColor: use3DAvatar ? 'var(--accent-purple)' : 'rgba(255,255,255,0.15)',
              background: use3DAvatar ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.04)',
              color: use3DAvatar ? '#d8c7fc' : 'var(--text-muted)',
            }}
            title="Switch between 3D Rocketbox Rig and 2D Still Portrait"
          >
            <Sparkles size={11} />
            <span>{use3DAvatar ? '3D Active' : '2D Portrait'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTtsMuted}
            className="glass-button"
            style={{ padding: '0.3rem 0.55rem', fontSize: '0.7rem' }}
            title={ttsMuted ? 'Unmute voice synthesis' : 'Mute voice synthesis'}
          >
            {ttsMuted ? <VolumeX size={13} color="var(--accent-rose)" /> : <Volume2 size={13} color="var(--accent-cyan)" />}
          </button>
        </div>
      </div>

      {/* 3D WebGL Avatar Scene with Embedded Overlay Footer */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: '0.85rem',
          overflow: 'hidden',
        }}
        onDoubleClick={onToggleZoom}
        title="Double-click stage to toggle fullscreen zoom"
      >
        <ExaminerAvatarScene
          personaId={effectivePersona?.id || 'evelyn'}
          state={avatarSessionState}
          aspectRatio="1.5"
          maxHeight="480px"
          showControls={false}
          force2DFallback={!use3DAvatar}
          overlayFooter={stageHUD}
          isFullscreen={false}
          enableAnxietySimulator={true}
        />
      </div>
    </div>
  );
}

export default function MockExamView({
  onSaveNote,
  user,
  onSessionComplete,
  onOpenCertificate,
  onOpenPersona,
  activePersona: customPersona,
  onOpenPlans,
  onOpenFeatureLock,
  entitlements,
  onRefreshEntitlements,
}) {
  const { t, language, formatDate } = useTranslation();
  const planId = user?.plan || 'free';
  const remainingMocks = entitlements?.remaining?.mocks !== undefined
    ? entitlements.remaining.mocks
    : (planId === 'pro' ? 6 : planId === 'plus' ? 2 : 1);
  const resetDateStr = entitlements?.resetDate
    ? formatDate(entitlements.resetDate, { month: 'short', day: 'numeric' })
    : 'the 1st of next month';

  const mockSessionIdRef = useRef(null);

  // Navigation & session state
  const [examStage, setExamStage] = useState('lobby'); // 'lobby' | 'part1' | 'part2_prep' | 'part2_speak' | 'part3' | 'calculating' | 'results'
  const [selectedSetIndex, setSelectedSetIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isExamStarted, setIsExamStarted] = useState(false);

  // Examiner audio & animation states
  const [isExaminerSpeaking, setIsExaminerSpeaking] = useState(false);
  const [ttsMuted, setTtsMuted] = useState(false);
  const [use3DAvatar, setUse3DAvatar] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_mock_3d_avatar');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Candidate recording states
  const [isCandidateRecording, setIsCandidateRecording] = useState(false);
  const [speechSeconds, setSpeechSeconds] = useState(0);
  const [prepSeconds, setPrepSeconds] = useState(60);
  const [prepNotes, setPrepNotes] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [candidateVerbatimTranscript, setCandidateVerbatimTranscript] = useState('');
  const [manualTextFallback, setManualTextFallback] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [micPermissionState, setMicPermissionState] = useState('prompt'); // 'prompt' | 'granted' | 'denied'
  const [isZoomed, setIsZoomed] = useState(false);

  // Exit fullscreen zoom on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isZoomed) {
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomed]);

  // Scores and feedback states
  const [mockScore, setMockScore] = useState(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  // Refs for tracking data
  const part1TranscriptsRef = useRef([]);
  const part2TranscriptRef = useRef('');
  const part3TranscriptsRef = useRef([]);
  const part1DurationsRef = useRef([]);
  const part2DurationRef = useRef(0);
  const part3DurationsRef = useRef([]);

  const transcriptAccumulatorRef = useRef('');
  const persistentTranscriptRef = useRef('');
  const isCandidateRecordingRef = useRef(false);
  const recognitionRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const prepTimerRef = useRef(null);
  const ttsTimeoutRef = useRef(null);
  const ttsPauseTimerRef = useRef(null);

  const activeSet = MOCK_EXAM_SETS[selectedSetIndex];
  const effectivePersonaId = customPersona?.id || activeSet.examinerId || 'evelyn';
  const effectivePersona = findPersona(effectivePersonaId);

  // Avatar state for the 3D examiner
  const avatarSessionState = isExaminerSpeaking
    ? 'speaking'
    : isCandidateRecording
    ? 'listening'
    : examStage === 'part2_prep'
    ? 'preparing'
    : 'idle';

  // Toggle 3D avatar preference
  const handleToggle3DAvatar = () => {
    setUse3DAvatar((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('cishya_mock_3d_avatar', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // SPEECH RECOGNITION SETUP & CLEANUP
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      isCandidateRecordingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }
      if (mediaStreamRef.current) {
        try { mediaStreamRef.current.getTracks().forEach(t => t.stop()); } catch (e) {}
        mediaStreamRef.current = null;
      }
      if (ttsTimeoutRef.current) clearTimeout(ttsTimeoutRef.current);
      if (ttsPauseTimerRef.current) clearTimeout(ttsPauseTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Request Microphone access
  const ensureMicrophonePermission = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        setMicPermissionState('granted');
        return true;
      } catch (err) {
        console.warn('[MockExamView] Microphone access denied or unavailable:', err);
        setMicPermissionState('denied');
        return false;
      }
    }
    return false;
  };

  const startTranscriptionReconnect = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !isCandidateRecordingRef.current) return;
    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        let currentSession = '';
        for (let i = 0; i < event.results.length; i++) {
          currentSession += event.results[i][0].transcript + ' ';
        }
        const full = (persistentTranscriptRef.current + ' ' + currentSession).trim();
        transcriptAccumulatorRef.current = full;
        setLiveTranscript(full);
      };
      rec.onerror = (e) => console.warn('[MockExamView] Reconnected recognizer note:', e);
      rec.onend = () => {
        persistentTranscriptRef.current = transcriptAccumulatorRef.current;
        if (isCandidateRecordingRef.current) {
          setTimeout(() => {
            if (isCandidateRecordingRef.current) startTranscriptionReconnect();
          }, 80);
        }
      };
      rec.start();
      recognitionRef.current = rec;
    } catch (e) {
      console.warn('[MockExamView] Reconnect failed:', e);
    }
  };

  const startTranscription = async () => {
    transcriptAccumulatorRef.current = '';
    persistentTranscriptRef.current = '';
    setLiveTranscript('');
    setManualTextFallback('');
    isCandidateRecordingRef.current = true;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
          recognitionRef.current = null;
        }

        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event) => {
          let currentSession = '';
          for (let i = 0; i < event.results.length; i++) {
            currentSession += event.results[i][0].transcript + ' ';
          }
          const full = (persistentTranscriptRef.current + ' ' + currentSession).trim();
          transcriptAccumulatorRef.current = full;
          setLiveTranscript(full);
        };

        rec.onerror = (err) => {
          console.warn('[MockExamView] Speech recognition error:', err);
        };

        rec.onend = () => {
          persistentTranscriptRef.current = transcriptAccumulatorRef.current;
          // Auto-reconnect on thought pauses while candidate recording is active
          if (isCandidateRecordingRef.current) {
            setTimeout(() => {
              if (isCandidateRecordingRef.current) {
                try {
                  rec.start();
                } catch {
                  startTranscriptionReconnect();
                }
              }
            }, 80);
          }
        };

        rec.start();
        recognitionRef.current = rec;
      } catch (err) {
        console.warn('[MockExamView] Web Speech API initialization error:', err);
      }
    }

    // Ensure audio stream is live
    if (!mediaStreamRef.current) {
      await ensureMicrophonePermission();
    }
  };

  const stopTranscriptionAndGet = () => {
    isCandidateRecordingRef.current = false;
    let captured = (transcriptAccumulatorRef.current || persistentTranscriptRef.current || '').trim();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    // If candidate typed a manual fallback, combine or prioritize it
    if (manualTextFallback.trim()) {
      captured = captured ? `${captured} ${manualTextFallback.trim()}` : manualTextFallback.trim();
    }

    transcriptAccumulatorRef.current = '';
    persistentTranscriptRef.current = '';
    setLiveTranscript('');
    setManualTextFallback('');
    setShowManualInput(false);
    return captured;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // CANDIDATE TIMER EFFECT
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isCandidateRecording) {
      timerRef.current = setInterval(() => {
        setSpeechSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isCandidateRecording]);

  // ─────────────────────────────────────────────────────────────────────────────
  // PART 2 PREPARATION TIMER (1 MINUTE)
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (examStage === 'part2_prep' && prepSeconds > 0) {
      prepTimerRef.current = setInterval(() => {
        setPrepSeconds((prev) => prev - 1);
      }, 1000);
    } else if (examStage === 'part2_prep' && prepSeconds === 0) {
      clearInterval(prepTimerRef.current);
      startPart2Speaking();
    }
    return () => clearInterval(prepTimerRef.current);
  }, [examStage, prepSeconds]);

  // ─────────────────────────────────────────────────────────────────────────────
  // ROBUST EXAMINER TTS WITH BRITISH FEMALE VOICE & NATURAL THOUGHT PAUSES
  // ─────────────────────────────────────────────────────────────────────────────
  const speak = useCallback(
    (text, onComplete) => {
      if (ttsTimeoutRef.current) {
        clearTimeout(ttsTimeoutRef.current);
        ttsTimeoutRef.current = null;
      }
      if (ttsPauseTimerRef.current) {
        clearTimeout(ttsPauseTimerRef.current);
        ttsPauseTimerRef.current = null;
      }

      if (ttsMuted || !('speechSynthesis' in window) || !text) {
        setIsExaminerSpeaking(false);
        if (onComplete) onComplete();
        return;
      }

      window.speechSynthesis.cancel();

      const voices = window.speechSynthesis.getVoices();
      const examinerVoice = findExaminerVoice(voices, effectivePersona?.id || 'evelyn');
      const rate = effectivePersona?.rate || 0.90;
      const pitch = effectivePersona?.pitch || 0.91;

      let hasCompleted = false;

      const finishSpeaking = () => {
        if (hasCompleted) return;
        hasCompleted = true;
        if (ttsTimeoutRef.current) {
          clearTimeout(ttsTimeoutRef.current);
          ttsTimeoutRef.current = null;
        }
        if (ttsPauseTimerRef.current) {
          clearTimeout(ttsPauseTimerRef.current);
          ttsPauseTimerRef.current = null;
        }
        setIsExaminerSpeaking(false);
        if (onComplete) onComplete();
      };

      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = rate;
      utt.pitch = pitch;
      if (examinerVoice) {
        utt.voice = examinerVoice;
        utt.lang = examinerVoice.lang || 'en-GB';
      } else {
        utt.lang = 'en-GB';
      }

      utt.onstart = () => {
        setIsExaminerSpeaking(true);
      };

      utt.onend = () => {
        finishSpeaking();
      };

      utt.onerror = (e) => {
        console.warn('[MockExamView] TTS error:', e);
        finishSpeaking();
      };

      // Fail-safe timeout proportional to text length
      const words = text.split(/\s+/).length;
      const safetyMs = Math.max(5000, words * 850);
      ttsTimeoutRef.current = setTimeout(() => {
        finishSpeaking();
      }, safetyMs);

      try {
        window.speechSynthesis.speak(utt);
      } catch (err) {
        console.warn('[MockExamView] TTS speak failed:', err);
        finishSpeaking();
      }
    },
    [ttsMuted, effectivePersona]
  );

  const stopExaminerSpeakingNow = () => {
    if (ttsTimeoutRef.current) clearTimeout(ttsTimeoutRef.current);
    if (ttsPauseTimerRef.current) clearTimeout(ttsPauseTimerRef.current);
    window.speechSynthesis?.cancel();
    setIsExaminerSpeaking(false);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // EXAM PROGRESSION LOGIC (WITH AUTOMATIC CONVERSATIONAL TURN-TAKING)
  // ─────────────────────────────────────────────────────────────────────────────
  // Enter examination room into 3D scene without automatically starting audio/questions
  const handleEnterExamRoom = async () => {
    if (remainingMocks <= 0) {
      if (onOpenFeatureLock) {
        onOpenFeatureLock({
          ...LOCKED_FEATURE_DETAILS['mock-quota'],
          isExhausted: true,
          remainingCount: 0,
          allowanceUnit: 'mock exams',
          resetDate: entitlements?.resetDate,
        });
      } else if (onOpenPlans) {
        onOpenPlans('Full Mock Exam');
      }
      return;
    }

    try {
      const token = await getAuthIdToken();
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };
      const res = await fetch('/api/mock-session/start', { method: 'POST', headers });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (errData.error === 'quota_exceeded') {
          if (onOpenFeatureLock) {
            onOpenFeatureLock({
              ...LOCKED_FEATURE_DETAILS['mock-quota'],
              isExhausted: true,
              remainingCount: 0,
              allowanceUnit: 'mock exams',
              resetDate: entitlements?.resetDate,
            });
          } else if (onOpenPlans) {
            onOpenPlans('Full Mock Exam');
          }
          return;
        }
        console.warn('Mock session start non-quota note:', errData);
      } else {
        const data = await res.json();
        mockSessionIdRef.current = data.sessionId;
      }
    } catch (e) {
      console.warn('Mock session start note:', e);
    }

    await ensureMicrophonePermission();
    part1TranscriptsRef.current = [];
    part2TranscriptRef.current = '';
    part3TranscriptsRef.current = [];
    part1DurationsRef.current = [];
    part2DurationRef.current = 0;
    part3DurationsRef.current = [];
    setMockScore(null);
    setSpeechSeconds(0);
    setCurrentQuestionIndex(0);
    setIsExamStarted(false);
    setIsExaminerSpeaking(false);
    setIsCandidateRecording(false);
    setExamStage('part1');
  };

  // Explicit start triggered by candidate via "Start the Exam" button
  const handleStartExam = async () => {
    await ensureMicrophonePermission();
    setIsExamStarted(true);

    // Examiner asks question aloud, then microphone AUTOMATICALLY opens for candidate!
    speak(activeSet.part1Questions[0], () => {
      handleStartCandidateAnswer();
    });
  };

  const handleStartCandidateAnswer = () => {
    stopExaminerSpeakingNow();
    setSpeechSeconds(0);
    setIsCandidateRecording(true);
    startTranscription();
  };

  const handleFinishPart1Answer = () => {
    const transcript = stopTranscriptionAndGet();
    part1TranscriptsRef.current.push(transcript);
    part1DurationsRef.current.push(speechSeconds);
    setIsCandidateRecording(false);
    setSpeechSeconds(0);

    const nextIdx = currentQuestionIndex + 1;
    if (nextIdx < activeSet.part1Questions.length) {
      setCurrentQuestionIndex(nextIdx);
      // Examiner automatically asks next question, then opens mic for candidate
      speak(activeSet.part1Questions[nextIdx], () => {
        handleStartCandidateAnswer();
      });
    } else {
      // Transition to Part 2 with fail-safe navigation
      setExamStage('part2_prep');
      setPrepSeconds(60);
      setCurrentQuestionIndex(0);
      speak(
        "Thank you. Now I am going to give you a topic and I would like you to talk about it for one to two minutes. " +
          "Before you talk, you have one minute to think about what you are going to say. You can make some notes if you wish. " +
          "Here is your topic."
      );
    }
  };

  const startPart2Speaking = () => {
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    stopExaminerSpeakingNow();
    setExamStage('part2_speak');
    setSpeechSeconds(0);

    speak(
      "All right. Remember you have one to two minutes for this. I will tell you when the time is up. Please begin speaking now.",
      () => {
        handleStartCandidateAnswer();
      }
    );
  };

  const handleFinishPart2 = () => {
    const transcript = stopTranscriptionAndGet();
    part2TranscriptRef.current = transcript;
    part2DurationRef.current = speechSeconds;
    setIsCandidateRecording(false);
    setSpeechSeconds(0);

    // Transition to Part 3
    setExamStage('part3');
    setCurrentQuestionIndex(0);
    speak(
      "Thank you very much. We have been discussing this topic. Now I would like to ask you some more general questions related to this.",
      () => {
        speak(activeSet.part3Questions[0], () => {
          handleStartCandidateAnswer();
        });
      }
    );
  };

  const handleFinishPart3Answer = () => {
    const transcript = stopTranscriptionAndGet();
    part3TranscriptsRef.current.push(transcript);
    part3DurationsRef.current.push(speechSeconds);
    setIsCandidateRecording(false);
    setSpeechSeconds(0);

    const nextIdx = currentQuestionIndex + 1;
    if (nextIdx < activeSet.part3Questions.length) {
      setCurrentQuestionIndex(nextIdx);
      speak(activeSet.part3Questions[nextIdx], () => {
        handleStartCandidateAnswer();
      });
    } else {
      speak('Thank you very much. That concludes the IELTS Speaking test.', () => {
        calculateFinalScore();
      });
    }
  };

  const calculateFinalScore = () => {
    stopExaminerSpeakingNow();
    setIsCalculating(true);
    setExamStage('calculating');

    setTimeout(() => {
      const p1Text = part1TranscriptsRef.current.filter(Boolean).join(' ').trim();
      const p2Text = (part2TranscriptRef.current || '').trim();
      const p3Text = part3TranscriptsRef.current.filter(Boolean).join(' ').trim();
      const combinedVerbatim = [p1Text, p2Text, p3Text].filter(Boolean).join('\n\n');
      setCandidateVerbatimTranscript(combinedVerbatim);

      const p1Duration = part1DurationsRef.current.reduce((a, b) => a + b, 0);
      const p2Duration = part2DurationRef.current || 0;
      const p3Duration = part3DurationsRef.current.reduce((a, b) => a + b, 0);

      const parts = [
        {
          transcript: p1Text,
          durationSeconds: p1Duration > 0 ? p1Duration : null,
          section: 'Part 1',
          topicTitle: activeSet.part1Topic || activeSet.part1Questions[0],
          questionText: activeSet.part1Questions.join('. '),
        },
        {
          transcript: p2Text,
          durationSeconds: p2Duration > 0 ? p2Duration : null,
          section: 'Part 2',
          topicTitle: activeSet.part2CueCard.title,
          questionText: `${activeSet.part2CueCard.title}. ${(activeSet.part2CueCard.bullets || []).join('. ')}`,
        },
        {
          transcript: p3Text,
          durationSeconds: p3Duration > 0 ? p3Duration : null,
          section: 'Part 3',
          topicTitle: activeSet.part3Questions[0],
          questionText: activeSet.part3Questions.join('. '),
        },
      ];

      const result = aggregateMockExamScore(parts);
      result.candidateVerbatimTranscript = combinedVerbatim;
      result.capturedTranscript = combinedVerbatim;
      setMockScore(result);
      setIsCalculating(false);
      setExamStage('results');

      const finalBand = result.provisionalBand || result.overallBand;
      if (finalBand && parseFloat(finalBand) >= 6.5) {
        confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
      }

      if (onSessionComplete) onSessionComplete({ 
        overallBand: result.overallBand || null,
        provisionalBand: result.provisionalBand || null,
        criteria: result.criteria, 
        section: 'Full Mock Exam' 
      });

      if (mockSessionIdRef.current) {
        getAuthIdToken().then((token) => {
          fetch('/api/mock-session/complete', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ sessionId: mockSessionIdRef.current }),
          }).finally(() => {
            if (onRefreshEntitlements) onRefreshEntitlements();
          });
        });
      }
    }, 2200);
  };

  const handleForceEndAndScore = () => {
    if (!window.confirm('Do you want to end the exam early? Feedback and band scores will be calculated based on what you have spoken so far.')) {
      return;
    }

    // Capture currently spoken speech if candidate is currently answering
    if (isCandidateRecording) {
      const transcript = stopTranscriptionAndGet();
      if (transcript) {
        if (examStage === 'part1') {
          part1TranscriptsRef.current.push(transcript);
          part1DurationsRef.current.push(speechSeconds > 0 ? speechSeconds : 0);
        } else if (examStage === 'part2_speak') {
          part2TranscriptRef.current = transcript;
          part2DurationRef.current = speechSeconds > 0 ? speechSeconds : 0;
        } else if (examStage === 'part3') {
          part3TranscriptsRef.current.push(transcript);
          part3DurationsRef.current.push(speechSeconds > 0 ? speechSeconds : 0);
        }
      }
    }

    // Clear timers and stop speech
    if (timerRef.current) clearInterval(timerRef.current);
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    stopExaminerSpeakingNow();
    setIsCandidateRecording(false);
    setIsExamStarted(false);
    setSpeechSeconds(0);
    setIsZoomed(false);

    // Compute score & feedback debrief
    calculateFinalScore();
  };

  const handleCancelExam = () => {
    if (!window.confirm('Are you sure you want to cancel the exam? This will stop the session immediately and return to the lobby without generating a score.')) {
      return;
    }

    if (mockSessionIdRef.current) {
      getAuthIdToken().then((token) => {
        fetch('/api/mock-session/cancel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ sessionId: mockSessionIdRef.current }),
        }).finally(() => {
          if (onRefreshEntitlements) onRefreshEntitlements();
        });
      });
    }

    // Stop examiner audio
    stopExaminerSpeakingNow();

    // Abort speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    transcriptAccumulatorRef.current = '';
    setLiveTranscript('');
    setManualTextFallback('');

    // Stop media stream tracks
    if (mediaStreamRef.current) {
      try { mediaStreamRef.current.getTracks().forEach(t => t.stop()); } catch (e) {}
      mediaStreamRef.current = null;
    }

    // Clear timers
    if (timerRef.current) clearInterval(timerRef.current);
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);

    // Reset session states
    setIsCandidateRecording(false);
    setIsExaminerSpeaking(false);
    setIsExamStarted(false);
    setSpeechSeconds(0);
    setPrepSeconds(60);
    setCurrentQuestionIndex(0);
    setIsZoomed(false);

    // Clear stored transcripts
    part1TranscriptsRef.current = [];
    part1DurationsRef.current = [];
    part2TranscriptRef.current = '';
    part2DurationRef.current = 0;
    part3TranscriptsRef.current = [];
    part3DurationsRef.current = [];

    // Cleanly return to lobby
    setExamStage('lobby');
  };

  const formatTimer = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const handleSaveDebrief = () => {
    if (!mockScore || !onSaveNote) return;
    onSaveNote({
      id: 'mock_' + Date.now(),
      topic: `Full Mock Exam — ${activeSet.theme}`,
      type: 'Mock Exam Debrief',
      text: [
        `Overall Band: ${mockScore.provisionalBand || mockScore.overallBand || '—'} (${mockScore.bandLabel})`,
        `FC: ${mockScore.criteria.fc} | LR: ${mockScore.criteria.lr} | GRA: ${mockScore.criteria.gra} | PR: ${mockScore.criteria.pr}`,
        '',
        'Strengths: ' + (mockScore.examinerNotes?.strengths?.slice(0, 2).join(' | ') || 'Good fluency effort'),
        'Improvements: ' + (mockScore.examinerNotes?.weaknesses?.slice(0, 2).join(' | ') || 'Expand cohesive structures'),
      ].join('\n'),
      meaning: `Assessed on: ${activeSet.theme}`,
      example: mockScore.examinerNotes?.strengths?.[0] || '',
      savedAt: new Date().toLocaleDateString(),
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: LOBBY
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'lobby') {
    return (
      <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '5rem', maxWidth: '780px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-rose)' }}>
              <ShieldAlert size={13} /> Official IELTS Simulation
            </span>
            <span className="glass-badge">11 – 14 Minutes</span>
            {remainingMocks > 0 ? (
              <span className="glass-badge" style={{ color: 'var(--accent-emerald)' }}>
                <Sparkles size={13} /> {language === 'uz' ? `${remainingMocks} ta mock imtihon qoldi` : `${remainingMocks} mock exam${remainingMocks === 1 ? '' : 's'} remaining`}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onOpenFeatureLock ? onOpenFeatureLock({
                  ...LOCKED_FEATURE_DETAILS['mock-quota'],
                  isExhausted: true,
                  remainingCount: 0,
                  allowanceUnit: 'mock exams',
                  resetDate: entitlements?.resetDate
                }) : onOpenPlans?.('plus')}
                className="glass-badge"
                style={{
                  color: 'var(--accent-amber)',
                  borderColor: 'rgba(245, 158, 11, 0.45)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Click to view reset date and plan allowance options"
              >
                <Lock size={12} /> {t('mockExam.exhaustedMockAlert', { date: resetDateStr })}
              </button>
            )}
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            {t('mockExam.title')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: '580px', margin: '0.6rem auto 0', lineHeight: 1.6 }}>
            {t('mockExam.subtitle')}
          </p>
        </div>

        {/* Examiner Persona Card */}
        <div
          className="glass-panel"
          style={{
            padding: '1.5rem',
            marginBottom: '1.5rem',
            display: 'flex',
            gap: '1.25rem',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(56,189,248,0.35)',
              border: '2px solid rgba(255,255,255,0.2)',
              flexShrink: 0,
            }}
          >
            <UserCheck size={34} color="#fff" />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.4rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  Examiner: {effectivePersona.name}
                </h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  {effectivePersona.role} · Accredited IELTS Assessor
                </p>
              </div>

              {onOpenPersona && (
                <button
                  type="button"
                  onClick={onOpenPersona}
                  className="glass-button"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem', color: 'var(--accent-purple)' }}
                >
                  🎭 Switch Examiner Persona
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <span className="glass-badge">Part 1: 4–5 min</span>
              <span className="glass-badge">Part 2: 3–4 min (1 min prep)</span>
              <span className="glass-badge">Part 3: 4–5 min</span>
            </div>

            {/* 3D Model Preferences & Lab Link */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '0.85rem',
                paddingTop: '0.85rem',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={handleToggle3DAvatar}
                  className="glass-button"
                  style={{
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.72rem',
                    borderColor: use3DAvatar ? 'var(--accent-purple)' : 'rgba(255,255,255,0.15)',
                    background: use3DAvatar ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.05)',
                    color: use3DAvatar ? '#d8c7fc' : 'var(--text-sub)',
                  }}
                >
                  <Sparkles size={12} />
                  <span>3D Avatar: {use3DAvatar ? 'Enabled (Evelyn 3D Rig)' : 'Disabled (2D Portrait)'}</span>
                </button>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {use3DAvatar ? 'Animated Rocketbox character in room' : 'Standard 2D badge fallback'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Exam Set Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
            Choose Exam Theme:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {MOCK_EXAM_SETS.map((set, i) => (
              <button
                key={set.id}
                type="button"
                onClick={() => setSelectedSetIndex(i)}
                className="glass-button"
                style={{
                  padding: '1rem',
                  textAlign: 'left',
                  borderColor: selectedSetIndex === i ? 'var(--accent-cyan)' : undefined,
                  background: selectedSetIndex === i ? 'rgba(56,189,248,0.12)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  Set {i + 1}
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                  {set.theme}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Format Overview */}
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.07)' }}>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
            Test Progression Breakdown
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { part: 'Part 1', desc: 'Introduction & General Questions (4 questions on familiar personal topics)', color: 'var(--accent-cyan)' },
              { part: 'Part 2', desc: 'Candidate Long Turn (1 minute prep with scratchpad + 1–2 minutes speaking)', color: 'var(--accent-amber)' },
              { part: 'Part 3', desc: 'Two-Way Discussion (3 analytical, abstract questions developing the theme)', color: 'var(--accent-purple)' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: item.color, minWidth: '55px' }}>{item.part}</span>
                <span style={{ fontSize: '0.825rem', color: 'var(--text-sub)', lineHeight: 1.45 }}>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Enter Exam Room Button */}
        {remainingMocks > 0 ? (
          <button
            onClick={handleEnterExamRoom}
            className="glass-button glass-button-primary"
            style={{
              width: '100%',
              padding: '1.1rem 2rem',
              fontSize: '1.1rem',
              borderRadius: '1rem',
              justifyContent: 'center',
              boxShadow: '0 8px 30px rgba(56,189,248,0.25)',
            }}
          >
            <Play size={20} />
            <span>{t('mockExam.startExam')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleEnterExamRoom}
            className="glass-button"
            style={{
              width: '100%',
              padding: '1.1rem 2rem',
              fontSize: '1rem',
              fontWeight: 800,
              borderRadius: '1rem',
              justifyContent: 'center',
              borderColor: 'rgba(245, 158, 11, 0.45)',
              background: 'rgba(245, 158, 11, 0.1)',
              color: 'var(--accent-amber)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem'
            }}
          >
            <Lock size={18} />
            <span>{t('mockExam.exhaustedMockAlert', { date: resetDateStr })}</span>
          </button>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: PART 1
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'part1') {
    return (
      <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '5rem', maxWidth: '780px', margin: '0 auto' }}>
        {/* Top Breadcrumb & Timer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
              Part 1 · Introduction
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {isExamStarted ? `Question ${currentQuestionIndex + 1} of ${activeSet.part1Questions.length}` : 'Ready to Start'}
            </span>
          </div>

          <span className="glass-badge" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Official IELTS Simulation · 4–5 min
          </span>
        </div>

        {/* Progress bar */}
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.25rem' }}>
          {activeSet.part1Questions.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '99px',
                background: (isExamStarted && i <= currentQuestionIndex) ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        {/* The Integrated Examiner Stage (3D Character + Embedded HUD with Questions and Controls) */}
        <ExaminerStage
          effectivePersona={effectivePersona}
          avatarSessionState={avatarSessionState}
          use3DAvatar={use3DAvatar}
          onToggle3DAvatar={handleToggle3DAvatar}
          ttsMuted={ttsMuted}
          onToggleTtsMuted={() => setTtsMuted((prev) => !prev)}
          currentQuestionText={isExamStarted ? activeSet.part1Questions[currentQuestionIndex] : null}
          partTitle="Part 1 · Introduction"
          isExamStarted={isExamStarted}
          onStartExam={handleStartExam}
          onStartCandidateAnswer={handleStartCandidateAnswer}
          onFinishAnswer={handleFinishPart1Answer}
          isLastQuestion={false}
          speechSeconds={speechSeconds}
          formatTimer={formatTimer}
          onRepeatQuestion={() => speak(activeSet.part1Questions[currentQuestionIndex], () => handleStartCandidateAnswer())}
          isZoomed={isZoomed}
          onToggleZoom={() => setIsZoomed((prev) => !prev)}
          onForceEndAndScore={handleForceEndAndScore}
          onCancelExam={handleCancelExam}
          liveTranscript={liveTranscript}
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: PART 2 PREPARATION (1 MINUTE)
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'part2_prep') {
    return (
      <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '5rem', maxWidth: '780px', margin: '0 auto' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="glass-badge" style={{ color: 'var(--accent-amber)' }}>
            Part 2 · Preparation Time (1 Minute)
          </span>
          <div
            style={{
              fontSize: '1.4rem',
              fontWeight: 900,
              color: prepSeconds <= 15 ? 'var(--accent-rose)' : 'var(--accent-amber)',
              fontFamily: "'Outfit', monospace",
            }}
          >
            {prepSeconds}s remaining
          </div>
        </div>

        {/* Prep Progress Bar */}
        <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', marginBottom: '1.25rem', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${(prepSeconds / 60) * 100}%`,
              background: prepSeconds <= 15 ? 'var(--accent-rose)' : 'var(--accent-amber)',
              borderRadius: '99px',
              transition: 'width 1s linear, background 0.5s',
            }}
          />
        </div>

        {/* Examiner Observing with Embedded Countdown HUD */}
        <ExaminerStage
          effectivePersona={effectivePersona}
          avatarSessionState={avatarSessionState}
          use3DAvatar={use3DAvatar}
          onToggle3DAvatar={handleToggle3DAvatar}
          ttsMuted={ttsMuted}
          onToggleTtsMuted={() => setTtsMuted((prev) => !prev)}
          currentQuestionText={null}
          partTitle="Part 2 · Candidate Preparation Time"
          onStartCandidateAnswer={handleStartCandidateAnswer}
          speechSeconds={speechSeconds}
          formatTimer={formatTimer}
          isZoomed={isZoomed}
          onToggleZoom={() => setIsZoomed((prev) => !prev)}
          onForceEndAndScore={handleForceEndAndScore}
          onCancelExam={handleCancelExam}
          customHUD={
            <div
              style={{
                padding: '1rem 1.4rem',
                background: 'linear-gradient(to top, rgba(10, 15, 23, 0.96) 0%, rgba(15, 23, 35, 0.88) 75%, transparent 100%)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-amber)', boxShadow: '0 0 10px currentColor' }} />
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Preparation Time · 1 Minute
                    </span>
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: prepSeconds <= 15 ? 'var(--accent-rose)' : '#fff' }}>
                    {prepSeconds}s remaining · Review Task Card below
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startPart2Speaking}
                  className="glass-button glass-button-primary"
                  style={{ padding: '0.65rem 1.25rem', fontSize: '0.825rem' }}
                >
                  <span>Ready Early → Begin Speech</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Task card preview visible inside 3D HUD */}
              <div style={{ background: 'rgba(251, 191, 36, 0.08)', border: '1px solid rgba(251, 191, 36, 0.25)', borderRadius: '0.5rem', padding: '0.6rem 0.85rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                  Task Card:
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
                  {activeSet.part2CueCard.title}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem 0.75rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
                  {activeSet.part2CueCard.bullets.map((b, i) => (
                    <span key={i}>• {b}</span>
                  ))}
                </div>
              </div>
            </div>
          }
        />

        {/* IELTS Cue Card Task Sheet */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '2px solid var(--accent-amber)',
            borderRadius: '1.25rem',
            padding: '1.75rem',
            marginBottom: '1.25rem',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '0.75rem',
              right: '1.25rem',
              opacity: 0.08,
              fontSize: '5rem',
              fontWeight: 900,
              color: '#fbbf24',
              userSelect: 'none',
              lineHeight: 1,
            }}
          >
            2
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-amber)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.65rem' }}>
            Candidate Task Card · Part 2
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', lineHeight: 1.4, marginBottom: '1.25rem' }}>
            {activeSet.part2CueCard.title}
          </h2>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontStyle: 'italic' }}>
            You should say:
          </div>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-sub)', lineHeight: 1.8, margin: 0 }}>
            {activeSet.part2CueCard.bullets.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        </div>

        {/* Candidate Scratchpad */}
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
            <FileText size={14} />
            Rough Notes Scratchpad (visible during your speech):
          </label>
          <textarea
            className="glass-input"
            rows={3}
            placeholder="Type key vocabulary, dates, key examples to look at while speaking..."
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            style={{ resize: 'none', fontSize: '0.85rem', width: '100%' }}
          />
        </div>

        {/* Start Early Action */}
        <button
          onClick={startPart2Speaking}
          className="glass-button glass-button-primary"
          style={{ width: '100%', padding: '0.95rem', justifyContent: 'center' }}
        >
          <span>Ready Early → Begin 2-Minute Speech</span>
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: PART 2 SPEAKING (1–2 MINUTES)
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'part2_speak') {
    return (
      <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '5rem', maxWidth: '780px', margin: '0 auto' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="glass-badge" style={{ color: 'var(--accent-rose)' }}>
            Part 2 · Individual Long Turn (1–2 Minutes)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Target:</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 900, color: speechSeconds >= 90 ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontFamily: "'Outfit', monospace" }}>
              {formatTimer(speechSeconds)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ 2:00</span>
          </div>
        </div>

        {/* Progress Bar towards 2:00 */}
        <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', marginBottom: '1.25rem', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${Math.min((speechSeconds / 120) * 100, 100)}%`,
              background: speechSeconds >= 105 ? 'var(--accent-emerald)' : 'var(--accent-rose)',
              borderRadius: '99px',
              transition: 'width 1s linear, background 0.5s',
            }}
          />
        </div>

        {/* The Integrated Examiner Stage for Long Turn */}
        <ExaminerStage
          effectivePersona={effectivePersona}
          avatarSessionState={avatarSessionState}
          use3DAvatar={use3DAvatar}
          onToggle3DAvatar={handleToggle3DAvatar}
          ttsMuted={ttsMuted}
          onToggleTtsMuted={() => setTtsMuted((prev) => !prev)}
          currentQuestionText={activeSet.part2CueCard.title}
          cueBullets={activeSet.part2CueCard.bullets}
          partTitle="Part 2 · Individual Long Turn (1–2 min)"
          onStartCandidateAnswer={handleStartCandidateAnswer}
          onFinishAnswer={handleFinishPart2}
          isLastQuestion={false}
          minTimeNote={
            speechSeconds < 60
              ? 'Minimum 1 min required'
              : speechSeconds < 105
              ? '✓ 1 min minimum reached'
              : '★ Excellent duration!'
          }
          speechSeconds={speechSeconds}
          formatTimer={formatTimer}
          isZoomed={isZoomed}
          onToggleZoom={() => setIsZoomed((prev) => !prev)}
          onForceEndAndScore={handleForceEndAndScore}
          onCancelExam={handleCancelExam}
          liveTranscript={liveTranscript}
        />

        {/* Task Card & Notes Displayed Side by Side for Speech Guidance */}
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.25rem', border: '1px solid rgba(251,191,36,0.3)' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--accent-amber)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
            Your Topic:
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '0.65rem' }}>
            {activeSet.part2CueCard.title}
          </h3>
          <ul style={{ paddingLeft: '1.2rem', fontSize: '0.825rem', color: 'var(--text-sub)', lineHeight: 1.6, margin: 0 }}>
            {activeSet.part2CueCard.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>

          {prepNotes && (
            <div style={{ marginTop: '0.85rem', padding: '0.65rem 0.85rem', background: 'rgba(0,0,0,0.35)', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>
                Your Notes:
              </span>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', margin: 0, whiteSpace: 'pre-wrap' }}>
                {prepNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: PART 3
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'part3') {
    return (
      <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '5rem', maxWidth: '780px', margin: '0 auto' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-purple)' }}>
              Part 3 · Two-Way Discussion
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Question {currentQuestionIndex + 1} of {activeSet.part3Questions.length}
            </span>
          </div>

          <span className="glass-badge" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Official IELTS Simulation · 4–5 min
          </span>
        </div>

        {/* Progress bar */}
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.25rem' }}>
          {activeSet.part3Questions.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '99px',
                background: i <= currentQuestionIndex ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        {/* The Integrated Examiner Stage for Part 3 Discussion */}
        <ExaminerStage
          effectivePersona={effectivePersona}
          avatarSessionState={avatarSessionState}
          use3DAvatar={use3DAvatar}
          onToggle3DAvatar={handleToggle3DAvatar}
          ttsMuted={ttsMuted}
          onToggleTtsMuted={() => setTtsMuted((prev) => !prev)}
          currentQuestionText={activeSet.part3Questions[currentQuestionIndex]}
          partTitle="Part 3 · Two-Way Discussion"
          onStartCandidateAnswer={handleStartCandidateAnswer}
          onFinishAnswer={handleFinishPart3Answer}
          isLastQuestion={currentQuestionIndex === activeSet.part3Questions.length - 1}
          speechSeconds={speechSeconds}
          formatTimer={formatTimer}
          onRepeatQuestion={() => speak(activeSet.part3Questions[currentQuestionIndex], () => handleStartCandidateAnswer())}
          isZoomed={isZoomed}
          onToggleZoom={() => setIsZoomed((prev) => !prev)}
          onForceEndAndScore={handleForceEndAndScore}
          onCancelExam={handleCancelExam}
          liveTranscript={liveTranscript}
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: CALCULATING
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'calculating') {
    return (
      <div className="container-max" style={{ maxWidth: '580px', margin: '0 auto', textAlign: 'center', paddingTop: '4rem', paddingBottom: '5rem' }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(56,189,248,0.3), rgba(192,132,252,0.3))',
            border: '2px solid var(--accent-cyan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            boxShadow: '0 0 40px rgba(56,189,248,0.3)',
          }}
        >
          <Sparkles size={38} color="var(--accent-cyan)" className="animate-spin" />
        </div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Exam Complete — Analyzing Performance
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: '440px', margin: '0 auto', lineHeight: 1.6 }}>
          Aggregating your speech data across all parts and assessing transcripts against official IELTS Band Descriptors...
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
          {['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range', 'Pronunciation Delivery'].map((c, i) => (
            <span key={i} className="glass-badge" style={{ fontSize: '0.72rem' }}>
              {c}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: RESULTS & FEEDBACK REPORT
  // ─────────────────────────────────────────────────────────────────────────────
  if (examStage === 'results' && mockScore) {
    return (
      <div className="container-max" style={{ maxWidth: '820px', margin: '0 auto', paddingTop: '2rem', paddingBottom: '5rem', animation: 'fadeIn 0.35s ease-out' }}>
        {/* Results Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-emerald)' }}>
              <Award size={13} /> Official Format Assessment Completed
            </span>
            {!mockScore.sessionComplete && (
              <span className="glass-badge" style={{ color: 'var(--accent-rose)' }}>
                ⚠️ Partial Session
              </span>
            )}
            <span className="glass-badge" style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
              AI Practice Evaluation
            </span>
          </div>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Mock Examination Debrief
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.35rem' }}>
            {user?.name || user?.displayName || 'Candidate'} · Theme: {activeSet.theme}
          </p>
        </div>

        {/* Overall Score Banner */}
        <div
          className="glass-panel"
          style={{
            padding: '1.75rem',
            marginBottom: '1.5rem',
            border: `1.5px solid ${mockScore.provisionalBand ? 'var(--accent-cyan)' : 'var(--accent-amber)'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>
                Overall Practice Band (FC + LR + GRA + PR)
              </div>
              {mockScore.provisionalBand ? (
                <>
                  <div
                    style={{
                      fontSize: '3.5rem',
                      fontWeight: 900,
                      color:
                        parseFloat(mockScore.provisionalBand) >= 7
                          ? 'var(--accent-emerald)'
                          : parseFloat(mockScore.provisionalBand) >= 5.5
                          ? 'var(--accent-cyan)'
                          : 'var(--accent-amber)',
                      lineHeight: 1.05,
                      marginTop: '0.1rem',
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    {mockScore.provisionalBand}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {mockScore.bandLabel} · Practice estimate across all 4 IELTS criteria
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-amber)', marginTop: '0.5rem' }}>
                  {mockScore.hasRealData ? 'Limited speech evidence captured' : 'No speech recorded'}
                </div>
              )}
            </div>

            {/* Per Part Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', textAlign: 'center' }}>
              {[
                { label: 'Part 1', score: mockScore.part1Score, color: 'var(--accent-cyan)' },
                { label: 'Part 2', score: mockScore.part2Score, color: 'var(--accent-amber)' },
                { label: 'Part 3', score: mockScore.part3Score, color: 'var(--accent-purple)' },
              ].map((p, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.04)', padding: '0.75rem 0.65rem', borderRadius: '0.75rem', minWidth: '70px' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.1rem' }}>
                    {p.label}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: p.score && p.score !== '—' ? p.color : 'var(--text-muted)' }}>
                    {p.score || '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Warning if limited speech transcript was recorded */}
        {!mockScore.hasRealData && (
          <div style={{ background: 'rgba(251,191,36,0.08)', border: '1.5px solid rgba(251,191,36,0.35)', borderRadius: '0.85rem', padding: '1.1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
              <AlertTriangle size={18} color="#fbbf24" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <div style={{ fontSize: '0.825rem', color: 'var(--text-sub)', lineHeight: 1.55 }}>
                <strong style={{ color: '#fbbf24' }}>Limited speech captured.</strong> Speak clearly and at length into your microphone for each prompt to get a complete official band evaluation.
              </div>
            </div>
          </div>
        )}

        {/* Detailed Feedback Breakdown via FeedbackReport */}
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 800, marginBottom: '1.1rem', color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Detailed Examiner Criteria Breakdown
          </h3>
          <FeedbackReport
            result={{
              assessmentStatus: mockScore.assessmentStatus || (mockScore.hasRealData ? 'assessable' : 'limited_evidence'),
              provisionalBand: mockScore.provisionalBand,
              provisionalNote: mockScore.provisionalNote,
              candidateVerbatimTranscript: candidateVerbatimTranscript || mockScore.candidateVerbatimTranscript,
              capturedTranscript: candidateVerbatimTranscript || mockScore.capturedTranscript,
              prUnavailableReason: null,
              scores: mockScore.criteria,
              topicRelevance: mockScore.topicRelevance,
              criterionFeedback: mockScore.criterionFeedback || {
                fc: {
                  score: mockScore.criteria.fc,
                  label: 'Fluency & Coherence',
                  color: 'var(--accent-cyan)',
                  bandLabel: `Band ${mockScore.criteria.fc}`,
                  summary: mockScore.examinerNotes?.strengths?.[0] || 'Fluency maintained across practice turns.',
                  positives: mockScore.examinerNotes?.strengths?.slice(0, 2) || [],
                  negatives: mockScore.examinerNotes?.weaknesses?.slice(0, 2) || [],
                },
                lr: {
                  score: mockScore.criteria.lr,
                  label: 'Lexical Resource',
                  color: 'var(--accent-purple)',
                  bandLabel: `Band ${mockScore.criteria.lr}`,
                  summary: 'Vocabulary breadth and topical word choice evaluated across responses.',
                  positives: mockScore.examinerNotes?.strengths?.slice(2, 4) || [],
                  negatives: [],
                },
                gra: {
                  score: mockScore.criteria.gra,
                  label: 'Grammatical Range & Accuracy',
                  color: 'var(--accent-emerald)',
                  bandLabel: `Band ${mockScore.criteria.gra}`,
                  summary: 'Grammatical structures and sentence variety evaluated across questions.',
                  positives: ['Evaluated across mock exam turns'],
                  negatives: [],
                },
                pr: {
                  score: mockScore.criteria.pr,
                  label: 'Pronunciation Delivery',
                  color: 'var(--accent-amber)',
                  bandLabel: `Band ${mockScore.criteria.pr}`,
                  summary: 'Speech cadence, rhythm, and intelligibility evaluated across mock exam answers.',
                  positives: ['Consistent conversational pacing observed throughout session'],
                  negatives: [],
                },
              },
              goodPoints: mockScore.examinerNotes?.strengths || [],
              mistakesAndUpgrades: (mockScore.topIssues || []).map((i) => ({
                category: i.criterion || 'FC',
                issue: i.title || i.issue || '',
                fix: i.action || i.fix || '',
              })),
              priorityActions: mockScore.topIssues || [],
              confirmedCorrections: mockScore.confirmedCorrections || [],
              stats: {
                wordCount: (candidateVerbatimTranscript || mockScore.candidateVerbatimTranscript || '').split(/\s+/).filter(Boolean).length,
                durationSeconds: (part1DurationsRef.current.reduce((a, b) => a + b, 0) + (part2DurationRef.current || 0) + part3DurationsRef.current.reduce((a, b) => a + b, 0)) || null,
                speechRate: 0,
                fillerCount: 0,
              },
            }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {onOpenCertificate && (mockScore.overallBand || mockScore.provisionalBand) && (
            <button
              onClick={() => onOpenCertificate({ ...mockScore, overallBand: mockScore.overallBand || null })}
              className="glass-button"
              style={{
                padding: '0.85rem 1.75rem',
                borderColor: 'rgba(251,191,36,0.45)',
                color: '#fbbf24',
                background: 'rgba(251,191,36,0.1)',
                fontWeight: 700,
              }}
            >
              <Award size={15} />
              <span>📄 View Diagnostic Certificate</span>
            </button>
          )}

          <button
            onClick={handleSaveDebrief}
            className="glass-button glass-button-primary"
            style={{ padding: '0.85rem 1.75rem' }}
          >
            <Bookmark size={15} />
            <span>{savedFeedback ? '✓ Debrief Saved!' : 'Save Debrief to Notes'}</span>
          </button>

          <button
            onClick={() => {
              setExamStage('lobby');
              setIsExamStarted(false);
              setSpeechSeconds(0);
              setPrepSeconds(60);
              setPrepNotes('');
              setMockScore(null);
            }}
            className="glass-button"
            style={{ padding: '0.85rem 1.5rem' }}
          >
            <RotateCcw size={15} />
            <span>Retake Exam</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
