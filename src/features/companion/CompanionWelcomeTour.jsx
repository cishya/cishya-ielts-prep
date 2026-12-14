/**
 * src/features/companion/CompanionWelcomeTour.jsx
 * 
 * Premium Companion-Led First Welcome & Guided Navigation Tour.
 * Designed with Cishya's signature liquid-glass aesthetic:
 * - Frosted translucent glass, fine luminous cyan borders, restrained ambient depth.
 * - Coordinated 1-second entrance animation with zero text obstruction.
 * - Full bilingual support (EN / UZ).
 * - True platform navigation: advances through actual sections (Home, Speaking, Mock Exam, Analytics, Cishya AI).
 * - Precision spotlight framing around authentic navbar buttons without duplicates or misplacement.
 * - Dynamic tooltip alignment with upward pointer arrow targeting the active nav item.
 * - Full accessibility: reduced-motion detection, keyboard controls, focus lock.
 */

import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import Cishya3DCharacter from './Cishya3DCharacter';
import CishyaExplainerVideoModal from './CishyaExplainerVideoModal';
import { focusLockManager } from './focusLock';
import { useTranslation } from '../../context/LanguageContext';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  X, 
  Compass, 
  Sparkles, 
  Home, 
  FileText,
  Headphones,
  Mic, 
  PenTool,
  Award, 
  BarChart3,
  Bookmark,
  Gamepad2,
  Play
} from 'lucide-react';

const TOUR_STEPS = [
  {
    id: 'home',
    navId: 'home',
    tab: 'home',
    icon: Home,
    titleEn: 'Daily Study Plan',
    descEn: 'Start each day here with your personalized IELTS action plan, study streak tracker, and milestone progress.',
    titleUz: 'Bosh sahifa — Kunlik reja',
    descUz: 'Har kuni shaxsiy IELTS amaliyot rejangiz, kunlik faollik hisoblagichi va maqsadlaringiz bilan shu yerdan boshlang.',
    companionState: 'happy',
  },
  {
    id: 'reading',
    navId: 'reading',
    tab: 'reading',
    icon: FileText,
    titleEn: 'Academic Reading Hub',
    descEn: 'Tackle Cambridge-standard passages, interactive question types, and instant vocabulary explanations to build speed and accuracy.',
    titleUz: 'Reading — O‘qish bo‘limi',
    descUz: 'Cambridge standartidagi ilmiy matnlar, interaktiv savol turlari va tezlik hamda aniqlikni oshiruvchi tushuntirishlar bilan ishlang.',
    companionState: 'curious',
  },
  {
    id: 'listening',
    navId: 'listening',
    tab: 'listening',
    icon: Headphones,
    titleEn: 'Multi-Accent Listening',
    descEn: 'Sharpen your ear with authentic British, Australian, and North American recordings, audio scrubbing, and real-time transcripts.',
    titleUz: 'Listening — Tinglab tushunish',
    descUz: 'Turli xil aksentdagi (Britaniya, Avstraliya, Amerika) audio yozuvlar va sinov savollari orqali eshitish qobiliyatingizni charxlang.',
    companionState: 'focused',
  },
  {
    id: 'speaking',
    navId: 'speaking',
    tab: 'speaking',
    icon: Mic,
    titleEn: 'Speaking Practice Hub',
    descEn: 'Practice official Part 1, Part 2 cue cards, and Part 3 discussion with instant examiner-grade acoustic and fluency analysis.',
    titleUz: 'Speaking — Nutq amaliyoti',
    descUz: 'Part 1, Part 2 kartalari va Part 3 tahliliy suhbatini mashq qiling, hamda bir zumda rasmiy mezonlar asosida tahlil oling.',
    companionState: 'curious',
  },
  {
    id: 'writing',
    navId: 'writing',
    tab: 'writing',
    icon: PenTool,
    titleEn: 'Writing Evaluator (Task 1 & 2)',
    descEn: 'Submit your essays and get instant feedback on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Accuracy.',
    titleUz: 'Writing — Insholar tahlili',
    descUz: 'Task 1 va Task 2 insholaringizni yozing hamda rasmiy 4 mezon bo‘yicha batafsil baholash va tuzatishlarni oling.',
    companionState: 'excited',
  },
  {
    id: 'mock-exam',
    navId: 'mock-exam',
    tab: 'mock-exam',
    icon: Award,
    titleEn: 'Official Full Mock Exam',
    descEn: 'Simulate complete 4-skill Cambridge-standard exams under strict timed conditions with certified band scoring.',
    titleUz: 'Imtihon — Rasmiy sinov',
    descUz: 'Qat‘iy vaqt mezonlari asosida to‘liq 4 ta ko‘nikma bo‘yicha Cambridge darajasidagi rasmiy sinov imtihonlarini topshiring.',
    companionState: 'excited',
  },
  {
    id: 'analytics',
    navId: 'analytics',
    tab: 'analytics',
    icon: BarChart3,
    titleEn: 'Diagnostics & Band Tracking',
    descEn: 'Track your score trajectory across Fluency, Lexical Resource, Grammar, and Pronunciation with actionable diagnostic insights.',
    titleUz: 'Statistika — Natijalar va tahlil',
    descUz: 'Barcha bo‘limlar bo‘yicha o‘sish dinamikangizni, kuchli va zaif tomonlaringizni batafsil tahlil orqali kuzatib boring.',
    companionState: 'happy',
  },
  {
    id: 'notes',
    navId: 'notes',
    tab: 'notes',
    icon: Bookmark,
    titleEn: 'Spaced Repetition & Revision',
    descEn: 'Review saved vocabulary, essential grammar rules, and your personalized mistake log to lock knowledge into long-term memory.',
    titleUz: 'Qaytarish — Takrorlash va xatolar',
    descUz: 'Saqlab olingan yangi so‘zlar, grammatik qoidalar va shaxsiy xatolar daftaringizni takrorlab, bilimlaringizni mustahkamlang.',
    companionState: 'curious',
  },
  {
    id: 'arcade',
    navId: 'arcade',
    tab: 'arcade',
    icon: Gamepad2,
    titleEn: 'Arcade Skill Drills & Games',
    descEn: 'Train vocabulary, speed reading, listening reflex, and collocation matching through dynamic gamified challenges.',
    titleUz: 'Arkada — Mashqlar va o‘yinlar',
    descUz: 'Lug‘at boyligi, tez o‘qish va eshitish chaqqonligini qiziqarli o‘yinlar hamda tezkor mashqlar orqali rivojlantiring.',
    companionState: 'playful',
  },
  {
    id: 'ai-partner',
    navId: 'ai-partner',
    tab: 'ai-partner',
    icon: Sparkles,
    titleEn: 'Cishya AI Partner & Companion',
    descEn: 'Engage in live voice practice with our AI examiner, or click on your companion anytime at the bottom right for instant guidance!',
    titleUz: 'Cishya AI — Jonli hamkor',
    descUz: 'AI bilan jonli ovozli suhbatda IELTS nutqini mashq qiling yoki istalgan paytda yordam olish uchun hamrohingizga murojaat qiling!',
    companionState: 'playful',
  },
];

