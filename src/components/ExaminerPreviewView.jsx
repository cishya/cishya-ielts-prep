import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import ExaminerAvatarScene from './ExaminerAvatarScene';
import { personas, findPersona } from '../examiner/personas';
import { PreviewVoice } from '../examiner/voice';
import { validateBank, questionsFor, spokenQuestion } from '../examiner/questions';
import defaultKitQuestions from '../examiner/data/questions.json';
import {
  Sparkles,
  Volume2,
  Play,
  Square,
  RotateCcw,
  Camera,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Mic,
  MicOff,
  Headphones,
  FastForward,
  ChevronRight,
  Code,
  UserCheck,
  Maximize2,
  Minimize2,
  Award,
  XCircle,
} from 'lucide-react';

/**
 * ExaminerPreviewView.jsx
 *
 * Immersive 3D IELTS Examiner Laboratory (v2.1).
 *
 * Design:
 * - Real-time conversational suite with questions and controls embedded directly INSIDE
 *   the bottom of the 3D model viewport (HUD lower-third).
 * - Real-life automatic turn-taking:
 *   Examiner speaks question aloud -> finishes -> Microphone activates automatically ->
 *   Candidate answers back immediately -> candidate clicks Done -> Examiner proceeds to next question!
 */
export default function ExaminerPreviewView({ onBackToPractice, onLaunchMockExam }) {
  const [selectedPersonaId, setSelectedPersonaId] = useState('evelyn');
  const [state, setState] = useState('idle'); // 'idle' | 'speaking' | 'listening' | 'preparing'
  const [view, setView] = useState('interview'); // 'interview' | 'closeup'
  const [appearanceMode, setAppearanceMode] = useState('enhanced'); // 'enhanced' | 'baseline'
  const [reducedMotion, setReducedMotion] = useState(false);
  const [force2D, setForce2D] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Exit fullscreen on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isZoomed) {
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomed]);

  // Question bank
  const [bank] = useState(() => {
    try {
      return validateBank(structuredClone(defaultKitQuestions));
    } catch {
      return defaultKitQuestions;
    }
  });

  const [selectedPart, setSelectedPart] = useState(1);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Speech & Conversation state
  const [isExaminerSpeaking, setIsExaminerSpeaking] = useState(false);
  const [isCandidateRecording, setIsCandidateRecording] = useState(false);
  const [speechSeconds, setSpeechSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [recordedResponses, setRecordedResponses] = useState({});

  // Synchronized Intro Audio (Evelyn specific)
  const [recordedAudioEl, setRecordedAudioEl] = useState(null);
  const [visemeCues, setVisemeCues] = useState(null);
  const [isPlayingRecordedIntro, setIsPlayingRecordedIntro] = useState(false);

  // References
  const voiceRef = useRef(new PreviewVoice());
  const audioRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptAccRef = useRef('');
  const timerRef = useRef(null);

  const activeQuestions = questionsFor(bank, selectedPart, selectedTopic);
  const currentQuestion = activeQuestions[currentQuestionIndex % (activeQuestions.length || 1)] || null;
  const availableTopics = [...new Set(questionsFor(bank, selectedPart).map((q) => q.topic))];
  const activePersona = findPersona(selectedPersonaId);

  // ─────────────────────────────────────────────────────────────────────────────
  // SPEECH RECOGNITION SETUP
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event) => {
          let str = '';
          for (let i = 0; i < event.results.length; i++) {
            str += event.results[i][0].transcript + ' ';
          }
          const cleaned = str.trim();
          transcriptAccRef.current = cleaned;
          setLiveTranscript(cleaned);
        };

        rec.onerror = (e) => {
          console.warn('[ExaminerPreviewView] Speech recognition note:', e);
        };

        recognitionRef.current = rec;
      } catch (err) {
        console.warn('[ExaminerPreviewView] SpeechRecognition init error:', err);
      }
    }

    return () => {
      stopAllSpeechAndRecording();
    };
  }, []);

  // Timer for candidate recording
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

  // Stop everything safely
  const stopAllSpeechAndRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    voiceRef.current.cancel();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    setIsExaminerSpeaking(false);
    setIsPlayingRecordedIntro(false);
    setIsCandidateRecording(false);
    setRecordedAudioEl(null);
    setVisemeCues(null);
    setState('idle');
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // AUTOMATIC TURN-TAKING CONVERSATIONAL ENGINE
  // ─────────────────────────────────────────────────────────────────────────────

  // 1. Candidate starts speaking (Automatic or manual trigger)
  const handleStartCandidateRecording = useCallback(() => {
    stopAllSpeechAndRecording();

    setState('listening');
    setIsCandidateRecording(true);
    setSpeechSeconds(0);
    setLiveTranscript('');
    transcriptAccRef.current = '';

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // Recognition might already be running
      }
    }
  }, [stopAllSpeechAndRecording]);

  // 2. Candidate finishes answering -> advance conversation to next question
  const handleFinishCandidateAnswer = (advanceImmediately = true) => {
    const finalAnswer = transcriptAccRef.current.trim();
    if (currentQuestion) {
      setRecordedResponses((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          text: finalAnswer,
          duration: speechSeconds,
        },
      }));
    }

    stopAllSpeechAndRecording();

    if (advanceImmediately) {
      const nextIdx = (currentQuestionIndex + 1) % activeQuestions.length;
      setCurrentQuestionIndex(nextIdx);

      // Automatically ask the next question after brief natural pause
      setTimeout(() => {
        handleAskQuestion(nextIdx);
      }, 600);
    } else {
      setState('idle');
    }
  };

  // 3. Examiner asks question aloud, then AUTOMATICALLY triggers candidate answering
  const handleAskQuestion = (questionIdxToUse = currentQuestionIndex) => {
    stopAllSpeechAndRecording();

    const q = activeQuestions[questionIdxToUse % activeQuestions.length];
    if (!q) return;

    setState('speaking');
    setIsExaminerSpeaking(true);

    const questionText = spokenQuestion(q);

    voiceRef.current
      .speak(questionText, {
        rate: activePersona.rate || 0.95,
      })
      .then((completed) => {
        setIsExaminerSpeaking(false);

        // REAL-LIFE BEHAVIOR:
        // As soon as the examiner finishes speaking, microphone activates automatically!
        if (completed !== false) {
          handleStartCandidateRecording();
        } else {
          setState('idle');
        }
      })
      .catch(() => {
        setIsExaminerSpeaking(false);
        setState('idle');
      });
  };

  // 4. Play Synchronized Evelyn Introduction (High-Fidelity Rhubarb visemes)
  const handlePlayRecordedIntroduction = async () => {
    stopAllSpeechAndRecording();

    const basePath = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
    const cleanBase = basePath.endsWith('/') ? basePath : basePath + '/';
    const manifestUrl = `${cleanBase}audio/evelyn-introduction.json`;

    try {
      const res = await fetch(manifestUrl);
      if (!res.ok) throw new Error('Could not fetch synchronized cue manifest.');
      const data = await res.json();

      const audioUrl = `${cleanBase}${data.audioUrl.replace(/^\//, '')}`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      setRecordedAudioEl(audio);
      setVisemeCues(data.visemeCues);
      setIsPlayingRecordedIntro(true);
      setIsExaminerSpeaking(true);
      setState('speaking');

      audio.onended = () => {
        setIsPlayingRecordedIntro(false);
        setIsExaminerSpeaking(false);
        setRecordedAudioEl(null);
        setVisemeCues(null);

        // Seamless transition: candidate answers introduction!
        handleStartCandidateRecording();
      };

      audio.onerror = () => {
        stopAllSpeechAndRecording();
      };

      await audio.play();
    } catch (err) {
      console.warn('[ExaminerPreviewView] Recorded introduction error:', err);
      stopAllSpeechAndRecording();
    }
  };

  // Switch persona cleanly
  const handleSelectPersona = (id) => {
    stopAllSpeechAndRecording();
    setSelectedPersonaId(id);
    setCurrentQuestionIndex(0);
  };

  const formatTimer = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // INTERACTIVE HUD OVERLAY (RENDERED DIRECTLY INSIDE THE 3D VIEWPORT AT BOTTOM)
  // ─────────────────────────────────────────────────────────────────────────────
  const renderHUDInside3DViewport = (
    <div
      style={{
        padding: '1.25rem 1.5rem',
        background: 'linear-gradient(to top, rgba(10, 15, 23, 0.96) 0%, rgba(15, 23, 35, 0.85) 75%, transparent 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
      }}
    >
      {/* ── Subtitle Card: Live Question / Status ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background:
                  isExaminerSpeaking
                    ? 'var(--accent-cyan)'
                    : isCandidateRecording
                    ? 'var(--accent-emerald)'
                    : '#94a3b8',
                boxShadow: '0 0 10px currentColor',
              }}
            />
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                color: isExaminerSpeaking ? 'var(--accent-cyan)' : isCandidateRecording ? 'var(--accent-emerald)' : 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {isExaminerSpeaking
                ? `${activePersona.name} Speaking...`
                : isCandidateRecording
                ? 'Your Turn · Candidate Answering'
                : `${activePersona.name} · Part ${selectedPart} Question`}
            </span>

            {isCandidateRecording && (
              <span className="glass-badge" style={{ fontSize: '0.68rem', color: 'var(--accent-emerald)', padding: '0.15rem 0.45rem' }}>
                🎙️ Live ({formatTimer(speechSeconds)})
              </span>
            )}
          </div>

          {/* Current Question Text (Prominent Subtitle) */}
          <div
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: '#fff',
              lineHeight: 1.45,
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            }}
          >
            "{currentQuestion ? currentQuestion.text : 'Select a question to begin.'}"
          </div>

          {/* Microphone Live Indicator (zero text transcript clutter) */}
          {isCandidateRecording && (
            <div
              style={{
                marginTop: '0.55rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.28rem 0.75rem',
                background: 'rgba(16,185,129,0.12)',
                borderRadius: '99px',
                border: '1px solid rgba(52,211,153,0.3)',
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
              <span style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                Microphone active · Speak your answer aloud naturally
              </span>
            </div>
          )}
        </div>

        {/* ── Action Buttons inside the 3D HUD ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {/* STATE 1: Examiner is asking the question */}
          {isExaminerSpeaking && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '24px', marginRight: '0.4rem' }}>
                {[0, 0.15, 0.3, 0.45].map((d, i) => (
                  <span
                    key={i}
                    className="sound-wave-bar"
                    style={{ animationDelay: `${d}s`, height: `${12 + (i % 2) * 8}px`, width: '3px', background: 'var(--accent-cyan)' }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleStartCandidateRecording}
                className="glass-button"
                style={{ padding: '0.55rem 1rem', fontSize: '0.8rem', color: 'var(--accent-amber)', borderColor: 'rgba(251,191,36,0.4)' }}
                title="Skip examiner speech and start answering immediately"
              >
                <FastForward size={14} />
                <span>Answer Now →</span>
              </button>
            </>
          )}

          {/* STATE 2: Candidate is actively answering (Mic is Live) */}
          {isCandidateRecording && (
            <>
              <button
                type="button"
                onClick={() => handleFinishCandidateAnswer(true)}
                className="glass-button glass-button-primary"
                style={{
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.85rem',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  borderColor: '#34d399',
                  boxShadow: '0 0 20px rgba(16,185,129,0.35)',
                }}
              >
                <CheckCircle2 size={16} />
                <span>Done Answering → Next</span>
              </button>
            </>
          )}

          {/* STATE 3: Ready / Idle (Prompt to Ask Question or Play Rhubarb) */}
          {!isExaminerSpeaking && !isCandidateRecording && (
            <>
              {/* Primary Conversational Trigger */}
              <button
                type="button"
                onClick={() => handleAskQuestion()}
                className="glass-button glass-button-primary"
                style={{ padding: '0.65rem 1.35rem', fontSize: '0.85rem' }}
              >
                <Play size={15} />
                <span>Ask Question (Live Dialog)</span>
              </button>

              {/* Special Evelyn Rhubarb Viseme Introduction Audio */}
              {selectedPersonaId === 'evelyn' && (
                <button
                  type="button"
                  onClick={handlePlayRecordedIntroduction}
                  className="glass-button"
                  style={{ padding: '0.65rem 1rem', fontSize: '0.8rem', color: '#d8c7fc', borderColor: 'rgba(168,85,247,0.4)' }}
                  title="Play recorded intro with audio-clocked Rhubarb mouth shapes"
                >
                  <Headphones size={14} />
                  <span>Rhubarb Lip-Sync Intro</span>
                </button>
              )}

              {/* Direct Next Question Navigation */}
              <button
                type="button"
                onClick={() => {
                  stopAllSpeechAndRecording();
                  setCurrentQuestionIndex((p) => p + 1);
                }}
                className="glass-button"
                style={{ padding: '0.65rem 0.95rem', fontSize: '0.8rem' }}
                title="Move to next question"
              >
                <span>Next →</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Bottom Strip: Quick Section & Question Navigation inside HUD (Suppressed in Fullscreen to eliminate banner clutter) ── */}
      {!isZoomed && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            paddingTop: '0.45rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>Section:</span>
            {[1, 2, 3].map((partNum) => (
              <button
                key={partNum}
                type="button"
                onClick={() => {
                  stopAllSpeechAndRecording();
                  setSelectedPart(partNum);
                  setCurrentQuestionIndex(0);
                }}
                style={{
                  background: selectedPart === partNum ? 'rgba(56,189,248,0.25)' : 'rgba(255,255,255,0.06)',
                  border: selectedPart === partNum ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                  color: selectedPart === partNum ? '#fff' : 'var(--text-muted)',
                  borderRadius: '0.35rem',
                  padding: '0.15rem 0.5rem',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Part {partNum}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span>
              Question {currentQuestionIndex + 1} of {activeQuestions.length || 1}
            </span>
            <span style={{ opacity: 0.4 }}>•</span>
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>
              {isCandidateRecording ? '● Auto-Listening to your answer' : 'Automatic Turn-Taking Active'}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '4rem', maxWidth: '1240px', margin: '0 auto' }}>
      {/* ── Top Bar: Suite Branding & Quick Exit ── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-purple)' }}>
              <Sparkles size={12} />
              IELTS Examiner Presence Suite
            </span>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
              Integrated 3D Telepresence HUD
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', margin: 0 }}>
            Interactive Examiner Simulation
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          {onLaunchMockExam && (
            <button
              onClick={onLaunchMockExam}
              className="glass-button glass-button-primary"
              style={{ padding: '0.65rem 1.25rem', fontSize: '0.825rem' }}
            >
              <span>Enter Full Mock Exam</span>
              <ArrowRight size={14} />
            </button>
          )}
          {onBackToPractice && (
            <button
              onClick={onBackToPractice}
              className="glass-button"
              style={{ padding: '0.65rem 1.15rem', fontSize: '0.825rem' }}
            >
              ← Back to Practice
            </button>
          )}
        </div>
      </div>

      {/* ── Persona Selector Bar (Quick Switch Tabs) ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.65rem',
          marginBottom: '1.25rem',
        }}
      >
        {personas.map((p, idx) => {
          const isSelected = p.id === selectedPersonaId;
          const has3DRig = p.id === 'evelyn';
          return (
            <button
              key={p.id}
              onClick={() => handleSelectPersona(p.id)}
              className="glass-button"
              style={{
                padding: '0.75rem 1rem',
                textAlign: 'left',
                borderColor: isSelected ? p.color : 'rgba(255,255,255,0.08)',
                background: isSelected ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.25)',
                boxShadow: isSelected ? `0 0 20px ${p.color}33` : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                transition: 'all 0.2s ease',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: isSelected ? p.color : 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isSelected ? '#10161d' : p.color,
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  flexShrink: 0,
                }}
              >
                0{idx + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <strong style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>
                    {p.name}
                  </strong>
                  {has3DRig && (
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, color: '#d8c7fc', background: 'rgba(168,85,247,0.3)', padding: '0.1rem 0.35rem', borderRadius: '0.3rem' }}>
                      3D
                    </span>
                  )}
                </div>
                <small style={{ fontSize: '0.72rem', color: 'var(--text-sub)', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {p.role}
                </small>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Main Stage Area: 3D Examiner with Embedded Lower-Third HUD ── */}
      {isZoomed && (
        <div
          style={{
            height: '520px',
            marginBottom: '1rem',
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
      )}

      {isZoomed ? (
        createPortal(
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
                onClick={() => setIsZoomed(false)}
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

              {onLaunchMockExam && (
                <button
                  type="button"
                  onClick={() => {
                    setIsZoomed(false);
                    stopAllSpeechAndRecording();
                    onLaunchMockExam();
                  }}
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
                  title="Force end and transition to full exam scoring"
                >
                  <Award size={15} />
                  <span>Force End & Score</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  stopAllSpeechAndRecording();
                  setIsExaminerSpeaking(false);
                  setIsCandidateRecording(false);
                  setState('idle');
                  if (onBackToPractice) {
                    setIsZoomed(false);
                    onBackToPractice();
                  }
                }}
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
                title="Stop exam dialogue immediately"
              >
                <XCircle size={15} />
                <span>Cancel Exam</span>
              </button>
            </div>

            {/* 3D WebGL Avatar Scene with Embedded Overlay Footer */}
            <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <ExaminerAvatarScene
                personaId={selectedPersonaId}
                state={state}
                view={view}
                appearanceMode={appearanceMode}
                reducedMotion={reducedMotion}
                audioElement={recordedAudioEl}
                visemeCues={visemeCues}
                force2DFallback={force2D}
                showControls={false}
                aspectRatio="unset"
                maxHeight="none"
                overlayFooter={renderHUDInside3DViewport}
                isFullscreen={true}
              />
            </div>
          </div>,
          document.body
        )
      ) : (
        <div
          style={{
            position: 'relative',
            borderRadius: '1.25rem',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
          }}
          onDoubleClick={() => setIsZoomed(true)}
          title="Double-click stage to toggle fullscreen zoom"
        >
          {/* Floating Top-Right View Controls inside Stage */}
          <div
            style={{
              position: 'absolute',
              top: '0.85rem',
              right: '0.85rem',
              zIndex: 6,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            {/* Zoom In button */}
            <button
              type="button"
              onClick={() => setIsZoomed(true)}
              className="glass-button"
              style={{
                padding: '0.3rem 0.65rem',
                fontSize: '0.7rem',
                background: 'rgba(15,23,42,0.7)',
                borderColor: 'rgba(255,255,255,0.15)',
                color: '#fff',
                backdropFilter: 'blur(8px)',
              }}
              title="Zoom In to Full Screen"
            >
              <Maximize2 size={12} />
              <span>Zoom In</span>
            </button>

            {selectedPersonaId === 'evelyn' && !force2D && (
              <>
                <button
                  type="button"
                  onClick={() => setView((v) => (v === 'interview' ? 'closeup' : 'interview'))}
                  className="glass-button"
                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.7rem', background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(8px)' }}
                  title="Switch camera view"
                >
                  <Camera size={12} />
                  <span>{view === 'closeup' ? 'Interview (2m)' : 'Close-up (1m)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAppearanceMode((m) => (m === 'enhanced' ? 'baseline' : 'enhanced'))}
                  className="glass-button"
                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.7rem', background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(8px)' }}
                  title="Switch studio soft lighting"
                >
                  <Eye size={12} />
                  <span>{appearanceMode === 'enhanced' ? 'Studio Lights' : 'Baseline'}</span>
                </button>
              </>
            )}

            {selectedPersonaId === 'evelyn' && (
              <button
                type="button"
                onClick={() => setForce2D((p) => !p)}
                className="glass-button"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.7rem', background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(8px)' }}
              >
                <span>{force2D ? 'Switch to 3D' : '2D Portrait'}</span>
              </button>
            )}
          </div>

          {/* 3D WebGL Avatar Scene with Embedded Overlay Footer */}
          <ExaminerAvatarScene
            personaId={selectedPersonaId}
            state={state}
            view={view}
            appearanceMode={appearanceMode}
            reducedMotion={reducedMotion}
            audioElement={recordedAudioEl}
            visemeCues={visemeCues}
            force2DFallback={force2D}
            showControls={false}
            aspectRatio="1.5"
            maxHeight="540px"
            overlayFooter={renderHUDInside3DViewport}
            isFullscreen={false}
          />
        </div>
      )}

      {/* ── Sub-info pill underneath the stage ── */}
      <div
        style={{
          marginTop: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Sparkles size={13} color="var(--accent-purple)" />
          <span>
            <strong>Natural Examiner Flow:</strong> When {activePersona.name} stops speaking, your microphone automatically opens so you can respond immediately.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
            <span>Reduced Motion</span>
          </label>
        </div>
      </div>
    </div>
  );
}
