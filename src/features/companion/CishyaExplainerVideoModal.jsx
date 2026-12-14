/**
 * src/features/companion/CishyaExplainerVideoModal.jsx
 * 
 * Cinematic Liquid-Glass Explainer Video: "How Cishya AI Intelligence Works"
 * Features:
 * - Ultra-natural dual-language studio neural voiceover (Uzbek & English).
 * - 4 interactive motion-graphics scenes illustrating:
 *   1. Real-time performance analysis and diagnostic scanning.
 *   2. Automated personalized schedule based on weak points.
 *   3. 'Can you beat yesterday?' daily progress comparison and streak leaps.
 *   4. Daily conversation, examiner suggestions, and 24/7 guidance.
 * - Interactive timeline scrubber, CC subtitles, audio sync, and instant language toggle.
 * - 3D Companion integration with coordinated emotive animations.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Cishya3DCharacter from './Cishya3DCharacter';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  X, 
  Sparkles, 
  TrendingUp, 
  Calendar, 
  Flame, 
  Award, 
  CheckCircle2, 
  ArrowRight,
  Languages,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Brain
} from 'lucide-react';

const SCENES = [
  {
    id: 1,
    titleEn: 'All 4 Skills: Reading, Listening, Writing & Speaking',
    titleUz: 'Barcha 4 ko‘nikma: Reading, Listening, Writing va Speaking',
    tagEn: 'STEP 1 • COMPLETE IELTS ECOSYSTEM',
    tagUz: '1-BOSQICH • TO‘LIQ IELTS EKOTIZIMI',
    scriptEn: 'Welcome to Cishya! We assess all four skills — Reading passages, Listening audio with real exam accents, Writing Task 1 and Task 2 essays, and live Speaking dialogue with your 3D companion — all evaluated together in real time.',
    scriptUz: 'Salom! Cishya sun\'iy intellektiga xush kelibsiz! Bu yerda shunchaki bitta bo‘lim emas... balki Reading, Listening, Writing va Speaking... barcha to‘rtta ko‘nikma bir joyda, real vaqtda tahlil qilinadi.',
    audioFileEn: '/assets/audio/how_it_works/scene1_en.wav',
    audioFileUz: '/assets/audio/how_it_works/scene1_uz.wav',
    companionState: 'curious',
    durationSec: 15.5,
  },
  {
    id: 2,
    titleEn: 'Adaptive Schedule & Weak Point Targeting',
    titleUz: 'Zaif tomonlarga moslashtirilgan shaxsiy reja',
    tagEn: 'STEP 2 • ZERO CONFUSION',
    tagUz: '2-BOSQICH • ANIQ VA TO‘G‘RI YO‘NALISH',
    scriptEn: 'Instead of wondering what to study, Cishya pinpoints your exact weak points across all four modules and automatically builds tomorrow\'s targeted schedule, so you never feel lost or confused.',
    scriptUz: 'Endi nima o‘qishni bilmay, boshingiz qotmaydi. Cishya sun\'iy intellekti to‘rtta modul bo‘yicha zaif tomonlaringizni aniqlaydi... va ertangi kun uchun aynan sizga moslashtirilgan, shaxsiy o‘quv rejasini tuzib beradi.',
    audioFileEn: '/assets/audio/how_it_works/scene2_en.wav',
    audioFileUz: '/assets/audio/how_it_works/scene2_uz.wav',
    companionState: 'happy',
    durationSec: 15.5,
  },
  {
    id: 3,
    titleEn: 'Can You Beat Yesterday? Progress Leap',
    titleUz: 'Kechagidan ham yaxshiroq natija ko‘rsatish',
    tagEn: 'STEP 3 • DAILY MOTIVATION',
    tagUz: '3-BOSQICH • DOIMIY MOTIVATSIYA',
    scriptEn: 'Every day, Cishya motivates you: Can you do it better than yesterday? Once you finish your daily tasks, it compares your performance across all skills and proves how much you\'ve improved!',
    scriptUz: 'Har kuni ertalab Cishya sun\'iy intellekti sizni ruhlantiradi: Bugun kechagidan ham yaxshiroq natija ko‘rsata olasizmi? Mashg‘ulotlarni tugatishingiz bilan... kechagi va bugungi yutuqlaringiz taqqoslanib, o‘sishingiz yaqqol ko‘rsatiladi!',
    audioFileEn: '/assets/audio/how_it_works/scene3_en.wav',
    audioFileUz: '/assets/audio/how_it_works/scene3_uz.wav',
    companionState: 'excited',
    durationSec: 16.3,
  },
  {
    id: 4,
    titleEn: '24/7 Companion & Path to Your Dream Score',
    titleUz: '24/7 Shaxsiy Hamroh va Yuqori natija sari yo‘l',
    tagEn: 'STEP 4 • EXAM READY',
    tagUz: '4-BOSQICH • YUQORI NATIJA SARI',
    scriptEn: 'Talk with your 3D companion anytime to get examiner suggestions, ask questions on any module, and stay confident. Let\'s conquer all four IELTS skills and reach your dream score together!',
    scriptUz: 'Cishya sun\'iy intellekti har kuni siz bilan birga! 3D hamrohingiz bilan istalgan paytda bemalol suhbatlashib, barcha modullar bo‘yicha maslahatlar olishingiz mumkin... Keling, barcha ko‘nikmalarni birgalikda o‘stirib, orzuingizdagi natijaga birga erishamiz!',
    audioFileEn: '/assets/audio/how_it_works/scene4_en.wav',
    audioFileUz: '/assets/audio/how_it_works/scene4_uz.wav',
    companionState: 'playful',
    durationSec: 19.3,
  },
];

export default function CishyaExplainerVideoModal({ isOpen, onClose, onComplete, initialLang = 'en' }) {
  const [lang, setLang] = useState(initialLang);
  const isUz = lang === 'uz';

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [sceneProgress, setSceneProgress] = useState(0); // 0 to 1

  const audioRef = useRef(null);
  const progressAnimRef = useRef(null);
  const startTimeRef = useRef(null);

  const activeScene = SCENES[activeSceneIndex];
  const audioSrc = isUz ? activeScene.audioFileUz : activeScene.audioFileEn;

  // Handle Audio Source and Scene Change
  useEffect(() => {
    if (!isOpen) return;

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = audioSrc;
      audio.currentTime = 0;
      audio.muted = isMuted;

      if (isPlaying) {
        audio.play().catch(e => {
          console.warn('[CishyaExplainerVideo] Autoplay blocked, waiting for interaction:', e.message);
        });
      }
    }
    setSceneProgress(0);
    startTimeRef.current = Date.now();
  }, [activeSceneIndex, lang, isOpen, audioSrc]);

  // Sync mute state without reloading audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Audio Time Update to Sync Progress Bar
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      setSceneProgress(audio.currentTime / audio.duration);
    }
  };

  // Scene Finished -> Advance to next or stay on final scene (NO auto-close!)
  const handleAudioEnded = () => {
    if (activeSceneIndex < SCENES.length - 1) {
      setActiveSceneIndex(prev => Math.min(prev + 1, SCENES.length - 1));
    } else {
      setIsPlaying(false);
      setSceneProgress(1);
      // Explicitly keep video open on Scene 4 until user clicks "Tushundim, davom etamiz"
    }
  };

  const handleNextScene = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (activeSceneIndex < SCENES.length - 1) {
      setIsPlaying(true);
      setActiveSceneIndex(prev => Math.min(prev + 1, SCENES.length - 1));
    }
  };

  const handleFinishVideo = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    if (onComplete) {
      onComplete();
    } else if (onClose) {
      onClose();
    }
  };

  const handleTogglePlay = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        if (activeSceneIndex === SCENES.length - 1 && sceneProgress >= 0.98) {
          // Restart from beginning if ended
          setActiveSceneIndex(0);
          setSceneProgress(0);
        }
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const handleRestart = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveSceneIndex(0);
    setSceneProgress(0);
    setIsPlaying(true);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  };

  const handleToggleMute = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Keyboard navigation & Escape key listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleFinishVideo(e);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        handleNextScene();
      } else if (e.key === 'ArrowLeft') {
        if (activeSceneIndex > 0) {
          setActiveSceneIndex(prev => prev - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeSceneIndex, isPlaying]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cishya AI Explainer Video"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10005,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        animation: 'explainerFadeIn 0.3s ease forwards',
        padding: '1rem',
        pointerEvents: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleFinishVideo(e);
        }
      }}
    >
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
      />

      {/* Styles */}
      <style>{`
        @keyframes explainerFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes explainerScaleUp {
          from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.98); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes antigravityShift {
          0% {
            opacity: 0;
            transform: translate3d(0, 10px, 0) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        @keyframes laserDash {
          0% { stroke-dashoffset: 24; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes stabilizedHover {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -3.5px, 0); }
        }
        @keyframes circularBadgePulse {
          0%, 100% {
            box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.4), 0 12px 32px -4px rgba(0, 0, 0, 0.65), 0 0 24px rgba(56, 189, 248, 0.22);
          }
          50% {
            box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.7), 0 12px 32px -4px rgba(0, 0, 0, 0.65), 0 0 36px rgba(56, 189, 248, 0.36);
          }
        }
        @keyframes sceneFadeSlide {
          0% {
            opacity: 0;
            transform: translate3d(0, 10px, 0) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
      `}</style>

      {/* Main Video Cinema Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '820px',
          borderRadius: '1.75rem',
          background: 'linear-gradient(145deg, #0d1627 0%, #070e1a 100%)',
          backdropFilter: 'blur(32px) saturate(190%)',
          WebkitBackdropFilter: 'blur(32px) saturate(190%)',
          border: '1.5px solid rgba(56, 189, 248, 0.32)',
          boxShadow: '0 32px 80px -16px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(56, 189, 248, 0.22), 0 0 48px rgba(56, 189, 248, 0.16)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          animation: 'explainerScaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
      >
        {/* Top Header Bar */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid rgba(56, 189, 248, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(9, 16, 28, 0.85) 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '0.75rem',
                background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: '0 0 16px rgba(56, 189, 248, 0.45)',
              }}
            >
              <Sparkles size={18} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em' }}>
                {isUz ? 'Cishya AI qanday ishlaydi?' : 'How Cishya AI Works'}
              </h4>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>
                {isUz ? 'Intellektual shaxsiy o‘quv ekotizimi' : 'Adaptive 4-Skill Personalized Intelligence'}
              </span>
            </div>
          </div>

          {/* Right Controls: Language Switcher & Close */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {/* Language Toggle */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.2rem',
                borderRadius: '999px',
                background: 'rgba(9, 16, 28, 0.9)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setLang('en');
                }}
                style={{
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: 'none',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: lang === 'en' ? 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)' : 'transparent',
                  color: lang === 'en' ? '#ffffff' : '#94a3b8',
                  boxShadow: lang === 'en' ? '0 0 12px rgba(56, 189, 248, 0.4)' : 'none',
                  transition: 'all 0.18s ease',
                }}
              >
                🇬🇧 EN
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setLang('uz');
                }}
                style={{
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: 'none',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: lang === 'uz' ? 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)' : 'transparent',
                  color: lang === 'uz' ? '#ffffff' : '#94a3b8',
                  boxShadow: lang === 'uz' ? '0 0 12px rgba(56, 189, 248, 0.4)' : 'none',
                  transition: 'all 0.18s ease',
                }}
              >
                🇺🇿 UZ
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={handleFinishVideo}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#cbd5e1'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Video Canvas Stage: Ultra-Clean Executive Antigravity Motion Graphics */}
        <div
          style={{
            position: 'relative',
            height: '385px',
            backgroundColor: '#09101C',
            backgroundImage: `
              linear-gradient(to right, rgba(56, 189, 248, 0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(56, 189, 248, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '24px 24px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '1.25rem 1.5rem',
            boxSizing: 'border-box',
            borderTop: '1px solid rgba(56, 189, 248, 0.18)',
            borderBottom: '1px solid rgba(56, 189, 248, 0.18)',
          }}
        >
          {/* Executive Dashboard Header: Scene Tag, Title & Stepper Pills */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#38bdf8',
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.32)',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  textTransform: 'uppercase',
                }}
              >
                {isUz ? activeScene.tagUz : activeScene.tagEn}
              </span>
              <span style={{ fontSize: '0.62rem', color: '#64748b', fontWeight: 700 }}>
                60 FPS • VECTOR STABILIZED
              </span>
            </div>

            <h3
              style={{
                margin: 0,
                fontSize: '1.22rem',
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.01em',
              }}
            >
              {isUz ? activeScene.titleUz : activeScene.titleEn}
            </h3>

            {/* Chapter Stepper Navigation Pills with Executive Glassmorphic Geometry */}
            <div
              style={{
                display: 'flex',
                gap: '0.4rem',
                alignItems: 'center',
                marginTop: '0.45rem',
                overflowX: 'auto',
              }}
            >
              {SCENES.map((s, idx) => {
                const isActive = idx === activeSceneIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveSceneIndex(idx);
                    }}
                    style={{
                      padding: '0.22rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: isActive
                        ? '1px solid #38bdf8'
                        : '1px solid rgba(255, 255, 255, 0.12)',
                      background: isActive
                        ? '#0284c7'
                        : 'rgba(15, 23, 42, 0.8)',
                      color: isActive ? '#ffffff' : '#94a3b8',
                      boxShadow: isActive ? '0 0 12px rgba(56, 189, 248, 0.35)' : 'none',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isUz ? (
                      idx === 0 ? '1. 4 ta modul' : idx === 1 ? '2. Shaxsiy reja' : idx === 2 ? '3. O‘sish' : '4. 3D Hamroh'
                    ) : (
                      idx === 0 ? '1. 4-Skill Scan' : idx === 1 ? '2. Daily Plan' : idx === 2 ? '3. Beat Yesterday' : '4. 24/7 Companion'
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC SCENE VISUALS: Symmetrical Single-Axis Antigravity Lockup */}
          <div
            key={activeSceneIndex}
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0',
              animation: 'sceneFadeSlide 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
            }}
          >
            {/* SCENE 1: All 4 Skills Symmetrically Merged into Central Circular 'BAND 7.5' Badge */}
            {activeSceneIndex === 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: '0.5rem',
                  position: 'relative',
                }}
              >
                {/* Left Symmetrical Column: Reading & Listening Modules */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', width: '185px' }}>
                  {[
                    { label: 'Reading', sub: isUz ? 'Cambridge matnlari' : 'Passages & Traps', score: '7.5', icon: BookOpen, color: '#38bdf8' },
                    { label: 'Listening', sub: isUz ? 'Rasmiy imtihon audio' : 'Multi-accent Audio', score: '8.0', icon: Headphones, color: '#818cf8' },
                  ].map((skill, idx) => {
                    const Icon = skill.icon;
                    return (
                      <div
                        key={idx}
                        style={{
                          background: 'rgba(15, 23, 42, 0.85)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '0.85rem',
                          border: `1.2px solid ${skill.color}44`,
                          boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: `${skill.color}18`,
                            border: `1px solid ${skill.color}33`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} color={skill.color} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.78rem', color: '#ffffff', fontWeight: 800 }}>{skill.label}</span>
                            <span style={{ fontSize: '0.72rem', color: skill.color, fontWeight: 900 }}>Band {skill.score}</span>
                          </div>
                          <div style={{ fontSize: '0.62rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {skill.sub}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Center SVG Laser Trace Paths & Centralized Circular Interface Badge */}
                <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                  {/* Left Laser Trace Path */}
                  <svg width="36" height="70" style={{ overflow: 'visible', flexShrink: 0 }}>
                    <path
                      d="M 0 16 L 32 35 M 0 54 L 32 35"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      style={{ animation: 'laserDash 1.4s linear infinite', opacity: 0.85 }}
                    />
                  </svg>

                  {/* Centralized Circular Interface Badge displaying BAND 7.5 */}
                  <div
                    style={{
                      width: '136px',
                      height: '136px',
                      borderRadius: '50%',
                      background: 'linear-gradient(145deg, #0b1322 0%, #09101C 100%)',
                      border: '2px solid #38bdf8',
                      animation: 'circularBadgePulse 3.5s ease-in-out infinite',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      position: 'relative',
                      zIndex: 3,
                      flexShrink: 0,
                      margin: '0 0.2rem',
                    }}
                  >
                    {/* Concentric inner dashed ring */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: '6px',
                        borderRadius: '50%',
                        border: '1px dashed rgba(56, 189, 248, 0.45)',
                        pointerEvents: 'none',
                      }}
                    />
                    <Brain size={20} color="#38bdf8" style={{ marginBottom: '2px' }} />
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.08em', color: '#38bdf8', textTransform: 'uppercase' }}>
                      {isUz ? 'UMUMIY BALL' : 'OVERALL SCORE'}
                    </span>
                    <span style={{ fontSize: '1.45rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                      BAND 7.5
                    </span>
                    <span style={{ fontSize: '0.56rem', color: '#94a3b8', fontWeight: 700, marginTop: '2px' }}>
                      {isUz ? '4 ta modul birlashuvi' : '4-Skill Unified Lockup'}
                    </span>
                  </div>

                  {/* Right Laser Trace Path */}
                  <svg width="36" height="70" style={{ overflow: 'visible', flexShrink: 0 }}>
                    <path
                      d="M 36 16 L 4 35 M 36 54 L 4 35"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      style={{ animation: 'laserDash 1.4s linear infinite', opacity: 0.85 }}
                    />
                  </svg>
                </div>

                {/* Right Symmetrical Column: Writing & Speaking Modules */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', width: '185px' }}>
                  {[
                    { label: 'Writing', sub: isUz ? 'Task 1 & Task 2 insho' : 'Task 1 & Task 2 Essays', score: '7.0', icon: PenTool, color: '#34d399' },
                    { label: 'Speaking', sub: isUz ? 'Nutq • 3D Hamroh bilan' : 'Live Fluency Analysis', score: '7.5', icon: Mic, color: '#fb7185' },
                  ].map((skill, idx) => {
                    const Icon = skill.icon;
                    return (
                      <div
                        key={idx}
                        style={{
                          background: 'rgba(15, 23, 42, 0.85)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '0.85rem',
                          border: `1.2px solid ${skill.color}44`,
                          boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: `${skill.color}18`,
                            border: `1px solid ${skill.color}33`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} color={skill.color} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.78rem', color: '#ffffff', fontWeight: 800 }}>{skill.label}</span>
                            <span style={{ fontSize: '0.72rem', color: skill.color, fontWeight: 900 }}>Band {skill.score}</span>
                          </div>
                          <div style={{ fontSize: '0.62rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {skill.sub}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 3D Robot Mascot hovering level on stabilized spatial plane */}
                <div
                  style={{
                    width: '92px',
                    height: '110px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    animation: 'stabilizedHover 3.5s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                >
                  <Cishya3DCharacter width={92} height={92} state="curious" />
                  <div
                    style={{
                      width: '64px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.55) 0%, transparent 70%)',
                      marginTop: '-4px',
                    }}
                  />
                </div>
              </div>
            )}

            {/* SCENE 2: Automated Schedule & Weak Point Targeting across all 4 skills */}
            {activeSceneIndex === 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', width: '100%', justifyContent: 'space-between' }}>
                {/* Targeted Diagnostics Block */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem', flex: 1 }}>
                  {[
                    { icon: BookOpen, title: isUz ? 'Reading: True/False/Not Given qopqonlari' : 'Reading: True/False/Not Given Traps', time: '12 min', tag: isUz ? 'Zaif nuqta' : 'Weak Point', color: '#f43f5e' },
                    { icon: Headphones, title: isUz ? 'Listening: 1-qism tezkor raqamlar' : 'Listening: Section 1 Fast Numbers Drill', time: '10 min', tag: isUz ? 'Diqqat' : 'High Priority', color: '#f59e0b' },
                    { icon: PenTool, title: isUz ? 'Writing: Task 1 Asosiy tendensiyalar' : 'Writing: Task 1 Overview & Trends', time: '15 min', tag: isUz ? 'Rejalashtirilgan' : 'Scheduled', color: '#38bdf8' },
                    { icon: Mic, title: isUz ? 'Speaking: Bog‘lovchilar mashqi' : 'Speaking: Connectives & Part 2 Prep', time: '10 min', tag: isUz ? 'Tavsiya' : 'Suggested', color: '#10b981' },
                  ].map((task, i) => {
                    const Icon = task.icon;
                    return (
                      <div
                        key={i}
                        style={{
                          background: 'rgba(15, 23, 42, 0.85)',
                          padding: '0.45rem 0.75rem',
                          borderRadius: '0.75rem',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0, flex: 1 }}>
                          <Icon size={14} color={task.color} style={{ flexShrink: 0 }} />
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.72rem', color: '#ffffff', fontWeight: 700, textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{task.title}</div>
                            <div style={{ fontSize: '0.58rem', color: '#94a3b8' }}>⏱ {task.time}</div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.58rem', fontWeight: 800, color: task.color, background: 'rgba(255, 255, 255, 0.08)', padding: '0.12rem 0.4rem', borderRadius: '999px', flexShrink: 0 }}>
                          {task.tag}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Laser Trace Line connecting to Schedule Engine */}
                <svg width="24" height="60" style={{ overflow: 'visible', flexShrink: 0 }}>
                  <line
                    x1="0"
                    y1="30"
                    x2="24"
                    y2="30"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    style={{ animation: 'laserDash 1.2s linear infinite' }}
                  />
                </svg>

                {/* Centralized Schedule Lockup */}
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1.5px solid rgba(56, 189, 248, 0.45)',
                    borderRadius: '1rem',
                    padding: '0.85rem 1rem',
                    textAlign: 'center',
                    minWidth: '135px',
                    boxShadow: '0 12px 32px -4px rgba(0, 0, 0, 0.55), 0 0 20px rgba(56, 189, 248, 0.18)',
                  }}
                >
                  <Calendar size={36} color="#38bdf8" style={{ margin: '0 auto 0.35rem' }} />
                  <div style={{ fontSize: '0.74rem', color: '#ffffff', fontWeight: 800 }}>
                    {isUz ? 'ERTANGI KUN REJASI' : 'AUTOMATED SCHEDULE'}
                  </div>
                  <div style={{ fontSize: '0.62rem', color: '#38bdf8', fontWeight: 700, marginTop: '2px' }}>
                    {isUz ? 'Zaif nuqtalar bartaraf' : 'Zero Confusion'}
                  </div>
                  <div style={{ fontSize: '0.56rem', color: '#94a3b8', marginTop: '4px' }}>
                    {isUz ? '4 ta modul qamrovi' : '4-Module Synchronized'}
                  </div>
                </div>

                {/* 3D Robot Mascot hovering level on stabilized spatial plane */}
                <div
                  style={{
                    width: '92px',
                    height: '110px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    animation: 'stabilizedHover 3.5s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                >
                  <Cishya3DCharacter width={92} height={92} state="happy" />
                  <div
                    style={{
                      width: '64px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.55) 0%, transparent 70%)',
                      marginTop: '-4px',
                    }}
                  />
                </div>
              </div>
            )}

            {/* SCENE 3: Can You Beat Yesterday? Comparison */}
            {activeSceneIndex === 2 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', width: '100%', justifyContent: 'space-between' }}>
                {/* Yesterday vs Today Cards */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1 }}>
                  {/* Yesterday Baseline Card */}
                  <div style={{ background: 'rgba(15, 23, 42, 0.75)', padding: '0.65rem', borderRadius: '0.85rem', border: '1px solid rgba(255, 255, 255, 0.12)', textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 700 }}>{isUz ? 'KECHA' : 'YESTERDAY'}</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#cbd5e1', margin: '0.15rem 0' }}>6.5</div>
                    <div style={{ fontSize: '0.58rem', color: '#94a3b8', lineHeight: 1.3 }}>
                      R: 6.5 • L: 6.0<br/>W: 6.0 • S: 6.5
                    </div>
                  </div>

                  {/* Laser Trace Line with Progress Chip */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                    <svg width="30" height="12" style={{ overflow: 'visible' }}>
                      <line x1="0" y1="6" x2="30" y2="6" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 3" />
                    </svg>
                    <span style={{ fontSize: '0.55rem', fontWeight: 900, color: '#10b981', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10b981', padding: '0.1rem 0.35rem', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                      +1.0
                    </span>
                  </div>

                  {/* Today Outperforming Card */}
                  <div style={{ background: 'rgba(15, 23, 42, 0.9)', padding: '0.65rem', borderRadius: '0.85rem', border: '1.5px solid #38bdf8', textAlign: 'center', flex: 1, boxShadow: '0 0 24px rgba(56, 189, 248, 0.25)' }}>
                    <div style={{ fontSize: '0.65rem', color: '#38bdf8', fontWeight: 800 }}>{isUz ? 'BUGUN' : 'TODAY'}</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#38bdf8', margin: '0.15rem 0' }}>7.5</div>
                    <div style={{ fontSize: '0.58rem', color: '#34d399', fontWeight: 800, lineHeight: 1.3 }}>
                      {isUz ? '+1.0 BAND SAKRASH!' : '+1.0 BAND LEAP!'}<br/><span style={{ color: '#cbd5e1', fontWeight: 500 }}>R 7.5 • L 7.5 • W 7.0 • S 7.5</span>
                    </div>
                  </div>
                </div>

                {/* Streak Badge */}
                <div style={{ textAlign: 'center', minWidth: '135px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(15, 23, 42, 0.9)', border: '1.5px solid #f59e0b', padding: '0.45rem 0.75rem', borderRadius: '999px', boxShadow: '0 0 20px rgba(245, 158, 11, 0.25)' }}>
                    <Flame size={18} color="#f59e0b" />
                    <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#fef3c7' }}>
                      {isUz ? '7 KUNLIK STREAK' : '7 DAY STREAK'}
                    </span>
                  </div>
                  <p style={{ margin: '0.4rem 0 0', fontSize: '0.65rem', color: '#94a3b8', lineHeight: 1.3 }}>
                    {isUz ? 'Kechagidan ancha kuchliroq!' : 'Better than yesterday!'}
                  </p>
                </div>

                {/* 3D Robot Mascot hovering level on stabilized spatial plane */}
                <div
                  style={{
                    width: '92px',
                    height: '110px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    animation: 'stabilizedHover 3.5s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                >
                  <Cishya3DCharacter width={92} height={92} state="excited" />
                  <div
                    style={{
                      width: '64px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.55) 0%, transparent 70%)',
                      marginTop: '-4px',
                    }}
                  />
                </div>
              </div>
            )}

            {/* SCENE 4: Daily Dialogue & 24/7 Coaching */}
            {activeSceneIndex === 3 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', width: '100%', justifyContent: 'space-between' }}>
                {/* 3D Porcelain Robot Mascot hovering level on stabilized spatial plane */}
                <div
                  style={{
                    width: '95px',
                    height: '110px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    animation: 'stabilizedHover 3.5s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                >
                  <Cishya3DCharacter width={95} height={95} state="playful" />
                  <div
                    style={{
                      width: '68px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.55) 0%, transparent 70%)',
                      marginTop: '-4px',
                    }}
                  />
                </div>

                {/* Laser Trace Line connecting mascot to dialogue */}
                <svg width="24" height="60" style={{ overflow: 'visible', flexShrink: 0 }}>
                  <path
                    d="M 0 30 L 24 15 M 0 30 L 24 45"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    style={{ animation: 'laserDash 1.2s linear infinite' }}
                  />
                </svg>

                {/* Conversational Dialogue Chips */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                  <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '0.55rem 0.8rem', borderRadius: '0.85rem', borderTopLeftRadius: '0.2rem', color: '#e2e8f0', fontSize: '0.74rem' }}>
                    <span style={{ color: '#38bdf8', fontWeight: 800 }}>{isUz ? 'Siz:' : 'You:'} </span>
                    {isUz ? '"Reading va Writing bo‘yicha qanday tez o‘ssam bo‘ladi?"' : '"How can I quickly improve Reading and Writing?"'}
                  </div>
                  <div style={{ background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.25) 0%, rgba(15, 23, 42, 0.9) 100%)', border: '1.5px solid rgba(56, 189, 248, 0.45)', padding: '0.65rem 0.85rem', borderRadius: '0.85rem', borderTopRightRadius: '0.2rem', color: '#ffffff', fontSize: '0.74rem', lineHeight: 1.4 }}>
                    <span style={{ color: '#38bdf8', fontWeight: 800 }}>Cishya: </span>
                    {isUz
                      ? '"Reading\'da kalit sinonimlarni belgilang, Task 1\'da esa umumiy tendensiyani (overview) unutmang!"'
                      : '"Skim for key synonyms in Reading, and never omit the overview paragraph in Task 1!"'}
                  </div>
                </div>

                {/* Centralized Cambridge Target Dream Score Lockup */}
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1.5px solid #34d399',
                    borderRadius: '1rem',
                    padding: '0.75rem 0.9rem',
                    textAlign: 'center',
                    minWidth: '125px',
                    boxShadow: '0 0 24px rgba(52, 211, 153, 0.22)',
                  }}
                >
                  <Award size={36} color="#34d399" style={{ margin: '0 auto 0.2rem' }} />
                  <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#34d399' }}>
                    {isUz ? 'ORZUINGIZDAGI NATIJA' : 'TARGET: BAND 8.0+'}
                  </div>
                  <div style={{ fontSize: '0.58rem', color: '#94a3b8', marginTop: '2px' }}>
                    {isUz ? '4 ta modul bo‘yicha' : 'Across all 4 skills'}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Video Scrubber & Playback Controls Bar */}
        <div
          style={{
            padding: '1rem 1.4rem',
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(9, 16, 28, 0.98) 100%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          {/* Progress Timeline Scrubber with 4 Scene Indicators */}
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
            {SCENES.map((sc, idx) => {
              const isPast = idx < activeSceneIndex;
              const isCurrent = idx === activeSceneIndex;
              const fillPct = isPast ? 100 : isCurrent ? sceneProgress * 100 : 0;

              return (
                <div
                  key={sc.id}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveSceneIndex(idx);
                  }}
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: '999px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'background 0.2s ease',
                  }}
                  title={isUz ? sc.titleUz : sc.titleEn}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${fillPct}%`,
                      background: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 100%)',
                      borderRadius: '999px',
                      boxShadow: isCurrent ? '0 0 10px rgba(56, 189, 248, 0.6)' : 'none',
                      transition: isCurrent ? 'none' : 'width 0.2s ease',
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Bottom Bar: Play/Pause, Scene Jumpers, Volume, and Finish action */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              {/* Play / Pause Button */}
              <button
                type="button"
                onClick={handleTogglePlay}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(2, 132, 199, 0.45)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
              >
                {isPlaying ? <Pause size={17} /> : <Play size={17} style={{ marginLeft: '2px' }} />}
              </button>

              {/* Restart */}
              <button
                type="button"
                onClick={handleRestart}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: '#cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#cbd5e1'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'; }}
                title={isUz ? 'Boshidan boshlash' : 'Restart video'}
              >
                <RotateCcw size={15} />
              </button>

              {/* Volume / Mute */}
              <button
                type="button"
                onClick={handleToggleMute}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: '#cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#cbd5e1'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'; }}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              {/* Scene Counter */}
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: 700, marginLeft: '0.35rem' }}>
                {activeSceneIndex + 1} / {SCENES.length}
              </span>
            </div>

            {/* Right Action: Next Scene or Got It */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {activeSceneIndex < SCENES.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextScene}
                  style={{
                    padding: '0.55rem 1.05rem',
                    borderRadius: '0.75rem',
                    background: 'rgba(56, 189, 248, 0.12)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    color: '#38bdf8',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(56, 189, 248, 0.2)'; e.currentTarget.style.borderColor = '#38bdf8'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)'; e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.35)'; }}
                >
                  <span style={{ pointerEvents: 'none' }}>{isUz ? 'Keyingi qism' : 'Next scene'}</span>
                  <ArrowRight size={14} style={{ pointerEvents: 'none' }} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishVideo}
                  style={{
                    padding: '0.6rem 1.25rem',
                    borderRadius: '0.75rem',
                    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 18px rgba(2, 132, 199, 0.45)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  }}
                >
                  <span style={{ pointerEvents: 'none' }}>
                    {isUz ? 'Tushundim, davom etamiz' : 'Got it, let\'s explore'}
                  </span>
                  <ArrowRight size={14} style={{ pointerEvents: 'none' }} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