export default function CompanionWelcomeTour({ onNavigateTab, user = null, isSplashActive = false }) {
  const { language } = useTranslation();
  const isUz = language === 'uz';

  const userStorageKey = user?.uid 
    ? `cishya_welcome_tour_completed_${user.uid}` 
    : 'cishya_welcome_tour_completed_guest';

  // Tour visibility state:
  // Drops down for users who created an account and log into platform for the first time,
  // and for guests, drops down after the intro video completes.
  const [isVisible, setIsVisible] = useState(() => {
    if (isSplashActive) return false;
    try {
      const completed = localStorage.getItem(userStorageKey) === 'true';
      return !completed;
    } catch (e) {
      return false;
    }
  });

  // Keep hidden while intro video splash is active
  useEffect(() => {
    if (isSplashActive) {
      setIsVisible(false);
    }
  }, [isSplashActive]);

  // Stage: 'welcome' | 'tour' | 'exiting'
  const [stage, setStage] = useState('welcome');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Explainer video modal state
  const [explainerVideoOpen, setExplainerVideoOpen] = useState(false);

  // Spotlight coordinates for targeted nav element
  const [spotlightRect, setSpotlightRect] = useState(null);

  // Motion preference detection
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);
      const listener = (e) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, []);

  // Listen for custom trigger to restart tour
  useEffect(() => {
    const handleRestartTour = () => {
      // Ensure explainer video is closed and welcome card (Picture 1) is shown
      setExplainerVideoOpen(false);
      setStage('welcome');
      setCurrentStepIndex(0);
      try {
        localStorage.removeItem(userStorageKey);
        localStorage.removeItem('cishya_welcome_tour_completed');
      } catch (e) {}
      setIsVisible(true);
    };
    window.addEventListener('cishya-restart-welcome-tour', handleRestartTour);
    return () => window.removeEventListener('cishya-restart-welcome-tour', handleRestartTour);
  }, [userStorageKey]);

  // Acquire focus lock while welcome tour is active
  useEffect(() => {
    if (!isVisible) return;

    const release = focusLockManager.acquire('welcome_tour', 'blockedByCriticalOverlay');
    return () => {
      release();
    };
  }, [isVisible]);

  // Elevate navbar above backdrop during tour mode
  useEffect(() => {
    if (isVisible && stage === 'tour') {
      document.body.classList.add('cishya-tour-active');
    } else {
      document.body.classList.remove('cishya-tour-active');
    }
    return () => {
      document.body.classList.remove('cishya-tour-active');
    };
  }, [isVisible, stage]);

  // Find targeted navbar element and measure its exact coordinates
  const updateSpotlight = useCallback(() => {
    if (stage !== 'tour') {
      setSpotlightRect(null);
      return;
    }

    const currentStep = TOUR_STEPS[currentStepIndex];
    if (!currentStep) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    let el = null;
    if (isMobile) {
      el = document.querySelector(`[data-bottom-nav-id="${currentStep.navId}"]`) ||
           document.querySelector(`[data-nav-id="${currentStep.navId}"]`);
    } else {
      // On desktop, find the specific navbar button inside .glass-nav
      el = document.querySelector(`.glass-nav [data-nav-id="${currentStep.navId}"]`) ||
           document.querySelector(`[data-nav-id="${currentStep.navId}"]`);
    }

    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSpotlightRect({
          top: Math.round(rect.top),
          left: Math.round(rect.left),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          centerX: Math.round(rect.left + rect.width / 2),
          borderRadius: currentStep.navId === 'ai-partner' ? 14 : 9999,
          isBottomNav: rect.top > (typeof window !== 'undefined' ? window.innerHeight / 2 : 500)
        });
        return;
      }
    }

    // Safe fallback if element is rendering
    setSpotlightRect(null);
  }, [stage, currentStepIndex]);

  useLayoutEffect(() => {
    updateSpotlight();
  }, [updateSpotlight]);

  // Handle settling after tab transition
  useEffect(() => {
    updateSpotlight();
    const raf = requestAnimationFrame(updateSpotlight);
    const timer1 = setTimeout(updateSpotlight, 60);
    const timer2 = setTimeout(updateSpotlight, 180);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [stage, currentStepIndex, updateSpotlight]);

  useEffect(() => {
    const handleResize = () => updateSpotlight();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [updateSpotlight]);

  // Keyboard navigation handler
  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDismiss();
      } else if (e.key === 'ArrowRight' && stage === 'tour') {
        handleNextStep();
      } else if (e.key === 'ArrowLeft' && stage === 'tour') {
        handlePrevStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, stage, currentStepIndex]);

  // Actions
  const handleStartTour = () => {
    setStage('tour');
    setCurrentStepIndex(0);
    const firstStep = TOUR_STEPS[0];
    if (onNavigateTab && firstStep) {
      onNavigateTab(firstStep.tab);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      const nextStep = TOUR_STEPS[nextIdx];
      if (onNavigateTab && nextStep) {
        onNavigateTab(nextStep.tab);
      }
    } else {
      handleComplete();
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      const prevStep = TOUR_STEPS[prevIdx];
      if (onNavigateTab && prevStep) {
        onNavigateTab(prevStep.tab);
      }
    }
  };

  const handleDismiss = () => {
    setStage('exiting');
    if (onNavigateTab) onNavigateTab('home');
    try {
      localStorage.setItem('cishya_welcome_tour_completed', 'true');
      localStorage.setItem(userStorageKey, 'true');
    } catch (e) {}

    setTimeout(() => {
      setIsVisible(false);
    }, 280);
  };

  const handleComplete = () => {
    setStage('exiting');
    try {
      localStorage.setItem('cishya_welcome_tour_completed', 'true');
      localStorage.setItem(userStorageKey, 'true');
    } catch (e) {}

    // Return to home tab when tour finishes
    if (onNavigateTab) {
      onNavigateTab('home');
    }

    setTimeout(() => {
      setIsVisible(false);
    }, 280);
  };

  if (!isVisible && !explainerVideoOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];

  // Exact bilingual content for the Welcome Card
  const welcomeContent = {
    label: isUz ? 'SHAXSIY O‘QUV YORDAMCHINGIZ' : 'YOUR PERSONAL STUDY COMPANION',
    heading: isUz ? 'Cishya’ga xush kelibsiz.' : 'Welcome to Cishya.',
    description: isUz
      ? 'Platforma bilan tanishishga va ilk mashg‘ulotingizni tanlashga yordam beraman.'
      : 'Let me show you around and help you find your starting point.',
    primaryBtn: isUz ? 'Platforma bilan tanishish' : 'Show me around',
    skipBtn: isUz ? 'Hozircha o‘tkazib yuborish' : 'Skip for now',
  };

  // Card geometry calculations for smooth alignment with spotlight
  const cardWidth = 410;
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  let cardLeftStyle = {};
  let arrowLeftPx = cardWidth / 2;

  if (spotlightRect && !spotlightRect.isBottomNav) {
    const rawLeft = spotlightRect.centerX - cardWidth / 2;
    const clampedLeft = Math.max(16, Math.min(viewportWidth - cardWidth - 16, rawLeft));
    cardLeftStyle = {
      top: `${Math.max(88, spotlightRect.top + spotlightRect.height + 30)}px`,
      left: `${clampedLeft}px`,
    };
    arrowLeftPx = Math.max(24, Math.min(cardWidth - 24, spotlightRect.centerX - clampedLeft));
  } else if (spotlightRect && spotlightRect.isBottomNav) {
    cardLeftStyle = {
      bottom: '84px',
      left: '50%',
      transform: 'translateX(-50%)',
    };
  } else {
    cardLeftStyle = {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    };
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={stage === 'welcome' ? welcomeContent.heading : currentStep?.titleEn}
      className={`cishya-welcome-tour-root ${stage === 'exiting' ? 'tour-fade-out' : ''}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        pointerEvents: 'none',
      }}
    >
      {/* Global Tour Styles: Elevates actual navbar above backdrop so all tabs remain crisp & interactive */}
      <style>{`
        body.cishya-tour-active .glass-nav {
          z-index: 10001 !important;
        }
        body.cishya-tour-active .modal-backdrop {
          z-index: 9999 !important;
        }
        @keyframes welcomeDimFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes welcomeCardEntrance {
          0% {
            opacity: 0;
            transform: translate(-50%, calc(-50% - 24px)) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }
        @keyframes welcomeItemFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes tourSpotlightGlow {
          0% {
            box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.4), 0 0 20px rgba(56, 189, 248, 0.7);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.2), 0 0 32px rgba(56, 189, 248, 0.85);
          }
          100% {
            box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.4), 0 0 20px rgba(56, 189, 248, 0.7);
          }
        }
        .tour-fade-out {
          opacity: 0 !important;
          transition: opacity 0.28s ease !important;
        }
        .cishya-welcome-card {
          animation: ${prefersReducedMotion ? 'welcomeDimFadeIn 0.3s ease' : 'welcomeCardEntrance 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards'};
        }
        .welcome-anim-label {
          animation: ${prefersReducedMotion ? 'none' : 'welcomeItemFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both'};
        }
        .welcome-anim-heading {
          animation: ${prefersReducedMotion ? 'none' : 'welcomeItemFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both'};
        }
        .welcome-anim-desc {
          animation: ${prefersReducedMotion ? 'none' : 'welcomeItemFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both'};
        }
        .welcome-anim-video-trigger {
          animation: ${prefersReducedMotion ? 'none' : 'welcomeItemFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.46s both'};
        }
        .welcome-anim-actions {
          animation: ${prefersReducedMotion ? 'none' : 'welcomeItemFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.52s both'};
        }
      `}</style>

      {/* Dimmed Backdrop:
          - Welcome stage: Deeper dim and blur so welcome card stands out majestically.
          - Tour stage: Gentle translucent dim allowing underlying page views to shine through clearly. */}
      <div
        className="cishya-tour-backdrop"
        onClick={explainerVideoOpen ? undefined : handleDismiss}
        style={{
          position: 'fixed',
          inset: 0,
          background: stage === 'welcome' ? 'rgba(15, 23, 42, 0.52)' : 'rgba(15, 23, 42, 0.48)',
          backdropFilter: stage === 'welcome' ? 'blur(8px)' : 'blur(14px) saturate(140%)',
          WebkitBackdropFilter: stage === 'welcome' ? 'blur(8px)' : 'blur(14px) saturate(140%)',
          transition: 'all 0.35s ease',
          pointerEvents: explainerVideoOpen ? 'none' : 'auto',
          zIndex: 9998,
        }}
      />

      {/* STAGE 1: FIRST WELCOME SECTION */}
      {stage === 'welcome' && (
        <div
          className="cishya-welcome-card"
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 10000,
            width: '92%',
            maxWidth: '430px',
            padding: '3.6rem 2.2rem 2.2rem 2.2rem',
            borderRadius: '1.75rem',
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(248, 250, 252, 0.86) 100%)',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 24px 64px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(56, 189, 248, 0.22), 0 0 32px rgba(56, 189, 248, 0.15)',
            textAlign: 'center',
            boxSizing: 'border-box',
            pointerEvents: explainerVideoOpen ? 'none' : 'auto',
            visibility: explainerVideoOpen ? 'hidden' : 'visible',
            opacity: explainerVideoOpen ? 0 : 1,
            transition: 'opacity 0.25s ease',
          }}
        >
          {/* Overlapping 3D Companion Positioned on Top Edge with zero text coverage */}
          <div
            style={{
              position: 'absolute',
              top: '-52px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '116px',
              height: '116px',
              pointerEvents: 'none',
              zIndex: 10001,
              filter: 'drop-shadow(0 12px 20px rgba(15, 23, 42, 0.2))',
            }}
          >
            <Cishya3DCharacter
              width={116}
              height={116}
              state="excited"
              isMotionPaused={prefersReducedMotion}
            />
          </div>

          {/* Small Luminous Badge Label */}
          <div className="welcome-anim-label" style={{ marginBottom: '0.65rem' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#0284c7',
                background: 'rgba(224, 242, 254, 0.75)',
                border: '1px solid rgba(186, 230, 253, 0.9)',
                padding: '0.3rem 0.75rem',
                borderRadius: '9999px',
              }}
            >
              {welcomeContent.label}
            </span>
          </div>

          {/* Main Welcome Heading */}
          <h2
            className="welcome-anim-heading"
            style={{
              fontSize: '1.55rem',
              fontWeight: 800,
              color: '#090d16',
              margin: '0 0 0.65rem 0',
              lineHeight: 1.25,
              letterSpacing: '-0.02em',
            }}
          >
            {welcomeContent.heading}
          </h2>

          {/* Supporting Description */}
          <p
            className="welcome-anim-desc"
            style={{
              fontSize: '0.92rem',
              lineHeight: 1.55,
              color: '#475569',
              margin: '0 0 1.15rem 0',
              fontWeight: 500,
            }}
          >
            {welcomeContent.description}
          </p>

          {/* Explainer Video Trigger Banner */}
          <button
            type="button"
            onClick={() => setExplainerVideoOpen(true)}
            className="welcome-anim-video-trigger"
            style={{
              width: '100%',
              margin: '0 0 1.35rem 0',
              padding: '0.75rem 0.95rem',
              borderRadius: '1.1rem',
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.07) 0%, rgba(56, 189, 248, 0.13) 100%)',
              border: '1.5px solid rgba(56, 189, 248, 0.38)',
              boxShadow: '0 4px 16px -2px rgba(2, 132, 199, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.85)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onMouseEnter={(e) => {
              if (!prefersReducedMotion) e.currentTarget.style.transform = 'translateY(-1.5px)';
              e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.65)';
              e.currentTarget.style.boxShadow = '0 8px 22px -3px rgba(2, 132, 199, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.9)';
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(56, 189, 248, 0.22) 100%)';
            }}
            onMouseLeave={(e) => {
              if (!prefersReducedMotion) e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.38)';
              e.currentTarget.style.boxShadow = '0 4px 16px -2px rgba(2, 132, 199, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.85)';
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(2, 132, 199, 0.07) 0%, rgba(56, 189, 248, 0.13) 100%)';
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.35)',
              }}
            >
              <Play size={17} fill="#ffffff" style={{ marginLeft: '2px' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0369a1', lineHeight: 1.25 }}>
                {isUz ? "Cishya AI qanday ishlaydi?" : "How Cishya AI Works"}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>
                {isUz ? "2 daqiqali interaktiv tushuntirish videosi" : "2-min interactive explainer video"}
              </div>
            </div>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.22rem 0.55rem',
                borderRadius: '9999px',
                background: 'rgba(2, 132, 199, 0.12)',
                color: '#0284c7',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                flexShrink: 0,
              }}
            >
              {isUz ? "Ko‘rish" : "Watch"}
            </span>
          </button>

          {/* Action Buttons */}
          <div
            className="welcome-anim-actions"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            {/* Primary Action Button */}
            <button
              onClick={handleStartTour}
              style={{
                width: '100%',
                padding: '0.82rem 1.25rem',
                borderRadius: '0.95rem',
                fontSize: '0.94rem',
                fontWeight: 700,
                color: '#ffffff',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                boxShadow: '0 10px 24px -4px rgba(2, 132, 199, 0.45), 0 2px 6px rgba(0, 0, 0, 0.08)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'transform 0.18s ease, box-shadow 0.18s ease',
              }}
              onMouseEnter={(e) => {
                if (!prefersReducedMotion) e.currentTarget.style.transform = 'translateY(-1.5px)';
              }}
              onMouseLeave={(e) => {
                if (!prefersReducedMotion) e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span>{welcomeContent.primaryBtn}</span>
              <ArrowRight size={17} />
            </button>

            {/* Secondary Skip Button */}
            <button
              onClick={handleDismiss}
              style={{
                width: '100%',
                padding: '0.65rem 1rem',
                borderRadius: '0.95rem',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: '#64748b',
                background: 'rgba(241, 245, 249, 0.7)',
                border: '1px solid rgba(203, 213, 225, 0.6)',
                cursor: 'pointer',
                transition: 'color 0.18s ease, background 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#1e293b';
                e.currentTarget.style.background = 'rgba(226, 232, 240, 0.85)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#64748b';
                e.currentTarget.style.background = 'rgba(241, 245, 249, 0.7)';
              }}
            >
              {welcomeContent.skipBtn}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: NAVIGATION TOUR STEP SPOTLIGHT & CARD */}
      {stage === 'tour' && currentStep && (
        <>
          {/* Luminous Spotlight Ring directly framing the authentic navbar button */}
          {spotlightRect && (
            <div
              style={{
                position: 'fixed',
                top: `${spotlightRect.top - 3}px`,
                left: `${spotlightRect.left - 4}px`,
                width: `${spotlightRect.width + 8}px`,
                height: `${spotlightRect.height + 6}px`,
                borderRadius: `${spotlightRect.borderRadius || 9999}px`,
                border: '2px solid #38bdf8',
                boxShadow: prefersReducedMotion
                  ? '0 0 16px rgba(56, 189, 248, 0.7)'
                  : '0 0 0 4px rgba(56, 189, 248, 0.35), 0 0 28px rgba(56, 189, 248, 0.8), inset 0 0 8px rgba(56, 189, 248, 0.25)',
                pointerEvents: 'none',
                zIndex: 10002,
                boxSizing: 'border-box',
                animation: prefersReducedMotion ? 'none' : 'tourSpotlightGlow 2.2s infinite ease-in-out',
                transition: 'all 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          )}

          {/* Explanation Tour Card aligned with active navbar item */}
          <div
            style={{
              position: 'fixed',
              zIndex: 10003,
              ...cardLeftStyle,
              width: '92%',
              maxWidth: `${cardWidth}px`,
              padding: '1.45rem 1.6rem',
              borderRadius: '1.5rem',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.88) 100%)',
              backdropFilter: 'blur(24px) saturate(180%)',
              WebkitBackdropFilter: 'blur(24px) saturate(180%)',
              border: '1.5px solid rgba(255, 255, 255, 0.95)',
              boxShadow: '0 20px 48px -10px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(56, 189, 248, 0.22), 0 0 24px rgba(56, 189, 248, 0.14)',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              boxSizing: 'border-box',
              pointerEvents: 'auto',
            }}
          >
            {/* Top Pointer Chevron pointing toward the spotlighted element in the navbar */}
            {spotlightRect && !spotlightRect.isBottomNav && (
              <div
                style={{
                  position: 'absolute',
                  top: '-7px',
                  left: `${arrowLeftPx}px`,
                  transform: 'translateX(-50%) rotate(45deg)',
                  width: '14px',
                  height: '14px',
                  background: '#ffffff',
                  borderLeft: '1.5px solid rgba(255, 255, 255, 0.95)',
                  borderTop: '1.5px solid rgba(255, 255, 255, 0.95)',
                  boxShadow: '-2px -2px 6px rgba(56, 189, 248, 0.2)',
                  transition: 'left 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            )}

            {/* Header row: Step Counter + Companion Mascot thumbnail + Dismiss button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                {/* Mini Companion Preview beside Tour Card */}
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.85) 0%, rgba(186, 230, 253, 0.6) 100%)',
                    border: '1.5px solid rgba(56, 189, 248, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(2, 132, 199, 0.15)',
                  }}
                >
                  <Cishya3DCharacter
                    width={44}
                    height={44}
                    state={currentStep.companionState || 'excited'}
                    isMotionPaused={prefersReducedMotion}
                  />
                </div>

                {/* Step indicator */}
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: '#0284c7',
                    background: 'rgba(224, 242, 254, 0.75)',
                    border: '1px solid rgba(186, 230, 253, 0.8)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '999px',
                  }}
                >
                  {currentStepIndex + 1} / {TOUR_STEPS.length}
                </span>
              </div>

              {/* Skip / Close Tour */}
              <button
                onClick={handleDismiss}
                aria-label={isUz ? 'O‘tkazib yuborish' : 'Skip tour'}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '0.3rem',
                  borderRadius: '0.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'color 0.18s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#0f172a'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Tour Step Title */}
            <h3
              style={{
                fontSize: '1.22rem',
                fontWeight: 800,
                color: '#090d16',
                margin: '0 0 0.45rem 0',
                lineHeight: 1.3,
                letterSpacing: '-0.01em',
              }}
            >
              {isUz ? currentStep.titleUz : currentStep.titleEn}
            </h3>

            {/* Tour Step Description */}
            <p
              style={{
                fontSize: '0.88rem',
                lineHeight: 1.55,
                color: '#475569',
                margin: '0 0 1.25rem 0',
                fontWeight: 500,
              }}
            >
              {isUz ? currentStep.descUz : currentStep.descEn}
            </p>

            {/* Step Progress Dots */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                marginBottom: '1.15rem',
              }}
            >
              {TOUR_STEPS.map((step, idx) => {
                const isActive = idx === currentStepIndex;
                return (
                  <div
                    key={step.id}
                    style={{
                      width: isActive ? '20px' : '6px',
                      height: '6px',
                      borderRadius: '999px',
                      background: isActive ? '#0284c7' : 'rgba(203, 213, 225, 0.8)',
                      transition: 'all 0.25s ease',
                    }}
                  />
                );
              })}
            </div>

            {/* Tour Navigation Controls */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              {/* Back Button */}
              {currentStepIndex > 0 ? (
                <button
                  onClick={handlePrevStep}
                  style={{
                    padding: '0.55rem 0.85rem',
                    borderRadius: '0.75rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#475569',
                    background: 'rgba(241, 245, 249, 0.85)',
                    border: '1px solid rgba(203, 213, 225, 0.7)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>{isUz ? 'Orqaga' : 'Back'}</span>
                </button>
              ) : (
                <div />
              )}

              {/* Next or Finish Button */}
              <button
                onClick={handleNextStep}
                style={{
                  padding: '0.65rem 1.25rem',
                  borderRadius: '0.75rem',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 6px 16px -3px rgba(2, 132, 199, 0.4)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  marginLeft: 'auto',
                }}
              >
                <span>
                  {currentStepIndex === TOUR_STEPS.length - 1
                    ? isUz
                      ? 'Boshlash'
                      : 'Get started'
                    : isUz
                    ? 'Keyingisi'
                    : 'Next'}
                </span>
                {currentStepIndex === TOUR_STEPS.length - 1 ? (
                  <Check size={15} />
                ) : (
                  <ArrowRight size={15} />
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Cishya AI Intelligence Explainer Video Modal */}
      <CishyaExplainerVideoModal
        isOpen={explainerVideoOpen}
        onClose={() => {
          setExplainerVideoOpen(false);
          setIsVisible(true);
          setStage('welcome');
          setCurrentStepIndex(0);
        }}
        onComplete={() => {
          setExplainerVideoOpen(false);
          setIsVisible(true);
          setStage('welcome');
          setCurrentStepIndex(0);
        }}
        initialLang={language}
      />
    </div>
  );
}
