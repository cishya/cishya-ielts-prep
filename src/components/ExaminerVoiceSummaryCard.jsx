/**
 * ExaminerVoiceSummaryCard.jsx
 * Natural Spoken AI Examiner Summary in English and Uzbek.
 *
 * Implements:
 * 1. Dual language toggle: English (Natural British Examiner) & Uzbek (Tabiiy Ovoz).
 * 2. High-fidelity natural voice delivery using examinerVoiceEngine:
 *    - Online Natural / Neural voice prioritization (Microsoft Natural, Google Neural).
 *    - Spoken number and band normalization (e.g. "Band six point five", "olti yarim ball").
 *    - Sequential clause-by-clause speech with natural human breath pauses (300ms).
 *    - 100% native language purity: all feedback and advice delivered in fluent idiomatic phrasing.
 * 3. Sleek, audio-focused interface:
 *    - Dynamic sound equalizer animations.
 *    - Live topic indicator as the examiner speaks.
 *    - Play, pause, stop, and speed controls.
 *    - No cluttered transcript box of the spoken review.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Headphones,
  CheckCircle2,
  FastForward,
  Radio,
} from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import {
  buildSpokenClauses,
  findBestNaturalVoice,
  NaturalExaminerSpeaker,
  fetchNeuralVoiceAudio,
} from '../utils/examinerVoiceEngine';

export default function ExaminerVoiceSummaryCard({
  evaluation,
  activePrompt,
  capturedTranscript,
}) {
  const { language: appLanguage } = useTranslation();
  const [selectedLang, setSelectedLang] = useState(appLanguage === 'uz' ? 'uz' : 'en');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [voices, setVoices] = useState([]);
  const [activeClauseInfo, setActiveClauseInfo] = useState(null);
  const [activeVoiceName, setActiveVoiceName] = useState(() => {
    return selectedLang === 'uz' ? 'Sulafat (Studio 24kHz · O‘zbekcha)' : 'Sulafat • Gemini AI Studio';
  });

  const speakerRef = useRef(null);

  // Initialize speaker instance
  useEffect(() => {
    speakerRef.current = new NaturalExaminerSpeaker();
    return () => {
      if (speakerRef.current) {
        speakerRef.current.stop();
      }
    };
  }, []);

  // Sync with app language initially
  useEffect(() => {
    setSelectedLang(appLanguage === 'uz' ? 'uz' : 'en');
  }, [appLanguage]);

  // Sync active voice display name to Sulafat across both languages
  useEffect(() => {
    setActiveVoiceName(selectedLang === 'uz' ? 'Sulafat (Studio 24kHz · O‘zbekcha)' : 'Sulafat • Gemini AI Studio');
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const v = window.speechSynthesis.getVoices() || [];
      setVoices(v);
    }
  }, [selectedLang]);

  if (!evaluation || evaluation.assessmentStatus === 'cannot_assess') {
    return null;
  }

  // Pre-generate clauses safely
  const clauses = useMemo(() => {
    try {
      return buildSpokenClauses({
        evaluation,
        activePrompt,
        lang: selectedLang,
      }) || [];
    } catch (e) {
      console.warn('[ExaminerVoiceSummaryCard] Clause build note:', e);
      return [];
    }
  }, [evaluation, activePrompt, selectedLang]);

  // Pre-warm neural audio cache in background for instantaneous Sulafat playback
  useEffect(() => {
    if (clauses && clauses.length > 0) {
      fetchNeuralVoiceAudio(clauses[0].text, selectedLang, 'feedback', clauses[0].rate);
      if (clauses[1]) {
        fetchNeuralVoiceAudio(clauses[1].text, selectedLang, 'feedback', clauses[1].rate);
      }
    }
  }, [clauses, selectedLang]);

  const handlePlay = () => {
    if (!speakerRef.current) return;

    if (isPaused) {
      speakerRef.current.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    setIsPlaying(true);
    setIsPaused(false);

    speakerRef.current.speakClauses(clauses, {
      lang: selectedLang,
      speedMultiplier,
      voices,
      persona: 'feedback',
      onClauseStart: (clause, idx, total, chosenVoice) => {
        setActiveClauseInfo({
          topic: clause.topic,
          index: idx,
          total,
        });
        if (chosenVoice) {
          setActiveVoiceName(chosenVoice.name);
        }
      },
      onComplete: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveClauseInfo(null);
      },
      onError: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveClauseInfo(null);
      },
    });
  };

  const handlePause = () => {
    if (!speakerRef.current) return;
    speakerRef.current.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (!speakerRef.current) return;
    speakerRef.current.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveClauseInfo(null);
  };

  const handleSwitchLang = (lang) => {
    handleStop();
    setSelectedLang(lang);
    setActiveVoiceName(lang === 'uz' ? 'Madina Neural (Studio 24kHz)' : 'Sulafat • Gemini AI Studio');
  };

  const toggleSpeed = () => {
    const nextSpeed = speedMultiplier === 1.0 ? 1.15 : 1.0;
    setSpeedMultiplier(nextSpeed);
    if (isPlaying) {
      handleStop();
    }
  };

  // Clean display name for detected natural voice
  const formatVoiceBadge = (vName) => {
    if (selectedLang === 'uz') {
      return 'Madina Neural (O‘zbekcha)';
    }
    return 'Sulafat • Gemini AI Studio (English)';
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08), rgba(192, 132, 252, 0.08))',
      border: '1.5px solid rgba(56, 189, 248, 0.28)',
      borderRadius: '1rem',
      padding: '1.15rem 1.25rem',
      marginBottom: '1.25rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top Bar: Title & Language Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: '200px', flex: '1 1 auto' }}>
          <div style={{
            background: isPlaying ? 'linear-gradient(135deg, #06b6d4, #3b82f6)' : 'rgba(255,255,255,0.08)',
            padding: '0.5rem',
            borderRadius: '0.65rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: isPlaying ? '0 0 18px rgba(6, 182, 212, 0.55)' : 'none',
            flexShrink: 0,
            transition: 'all 0.3s ease',
          }}>
            <Headphones size={19} color="#fff" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span style={{ wordBreak: 'break-word' }}>{selectedLang === 'uz' ? "Imtihonchining Ovozli Xulosasi" : "AI Examiner Spoken Review"}</span>
              <span style={{
                fontSize: '0.62rem',
                fontWeight: 800,
                background: isPlaying ? 'rgba(52, 211, 153, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                color: isPlaying ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                padding: '0.12rem 0.5rem',
                borderRadius: '99px',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}>
                {isPlaying && <span className="sound-wave-bar" style={{ height: '7px', width: '2px', background: 'var(--accent-emerald)' }} />}
                {isPlaying ? (selectedLang === 'uz' ? 'Jonli Ovoz (24kHz)' : 'Live Examiner (24kHz)') : 'Studio Neural'}
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.12rem', lineHeight: 1.35, wordBreak: 'break-word' }}>
              {selectedLang === 'uz'
                ? "Imtihonchi ovozi bilan o‘zbek tilida tabiiy xulosa va maslahatlar"
                : "Natural spoken voice debrief with authentic examiner diction & advice"}
            </div>
          </div>
        </div>

        {/* Language Tabs (Segmented Glass Pill) */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: 'rgba(0,0,0,0.35)',
          padding: '0.2rem',
          borderRadius: '0.6rem',
          border: '1px solid rgba(255,255,255,0.1)',
          gap: '0.25rem',
          flexShrink: 0,
        }}>
          <button
            onClick={() => handleSwitchLang('en')}
            style={{
              padding: '0.35rem 0.7rem',
              borderRadius: '0.45rem',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontWeight: selectedLang === 'en' ? 800 : 600,
              background: selectedLang === 'en' ? 'linear-gradient(135deg, #0284c7, #38bdf8)' : 'transparent',
              color: selectedLang === 'en' ? '#fff' : 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
            }}
          >
            <span>🇬🇧</span>
            <span>English</span>
          </button>

          <button
            onClick={() => handleSwitchLang('uz')}
            style={{
              padding: '0.35rem 0.7rem',
              borderRadius: '0.45rem',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontWeight: selectedLang === 'uz' ? 800 : 600,
              background: selectedLang === 'uz' ? 'linear-gradient(135deg, #059669, #10b981)' : 'transparent',
              color: selectedLang === 'uz' ? '#fff' : 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
            }}
          >
            <span>🇺🇿</span>
            <span>O'zbekcha</span>
          </button>
        </div>
      </div>

      {/* Active Spoken Topic Status Badge (Appears when speaking) */}
      {isPlaying && activeClauseInfo && (
        <div style={{
          background: 'rgba(0,0,0,0.25)',
          borderRadius: '0.55rem',
          padding: '0.45rem 0.75rem',
          marginBottom: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          fontSize: '0.72rem',
          flexWrap: 'wrap',
          gap: '0.4rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: selectedLang === 'uz' ? '#10b981' : '#38bdf8',
              boxShadow: '0 0 8px currentColor',
              flexShrink: 0,
            }} />
            <span style={{ color: 'var(--text-muted)' }}>
              {selectedLang === 'uz' ? "Mavzu:" : "Now Reviewing:"}
            </span>
            <span style={{ color: '#fff', fontWeight: 700, wordBreak: 'break-word' }}>
              {activeClauseInfo.topic}
            </span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', fontWeight: 600, flexShrink: 0 }}>
            {activeClauseInfo.index + 1} / {activeClauseInfo.total}
          </div>
        </div>
      )}

      {/* Audio Controller Bar: Play, Pause, Stop, Equalizer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', flex: '1 1 auto' }}>
          {!isPlaying ? (
            <button
              onClick={handlePlay}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.55rem 1.15rem',
                fontSize: '0.8rem',
                fontWeight: 800,
                borderRadius: '0.65rem',
                background: selectedLang === 'uz'
                  ? 'linear-gradient(135deg, #059669, #10b981)'
                  : 'linear-gradient(135deg, #0284c7, #38bdf8)',
                boxShadow: '0 4px 18px rgba(56, 189, 248, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Play size={15} fill="#fff" />
              <span>
                {isPaused
                  ? (selectedLang === 'uz' ? "Davom ettirish" : "Resume Summary")
                  : (selectedLang === 'uz' ? "Ovozli xulosani tinglash" : "Play Spoken Summary")}
              </span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="glass-button"
              style={{
                padding: '0.55rem 1.15rem',
                fontSize: '0.8rem',
                fontWeight: 800,
                borderRadius: '0.65rem',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Pause size={15} fill="#fff" />
              <span>{selectedLang === 'uz' ? "To'xtatib turish" : "Pause"}</span>
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              onClick={handleStop}
              className="glass-button"
              style={{
                padding: '0.55rem 0.85rem',
                fontSize: '0.75rem',
                borderRadius: '0.65rem',
                color: 'var(--accent-rose)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
              title="Stop playback"
            >
              <VolumeX size={14} />
              <span>{selectedLang === 'uz' ? "To'xtatish" : "Stop"}</span>
            </button>
          )}

          {/* Speed Toggle */}
          <button
            onClick={toggleSpeed}
            className="glass-button"
            style={{
              padding: '0.45rem 0.65rem',
              fontSize: '0.7rem',
              fontWeight: 700,
              borderRadius: '0.55rem',
              color: speedMultiplier !== 1.0 ? 'var(--accent-cyan)' : 'var(--text-muted)',
              borderColor: speedMultiplier !== 1.0 ? 'rgba(56, 189, 248, 0.3)' : 'rgba(255,255,255,0.08)',
            }}
            title="Adjust speech speed"
          >
            <FastForward size={12} style={{ marginRight: '0.2rem' }} />
            <span>{speedMultiplier}x</span>
          </button>
        </div>

        {/* Dynamic Equalizer Animation & Voice Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: '0 1 auto', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className={isPlaying ? 'sound-wave-bar' : ''}
                style={{
                  display: 'inline-block',
                  width: '3px',
                  height: isPlaying ? `${8 + (i % 4) * 6}px` : '4px',
                  background: isPlaying ? (selectedLang === 'uz' ? '#34d399' : '#38bdf8') : 'rgba(255,255,255,0.2)',
                  borderRadius: '999px',
                  animationDelay: `${(i % 5) * 0.12}s`,
                  transition: 'height 0.2s ease',
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: '0.25rem', wordBreak: 'break-word' }}>
            {isPlaying
              ? (selectedLang === 'uz' ? 'Tabiiy ohangda so‘zlamoqda...' : 'Speaking with natural examiner cadence...')
              : formatVoiceBadge(activeVoiceName)}
          </span>
        </div>
      </div>
    </div>
  );
}
