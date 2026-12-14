/**
 * src/components/arcade/ArcadeView.jsx
 * 
 * IELTS Gamified Practice Arcade for Cishya:
 * - 3 Dedicated Game Category Portals:
 *   1. Interactive Games Box (Houses Lexical Blitz, Grammar Bug Hunter, Collocation Rush)
 *   2. 3D Games Box (Houses 3D Cyber Word Runner & 3D Spatial Engine)
 *   3. 2D Games Box (Houses Flappy Band 9 Retro & 8-Bit Arcade)
 * - Rich vector cover artwork for all 3 categories with liquid glassmorphism.
 * - Score tracking, combo multipliers, and high scores stored in localStorage.
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Sparkles, 
  Timer, 
  Trophy, 
  Flame, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Volume2, 
  VolumeX, 
  ArrowRight, 
  ArrowLeft, 
  Box, 
  Layers, 
  Activity, 
  Lock, 
  Users, 
  Bot, 
  Sliders, 
  Clock 
} from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import { InteractiveCoverArt, ThreeDCoverArt, TwoDCoverArt } from './ArcadeCategoryCovers';
import CyberRunner3D from './games/CyberRunner3D';
import FlappyBand2D from './games/FlappyBand2D';
import GuessTheLiarMafia from './games/GuessTheLiarMafia';
import Mafia3DRoom from './games/Mafia3DRoom';

const VOCAB_QUESTIONS = [
  {
    word: 'Pivotal',
    prompt: 'Select the best Academic IELTS synonym for "Pivotal":',
    options: ['Crucial & decisive', 'Temporary', 'Unimportant', 'Gradual'],
    correct: 0,
    band: '8.5',
    tip: 'Example: "Plays a pivotal role in economic sustainability."'
  },
  {
    word: 'Mitigate',
    prompt: 'What does "Mitigate" mean in IELTS Task 2 essays?',
    options: ['Exaggerate problems', 'Reduce severity or impact', 'Completely ignore', 'Quickly accelerate'],
    correct: 1,
    band: '8.0',
    tip: 'Example: "Governments must implement policies to mitigate climate risks."'
  },
  {
    word: 'Ubiquitous',
    prompt: 'Select the synonym for "Ubiquitous":',
    options: ['Extremely rare', 'Present everywhere', 'Ancient history', 'Dangerously toxic'],
    correct: 1,
    band: '9.0',
    tip: 'Example: "Smartphones have become ubiquitous in modern society."'
  },
  {
    word: 'Paradigm Shift',
    prompt: 'What describes a "Paradigm Shift"?',
    options: ['A minor adjustment', 'A fundamental change in approach', 'A negative setback', 'A temporary pause'],
    correct: 1,
    band: '8.5',
    tip: 'Example: "AI is causing a paradigm shift in language acquisition."'
  },
  {
    word: 'Detrimental',
    prompt: 'The opposite of "Beneficial" is:',
    options: ['Detrimental', 'Substantial', 'Invaluable', 'Paramount'],
    correct: 0,
    band: '8.0',
    tip: 'Example: "Excessive screen time can have a detrimental effect on cognition."'
  },
  {
    word: 'Exemplify',
    prompt: '"Exemplify" is most accurately used to:',
    options: ['Illustrate by example', 'Hide evidence', 'Disprove an argument', 'Translate text'],
    correct: 0,
    band: '8.0',
    tip: 'Example: "Recent statistics exemplify this demographic trend."'
  },
  {
    word: 'Resilience',
    prompt: 'Ability to recover quickly from difficulties is:',
    options: ['Hesitation', 'Resilience', 'Disparity', 'Interdependence'],
    correct: 1,
    band: '8.5',
    tip: 'Example: "Fostering psychological resilience among adolescents."'
  },
  {
    word: 'Paramount',
    prompt: 'Which word means "More important than anything else"?',
    options: ['Trivial', 'Superficial', 'Paramount', 'Secondary'],
    correct: 2,
    band: '8.5',
    tip: 'Example: "Ensuring public safety is of paramount importance."'
  }
];

const GRAMMAR_QUESTIONS = [
  {
    prompt: 'Find the corrected sentence:',
    options: [
      'The informations provided by the government was misleading.',
      'The information provided by the government was misleading.',
      'The informations provided were misleading.',
      'A lot of informations are misleading.'
    ],
    correct: 1,
    rule: '"Information" is uncountable in English and never takes an -s.'
  },
  {
    prompt: 'Spot the correct grammatical comparative:',
    options: [
      'Online education is more easier for students.',
      'Online education is more fast than traditional classes.',
      'Online education is significantly easier for students.',
      'Online education is more better.'
    ],
    correct: 2,
    rule: 'Never combine "more" with comparative suffixes like -er (no "more easier").'
  },
  {
    prompt: 'Choose the grammatically accurate IELTS sentence:',
    options: [
      'I am agree with the author’s proposition.',
      'I agree with the author’s proposition.',
      'I am agree with author viewpoint.',
      'I agreeing with author proposition.'
    ],
    correct: 1,
    rule: '"Agree" is an active verb: say "I agree", never "I am agree".'
  },
  {
    prompt: 'Identify the proper conditional structure:',
    options: [
      'If governments would invest in transit, traffic will decrease.',
      'If governments invest in transit, traffic would have decreased.',
      'If governments invested in transit, traffic would decrease.',
      'If governments will invest in transit, traffic decreases.'
    ],
    correct: 2,
    rule: 'Second conditional uses Simple Past in if-clause + would + bare infinitive.'
  },
  {
    prompt: 'Choose the correct subject-verb agreement:',
    options: [
      'A wide range of socio-economic factors influences the decision.',
      'A wide range of socio-economic factors influence the decision.',
      'A wide range of factors are influencing without verb agreement.',
      'The factors is influencing the outcome.'
    ],
    correct: 0,
    rule: 'The head subject is "A wide range", which takes the singular verb "influences".'
  }
];

const COLLOCATION_PAIRS = [
  { lead: 'Cast', target: 'doubt', full: 'Cast doubt upon' },
  { lead: 'Play', target: 'a pivotal role', full: 'Play a pivotal role' },
  { lead: 'Strike', target: 'a balance', full: 'Strike a balance' },
  { lead: 'Draw', target: 'a conclusion', full: 'Draw a conclusion' },
  { lead: 'Shed', target: 'light on', full: 'Shed light on' },
  { lead: 'Bear', target: 'in mind', full: 'Bear in mind' },
  { lead: 'Pose', target: 'a serious threat', full: 'Pose a serious threat' },
  { lead: 'Take', target: 'precedence over', full: 'Take precedence over' }
];

export default function ArcadeView({ onBack }) {
  const { language } = useTranslation();

  // Navigation category: 'hub' | 'interactive' | '3d' | '2d'
  const [selectedCategory, setSelectedCategory] = useState('hub');

  // 3D games selection: 'menu' | 'mafia_mode_select' | 'mafia_pregame' | 'mafia_room' | 'runner'
  const [active3dGame, setActive3dGame] = useState('menu');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState(false);

  const handleVerifyAdminPassword = (e) => {
    if (e) e.preventDefault();
    if (adminPassword.trim() === '2405') {
      setAdminError(false);
      setShowAdminModal(false);
      setAdminPassword('');
      setActive3dGame('mafia_fullscreen');
    } else {
      setAdminError(true);
    }
  };

  // Handle Exit Mafia Fullscreen on ESC key or postMessage
  useEffect(() => {
    if (active3dGame !== 'mafia_fullscreen') return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          try { document.exitFullscreen(); } catch (err) {}
        }
        setActive3dGame('menu');
      }
    };

    const handleMessage = (e) => {
      if (e.data === 'EXIT_MAFIA' || e.data?.type === 'EXIT_MAFIA') {
        if (document.fullscreenElement) {
          try { document.exitFullscreen(); } catch (err) {}
        }
        setActive3dGame('menu');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleMessage);
    };
  }, [active3dGame]);

  // Interactive drills state: 'menu' | 'vocab' | 'grammar' | 'collocation'
  const [activeGame, setActiveGame] = useState('menu');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedbackState, setFeedbackState] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // High Scores stored in localStorage
  const [highScores, setHighScores] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_arcade_high_scores');
      return saved ? JSON.parse(saved) : { vocab: 0, grammar: 0, collocation: 0 };
    } catch (e) {
      return { vocab: 0, grammar: 0, collocation: 0 };
    }
  });

  const best3D = (() => {
    try {
      return parseInt(localStorage.getItem('cishya_arcade_3d_best') || '0', 10);
    } catch(e) { return 0; }
  })();

  const bestMafia = (() => {
    try {
      return parseInt(localStorage.getItem('cishya_arcade_mafia_best') || '0', 10);
    } catch(e) { return 0; }
  })();

  const best2D = (() => {
    try {
      return parseInt(localStorage.getItem('cishya_arcade_2d_best') || '0', 10);
    } catch(e) { return 0; }
  })();

  // Sound effects generator using Web Audio API
  const playSfx = (type) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'correct') {
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(146.83, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'gameover') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {}
  };

  // Timer Countdown for Interactive Drills
  useEffect(() => {
    if (selectedCategory !== 'interactive' || activeGame === 'menu' || isGameOver) return;

    if (timeLeft <= 0) {
      setIsGameOver(true);
      playSfx('gameover');
      setHighScores((prev) => {
        const next = { ...prev, [activeGame]: Math.max(prev[activeGame] || 0, score) };
        try {
          localStorage.setItem('cishya_arcade_high_scores', JSON.stringify(next));
        } catch (e) {}
        return next;
      });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedCategory, activeGame, timeLeft, isGameOver, score]);

  const startNewGame = (gameKey) => {
    setActiveGame(gameKey);
    setScore(0);
    setStreak(0);
    setTimeLeft(45);
    setCurrentIndex(0);
    setSelectedOption(null);
    setFeedbackState(null);
    setIsGameOver(false);
  };

  const handleSelectOption = (idx) => {
    if (selectedOption !== null || isGameOver) return;
    setSelectedOption(idx);

    const isVocab = activeGame === 'vocab';
    const currentQ = isVocab ? VOCAB_QUESTIONS[currentIndex] : GRAMMAR_QUESTIONS[currentIndex];
    const isCorrect = idx === currentQ.correct;

    if (isCorrect) {
      playSfx('correct');
      const multiplier = Math.min(3, 1 + Math.floor(streak / 2));
      const points = 100 * multiplier;
      setScore((s) => s + points);
      setStreak((st) => st + 1);
      setFeedbackState('correct');
    } else {
      playSfx('wrong');
      setStreak(0);
      setFeedbackState('wrong');
    }

    setTimeout(() => {
      setSelectedOption(null);
      setFeedbackState(null);
      const list = isVocab ? VOCAB_QUESTIONS : GRAMMAR_QUESTIONS;
      setCurrentIndex((prev) => (prev + 1) % list.length);
    }, 750);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1.5rem 3rem 1.5rem' }}>
      {/* Arcade Header Banner */}
      <div
        className="glass-panel"
        style={{
          padding: '1.75rem 2rem',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 27, 75, 0.7) 100%)',
          border: '1.5px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(6, 182, 212, 0.4)',
              color: '#fff'
            }}
          >
            <Gamepad2 size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'uz' ? 'IELTS Arkada' : 'IELTS Arcade'}
              </h1>
              {selectedCategory === 'hub' ? (
                <span className="glass-badge" style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                  ⚡ GAMIFIED ARENA
                </span>
              ) : (
                <span className="glass-badge" style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.4)' }}>
                  {selectedCategory === 'interactive' ? '⚡ INTERACTIVE' : selectedCategory === '3d' ? '🎮 3D SPATIAL' : '🕹️ 2D RETRO'}
                </span>
              )}
            </div>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {selectedCategory === 'hub' && (
                language === 'uz'
                  ? '3D, 2D va Interaktiv o‘yinlar orqali ingliz tili reflekslaringizni oshiring'
                  : 'Select an arcade zone: 3D Spatial, 2D Retro, or High-Reflex Interactive Drills'
              )}
              {selectedCategory === 'interactive' && (
                language === 'uz'
                  ? 'Interaktiv o‘yinlar: Lexical Blitz, Grammar Bug Hunter va Collocation Rush'
                  : 'Interactive Drills: Lexical Blitz, Grammar Bug Hunter, and Collocation Rush'
              )}
              {selectedCategory === '3d' && (
                language === 'uz' ? '3D O‘yinlar: Guess The Liar (Mafia) & 3D Cyber Runner' : '3D Spatial Arena: Guess The Liar (Mafia) & 3D Cyber Runner'
              )}
              {selectedCategory === '2d' && (
                language === 'uz' ? '2D O‘yinlar: Flappy Band 9 Retro' : '2D Retro Arcade: Flappy Band 9 Retro'
              )}
            </p>
          </div>
        </div>

        {/* Global Controls & Category Breadcrumbs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="glass-button"
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.78rem',
              color: soundEnabled ? '#38bdf8' : 'var(--text-muted)'
            }}
            title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="glass-button"
              style={{
                padding: '0.5rem 0.95rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                cursor: 'pointer'
              }}
              title="Back to Other Hub"
            >
              <ArrowLeft size={16} />
              <span>{language === 'uz' ? 'Boshqa bo‘limga qaytish' : 'Back to Other'}</span>
            </button>
          )}

          {selectedCategory !== 'hub' && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('hub');
                setActiveGame('menu');
                setActive3dGame('menu');
              }}
              className="glass-button"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <ArrowLeft size={16} />
              <span>{language === 'uz' ? 'Barcha Toifalar' : 'All Categories'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          1. CATEGORY PORTALS HUB (3 BOXES: 3D, 2D, INTERACTIVE)
          ======================================================== */}
      {selectedCategory === 'hub' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
          
          {/* BOX 1: INTERACTIVE GAMES (HOUSES THE 2-3 RAPID DRILLS) */}
          <div
            className="glass-panel arcade-portal-card"
            style={{
              borderRadius: '24px',
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(99, 102, 241, 0.12) 100%)',
              border: '1.5px solid rgba(56, 189, 248, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.4)',
              transition: 'transform 0.25s ease, border-color 0.25s ease'
            }}
          >
            <div>
              {/* Visual Cover Artwork */}
              <InteractiveCoverArt />

              {/* Box Details */}
              <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="glass-badge" style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                    ⚡ 3 DRILLS AVAILABLE
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700 }}>
                    <Trophy size={15} />
                    <span>{(highScores.vocab || 0) + (highScores.grammar || 0) + (highScores.collocation || 0)} pts</span>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  {language === 'uz' ? 'Interaktiv O‘yinlar' : 'Interactive Games'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'Tezkor akademik mashqlar: Lexical Blitz, Grammar Bug Hunter va Collocation Rush o‘yinlari.'
                    : 'Rapid-fire IELTS micro-drills: Lexical Blitz, Grammar Bug Hunter, and Collocation Rush.'}
                </p>

                {/* Sub-games list chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#7dd3fc', fontWeight: 600 }}>
                    ⚡ Lexical Blitz (45s)
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#d8b4fe', fontWeight: 600 }}>
                    🐛 Grammar Bug Hunter
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#6ee7b7', fontWeight: 600 }}>
                    🔗 Collocation Rush
                  </span>
                </div>
              </div>
            </div>

            {/* Action Launch Button */}
            <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('interactive');
                  setActiveGame('menu');
                }}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '16px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(2, 132, 199, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'transform 0.15s ease'
                }}
              >
                <span>{language === 'uz' ? 'Interaktiv O‘yinlarga Kirish' : 'Open Interactive Games'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* BOX 2: 3D GAMES (SPATIAL & WEBGL GAMES) */}
          <div
            className="glass-panel arcade-portal-card"
            style={{
              borderRadius: '24px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(6, 182, 212, 0.12) 100%)',
              border: '1.5px solid rgba(16, 185, 129, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.4)',
              transition: 'transform 0.25s ease, border-color 0.25s ease'
            }}
          >
            <div>
              {/* Visual Cover Artwork */}
              <ThreeDCoverArt />

              {/* Box Details */}
              <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="glass-badge" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                    🎮 3D SPATIAL ENGINE
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700 }}>
                    <Trophy size={15} />
                    <span>{Math.max(best3D, bestMafia)} pts</span>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  {language === 'uz' ? '3D O‘yinlar' : '3D Games'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'Fazoviy 3D o‘yinlar: Guess The Liar (Mafiya tergov xonasi) va 3D Cyber Word Runner poygasi.'
                    : 'Immersive 3D gaming: Guess The Liar (Mafia deduction chamber) and high-velocity 3D Cyber Word Runner.'}
                </p>

                {/* Sub-games list chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', fontWeight: 600 }}>
                    🕵️ Guess The Liar: Mafia
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#6ee7b7', fontWeight: 600 }}>
                    🚀 3D Cyber Word Runner
                  </span>
                </div>
              </div>
            </div>

            {/* Action Launch Button */}
            <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('3d');
                  setActive3dGame('menu');
                }}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '16px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #059669, #0284c7)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(5, 150, 105, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'transform 0.15s ease'
                }}
              >
                <span>{language === 'uz' ? '3D O‘yinlarga Kirish' : 'Enter 3D Arena'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* BOX 3: 2D GAMES (RETRO SYNTHWAVE & PIXEL ARCADE) */}
          <div
            className="glass-panel arcade-portal-card"
            style={{
              borderRadius: '24px',
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(139, 92, 246, 0.12) 100%)',
              border: '1.5px solid rgba(236, 72, 153, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.4)',
              transition: 'transform 0.25s ease, border-color 0.25s ease'
            }}
          >
            <div>
              {/* Visual Cover Artwork */}
              <TwoDCoverArt />

              {/* Box Details */}
              <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="glass-badge" style={{ color: '#f472b6', borderColor: 'rgba(244, 114, 182, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                    🕹️ 8-BIT RETRO NOSTALGIA
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700 }}>
                    <Trophy size={15} />
                    <span>{best2D} pts</span>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  {language === 'uz' ? '2D O‘yinlar' : '2D Games'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'Klassik 2D arkada: Flappy Band 9 va 8-bit retrospektiv mashqlar orqali band darajangizni oshiring.'
                    : 'Classic 2D retro arcade: Flap through official IELTS band score gates in Flappy Band 9 Retro.'}
                </p>

                {/* Sub-games list chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(236, 72, 153, 0.12)', border: '1px solid rgba(236, 72, 153, 0.3)', color: '#f472b6', fontWeight: 600 }}>
                    🐥 Flappy Band 9 Retro
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.12)', border: '1px solid rgba(139, 92, 246, 0.3)', color: '#c084fc', fontWeight: 600 }}>
                    👾 8-Bit Pixel Arcade
                  </span>
                </div>
              </div>
            </div>

            {/* Action Launch Button */}
            <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
              <button
                type="button"
                onClick={() => setSelectedCategory('2d')}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '16px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #db2777, #7c3aed)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(219, 39, 119, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'transform 0.15s ease'
                }}
              >
                <span>{language === 'uz' ? '2D O‘yinlarga Kirish' : 'Play 2D Arcade'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================
          2. INTERACTIVE GAMES SUB-VIEW (THE 3 DRILLS)
          ======================================================== */}
      {selectedCategory === 'interactive' && activeGame === 'menu' && (
        <div>
          {/* Subheader */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: 0 }}>
              {language === 'uz' ? 'Interaktiv Mashqlar' : 'Interactive Drills'}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory('hub')}
              className="glass-button"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '12px',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <ArrowLeft size={16} />
              <span>{language === 'uz' ? 'Arkada Toifalariga Qaytish' : 'Back to Categories'}</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {/* Drill 1: Lexical Blitz */}
            <div
              className="glass-panel"
              style={{
                padding: '2rem',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(99, 102, 241, 0.15) 100%)',
                border: '1.5px solid rgba(56, 189, 248, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '2rem' }}>⚡</span>
                  <span className="glass-badge" style={{ color: '#38bdf8', fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                    45s SPRINT
                  </span>
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  Lexical Blitz
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.5, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'Band 8-9 darajadagi akademik so‘zlar va sinonimlarni vaqtga qarshi tezkor toping.'
                    : 'Fast-paced academic vocabulary challenge. Spot high-band synonyms and precise meanings under the clock.'}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#f59e0b', fontWeight: 700, marginBottom: '1.5rem' }}>
                  <Trophy size={16} />
                  <span>{language === 'uz' ? 'Yuqori ball:' : 'Personal Best:'} {highScores.vocab || 0} pts</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startNewGame('vocab')}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 20px rgba(2, 132, 199, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>{language === 'uz' ? 'Boshlash' : 'Play Lexical Blitz'}</span>
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Drill 2: Grammar Bug Hunter */}
            <div
              className="glass-panel"
              style={{
                padding: '2rem',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(236, 72, 153, 0.15) 100%)',
                border: '1.5px solid rgba(168, 85, 247, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '2rem' }}>🐛</span>
                  <span className="glass-badge" style={{ color: '#c084fc', fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                    GRA ACCURACY
                  </span>
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  Grammar Bug Hunter
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.5, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'IELTS talabalari tez-tez yo‘l qo‘yadigan xatolarni aniqlang va to‘g‘ri variantni tanlang.'
                    : 'Hunt down frequent grammatical pitfalls: subject-verb agreement, countable nouns, and conditional slips.'}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#f59e0b', fontWeight: 700, marginBottom: '1.5rem' }}>
                  <Trophy size={16} />
                  <span>{language === 'uz' ? 'Yuqori ball:' : 'Personal Best:'} {highScores.grammar || 0} pts</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startNewGame('grammar')}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #9333ea, #db2777)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 20px rgba(147, 51, 234, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>{language === 'uz' ? 'Boshlash' : 'Play Bug Hunter'}</span>
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Drill 3: Collocation Rush */}
            <div
              className="glass-panel"
              style={{
                padding: '2rem',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 182, 212, 0.15) 100%)',
                border: '1.5px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '2rem' }}>🔗</span>
                  <span className="glass-badge" style={{ color: '#34d399', fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                    NATIVE COLLOCATIONS
                  </span>
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                  Collocation Rush
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.5, margin: '0 0 1.25rem 0' }}>
                  {language === 'uz'
                    ? 'IELTS imtihonida yuqori ball olib keluvchi tabiiy inglizcha iboralarni birlashtiring.'
                    : 'Master high-yield lexical combinations like "cast doubt" and "strike a balance" in rapid-fire rounds.'}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#f59e0b', fontWeight: 700, marginBottom: '1.5rem' }}>
                  <Trophy size={16} />
                  <span>{language === 'uz' ? 'Yuqori ball:' : 'Personal Best:'} {highScores.collocation || 0} pts</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startNewGame('collocation')}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #059669, #0284c7)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 20px rgba(5, 150, 105, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>{language === 'uz' ? 'Boshlash' : 'Play Collocation Rush'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          3. ACTIVE INTERACTIVE DRILL GAMEPLAY
          ======================================================== */}
      {selectedCategory === 'interactive' && activeGame !== 'menu' && !isGameOver && (
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          {/* Live HUD: Score, Streak, Timer */}
          <div
            className="glass-panel"
            style={{
              padding: '1rem 1.5rem',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              background: 'rgba(15, 23, 42, 0.75)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  SCORE
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38bdf8' }}>
                  {score}
                </div>
              </div>

              {streak > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#f59e0b', fontWeight: 800, fontSize: '1.1rem' }}>
                  <Flame size={20} />
                  <span>{streak}x COMBO!</span>
                </div>
              )}
            </div>

            {/* Circular / Pill Timer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 1rem',
                borderRadius: '12px',
                background: timeLeft <= 10 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.15)',
                border: timeLeft <= 10 ? '1px solid #ef4444' : '1px solid rgba(56, 189, 248, 0.3)',
                color: timeLeft <= 10 ? '#ef4444' : '#38bdf8',
                fontWeight: 800,
                fontSize: '1.15rem'
              }}
            >
              <Timer size={18} />
              <span>{timeLeft}s</span>
            </div>
          </div>

          {/* Question Card */}
          {(() => {
            const isVocab = activeGame === 'vocab';
            const isGrammar = activeGame === 'grammar';
            const q = isVocab ? VOCAB_QUESTIONS[currentIndex] : isGrammar ? GRAMMAR_QUESTIONS[currentIndex] : null;

            if (activeGame === 'collocation') {
              const pair = COLLOCATION_PAIRS[currentIndex % COLLOCATION_PAIRS.length];
              const distractors = ['trouble', 'confusion', 'disaster', 'argument', 'speed', 'mistake'];
              const currentOptions = [pair.target, distractors[0], distractors[1], distractors[2]].sort();

              return (
                <div
                  className="glass-panel"
                  style={{
                    padding: '2rem',
                    borderRadius: '24px',
                    textAlign: 'center',
                    background: 'rgba(15, 23, 42, 0.65)'
                  }}
                >
                  <span className="glass-badge" style={{ color: '#34d399', marginBottom: '0.75rem', display: 'inline-block' }}>
                    COLLOCATION LINK
                  </span>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', marginBottom: '1.5rem' }}>
                    "{pair.lead} ______"
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                    {currentOptions.map((opt, i) => {
                      const isCorrect = opt === pair.target;
                      let bg = 'rgba(255, 255, 255, 0.05)';
                      if (selectedOption === i) {
                        bg = isCorrect ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)';
                      }
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            if (selectedOption !== null) return;
                            setSelectedOption(i);
                            if (isCorrect) {
                              playSfx('correct');
                              setScore((s) => s + 150);
                              setStreak((st) => st + 1);
                            } else {
                              playSfx('wrong');
                              setStreak(0);
                            }
                            setTimeout(() => {
                              setSelectedOption(null);
                              setCurrentIndex((c) => c + 1);
                            }, 600);
                          }}
                          style={{
                            padding: '1rem',
                            borderRadius: '16px',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            background: bg,
                            color: '#fff',
                            fontSize: '1rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            return (
              <div
                className="glass-panel"
                style={{
                  padding: '2.25rem',
                  borderRadius: '24px',
                  background: 'rgba(15, 23, 42, 0.75)',
                  boxShadow: '0 20px 45px rgba(0, 0, 0, 0.5)'
                }}
              >
                {isVocab && (
                  <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <span className="glass-badge" style={{ color: '#38bdf8', marginBottom: '0.5rem', display: 'inline-block' }}>
                      BAND {q.band} VOCABULARY
                    </span>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', margin: '0.25rem 0' }}>
                      {q.word}
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0 0 0' }}>
                      {q.prompt}
                    </p>
                  </div>
                )}

                {isGrammar && (
                  <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <span className="glass-badge" style={{ color: '#c084fc', marginBottom: '0.5rem', display: 'inline-block' }}>
                      IELTS GRAMMAR HUNT
                    </span>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', margin: '0.5rem 0' }}>
                      {q.prompt}
                    </h3>
                  </div>
                )}

                {/* Multiple Choice Option Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {q.options.map((opt, i) => {
                    const isSelected = selectedOption === i;
                    const isAnswer = i === q.correct;
                    let btnBg = 'rgba(255, 255, 255, 0.04)';
                    let border = '1px solid rgba(255, 255, 255, 0.12)';

                    if (selectedOption !== null) {
                      if (isAnswer) {
                        btnBg = 'rgba(16, 185, 129, 0.25)';
                        border = '1.5px solid #10b981';
                      } else if (isSelected && !isAnswer) {
                        btnBg = 'rgba(239, 68, 68, 0.25)';
                        border = '1.5px solid #ef4444';
                      }
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectOption(i)}
                        disabled={selectedOption !== null}
                        style={{
                          padding: '1.1rem 1.4rem',
                          borderRadius: '16px',
                          border,
                          background: btnBg,
                          color: '#fff',
                          textAlign: 'left',
                          fontSize: '0.95rem',
                          fontWeight: 600,
                          cursor: selectedOption !== null ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span>{opt}</span>
                        {selectedOption !== null && isAnswer && <CheckCircle2 size={18} color="#10b981" />}
                        {selectedOption !== null && isSelected && !isAnswer && <XCircle size={18} color="#ef4444" />}
                      </button>
                    );
                  })}
                </div>

                {/* Tip Reveal on Answer */}
                {selectedOption !== null && (q.tip || q.rule) && (
                  <div
                    style={{
                      marginTop: '1.25rem',
                      padding: '0.85rem 1.15rem',
                      borderRadius: '12px',
                      background: 'rgba(56, 189, 248, 0.1)',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      color: '#e0f2fe',
                      fontSize: '0.82rem',
                      lineHeight: 1.5,
                      animation: 'fadeIn 0.2s ease-out'
                    }}
                  >
                    💡 {q.tip || q.rule}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ========================================================
          4. INTERACTIVE DRILL GAME OVER MODAL
          ======================================================== */}
      {selectedCategory === 'interactive' && isGameOver && (
        <div
          className="glass-panel"
          style={{
            maxWidth: '520px',
            margin: '2rem auto',
            padding: '2.5rem 2rem',
            borderRadius: '28px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 27, 75, 0.95) 100%)',
            border: '2px solid rgba(56, 189, 248, 0.4)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)'
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏆</div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
            {language === 'uz' ? 'Vaqt Tugadi!' : 'Time’s Up!'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 1.5rem 0' }}>
            {language === 'uz' ? 'Ajoyib natija! Reflekslaringizni oshirishda davom eting.' : 'Outstanding reflex drill! Keep training your fast IELTS instincts.'}
          </p>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '2rem',
              display: 'flex',
              justifyContent: 'space-around'
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>FINAL SCORE</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#38bdf8' }}>{score}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>BEST RECORD</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b' }}>
                {Math.max(highScores[activeGame] || 0, score)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => startNewGame(activeGame)}
              style={{
                flex: 1,
                padding: '0.85rem 1.5rem',
                borderRadius: '14px',
                border: 'none',
                background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.92rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <RotateCcw size={16} />
              <span>{language === 'uz' ? 'Qayta o‘ynash' : 'Play Again'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveGame('menu')}
              className="glass-button"
              style={{
                flex: 1,
                padding: '0.85rem 1.5rem',
                borderRadius: '14px',
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#fff'
              }}
            >
              {language === 'uz' ? 'Mashqlar Menyusi' : 'All Drills'}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          5. 3D GAMES VIEW
          ======================================================== */}
      {selectedCategory === '3d' && (
        <>
          {active3dGame === 'menu' && (
            <div>
              {/* Subheader */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    {language === 'uz' ? '3D O‘yinlar Tanlovi' : '3D Games Selection'}
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {language === 'uz' ? 'O‘ynash uchun 3D o‘yinlardan birini tanlang' : 'Choose a 3D gaming experience to launch'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('hub')}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '12px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <ArrowLeft size={16} />
                  <span>{language === 'uz' ? 'Arkada Toifalariga Qaytish' : 'Back to Categories'}</span>
                </button>
              </div>

              {/* 3D Games Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
                
                {/* 3D Game 1: Guess The Liar (Mafia) */}
                <div
                  className="glass-panel"
                  style={{
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(30, 10, 25, 0.15) 100%)',
                    border: '1.5px solid rgba(239, 68, 68, 0.4)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
                    transition: 'transform 0.25s ease, border-color 0.25s ease'
                  }}
                >
                  <div>
                    {/* Visual Cover Artwork with Rounded Corners */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '240px',
                        overflow: 'hidden',
                        borderRadius: '22px 22px 0 0',
                        background: '#0a0d16'
                      }}
                    >
                      <img
                        src="/assets/arcade/guess-the-liar-mafia.jpg"
                        alt="Guess The Liar: Mafia"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                          borderRadius: '22px 22px 0 0',
                          transition: 'transform 0.3s ease'
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '60px',
                          background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95), transparent)'
                        }}
                      />
                    </div>

                    {/* Card Body */}
                    <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span className="glass-badge" style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                          🕵️ 3D NOIR MYSTERY
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700 }}>
                          <Trophy size={15} />
                          <span>{bestMafia} pts</span>
                        </div>
                      </div>

                      <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                        Guess The Liar: Mafia
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                        {language === 'uz'
                          ? '3D tergov xonasi: 3 ta mafiya gumonlanuvchisining ko‘rsatmalarini tergov qiling, ularning vaqtlari va alibilaridagi ziddiyatlarni fosh qiling!'
                          : '3D deduction chamber: Interrogate 3 syndicate suspects, detect contradictory alibis, and expose the mafia liar under pressure!'}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', fontWeight: 600 }}>
                          🕵️ Suspect Interrogation
                        </span>
                        <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#6ee7b7', fontWeight: 600 }}>
                          ✓ Truth vs Lie Analysis
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Play Button */}
                  <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowAdminModal(true)}
                      style={{
                        width: '100%',
                        padding: '0.9rem',
                        borderRadius: '16px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #ef4444, #991b1b)',
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        boxShadow: '0 8px 24px rgba(239, 68, 68, 0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'transform 0.15s ease'
                      }}
                    >
                      <span>{language === 'uz' ? 'O‘ynash (Guess The Liar)' : 'Play Guess The Liar'}</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>

                {/* 3D Game 2: 3D Cyber Word Runner (MARKED AS SOON) */}
                <div
                  className="glass-panel"
                  style={{
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(6, 182, 212, 0.08) 100%)',
                    border: '1.5px solid rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 20px 45px rgba(0, 0, 0, 0.35)',
                    opacity: 0.85
                  }}
                >
                  <div>
                    {/* Visual Cover Artwork */}
                    <div style={{ filter: 'grayscale(0.35) brightness(0.9)' }}>
                      <ThreeDCoverArt />
                    </div>

                    {/* Card Body */}
                    <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span className="glass-badge" style={{ color: '#f59e0b', borderColor: '#f59e0b', fontSize: '0.72rem', padding: '0.2rem 0.65rem', fontWeight: 800 }}>
                          ⏳ SOON
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.78rem', fontWeight: 700 }}>
                          <Clock size={15} />
                          <span>{language === 'uz' ? 'Kutilmoqda' : 'In Dev'}</span>
                        </div>
                      </div>

                      <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#e2e8f0', margin: '0 0 0.5rem 0' }}>
                        3D Cyber Word Runner
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                        {language === 'uz'
                          ? 'Tezkor 3D poyga: Band 8.5+ akademik so‘zlarni to‘plang va grammatika tuzoqlaridan qoching (Tez Kunda).'
                          : 'High-speed 3D perspective runner: Collect Band 8.5+ vocabulary orbs and dodge low-band grammar traps (Coming Soon).'}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#94a3b8', fontWeight: 600 }}>
                          🚀 3D Highway
                        </span>
                        <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#94a3b8', fontWeight: 600 }}>
                          ⏳ SOON
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Disabled SOON Button */}
                  <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
                    <button
                      type="button"
                      disabled
                      style={{
                        width: '100%',
                        padding: '0.9rem',
                        borderRadius: '16px',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: '#94a3b8',
                        fontWeight: 800,
                        fontSize: '0.92rem',
                        cursor: 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        opacity: 0.8
                      }}
                    >
                      <Clock size={16} />
                      <span>{language === 'uz' ? 'Tez Kunda (SOON)' : 'Coming Soon (SOON)'}</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Admin Prototype Access Modal */}
              {showAdminModal && (
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.85)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1.5rem'
                  }}
                >
                  <div
                    className="glass-panel"
                    style={{
                      maxWidth: '460px',
                      width: '100%',
                      padding: '2.5rem 2rem',
                      borderRadius: '26px',
                      background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 10, 20, 0.98) 100%)',
                      border: '1.5px solid rgba(239, 68, 68, 0.45)',
                      boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
                      textAlign: 'center',
                      position: 'relative'
                    }}
                  >
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '20px',
                        background: 'linear-gradient(135deg, #ef4444, #991b1b)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1.25rem auto',
                        boxShadow: '0 10px 25px rgba(239, 68, 68, 0.4)',
                        color: '#fff'
                      }}
                    >
                      <Lock size={32} />
                    </div>

                    <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                      {language === 'uz' ? 'Prototip Tergov Xonasi' : 'Mafia 3D Prototype'}
                    </h3>

                    <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.6, margin: '0 0 1.5rem 0' }}>
                      {language === 'uz'
                        ? "Ushbu o‘yin ayni paytda ishlab chiqilmoqda. Prototipni ko‘rish uchun admin parolini kiriting."
                        : "This game is currently being developed. You can check the early 3D prototype by logging in."}
                    </p>

                    <form onSubmit={handleVerifyAdminPassword}>
                      <div style={{ marginBottom: '1.25rem', textAlign: 'left' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700, marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                          {language === 'uz' ? 'Admin Paroli:' : 'Admin Password:'}
                        </label>
                        <input
                          type="password"
                          autoFocus
                          value={adminPassword}
                          onChange={(e) => {
                            setAdminPassword(e.target.value);
                            setAdminError(false);
                          }}
                          placeholder="••••"
                          style={{
                            width: '100%',
                            padding: '0.85rem 1.15rem',
                            borderRadius: '14px',
                            border: adminError ? '2px solid #ef4444' : '1.5px solid rgba(255, 255, 255, 0.15)',
                            background: 'rgba(0, 0, 0, 0.45)',
                            color: '#fff',
                            fontSize: '1.2rem',
                            letterSpacing: '0.2em',
                            textAlign: 'center',
                            outline: 'none',
                            boxSizing: 'border-box'
                          }}
                        />
                        {adminError && (
                          <div style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 700, marginTop: '0.4rem', textAlign: 'center' }}>
                            {language === 'uz' ? 'Parol noto‘g‘ri! Qaytadan urinib ko‘ring.' : 'Incorrect password! Please try again.'}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                          type="submit"
                          style={{
                            flex: 1,
                            padding: '0.85rem',
                            borderRadius: '14px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #ef4444, #991b1b)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.92rem',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(239, 68, 68, 0.4)'
                          }}
                        >
                          {language === 'uz' ? 'Kirish' : 'Unlock Prototype'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAdminModal(false);
                            setAdminPassword('');
                            setAdminError(false);
                          }}
                          className="glass-button"
                          style={{
                            padding: '0.85rem 1.25rem',
                            borderRadius: '14px',
                            color: '#94a3b8',
                            fontWeight: 700,
                            fontSize: '0.92rem'
                          }}
                        >
                          {language === 'uz' ? 'Bekor qilish' : 'Cancel'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              SUB-SCREEN 1: MAFIA MODE SELECTION (Solo with AI vs Friends)
              ========================================================== */}
          {active3dGame === 'mafia_mode_select' && (
            <div style={{ maxWidth: '820px', margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    {language === 'uz' ? 'O‘yin Rejimini Tanlang' : 'Select Game Mode'}
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.86rem', color: '#94a3b8' }}>
                    Guess The Liar: Mafia — 3D Prototype
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActive3dGame('menu')}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '12px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <ArrowLeft size={16} />
                  <span>{language === 'uz' ? '3D Menyuga Qaytish' : 'Back to 3D Selection'}</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {/* Mode 1: Solo with AI (Active) */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '2.25rem 2rem',
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(30, 10, 25, 0.25) 100%)',
                    border: '1.5px solid rgba(239, 68, 68, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 15px 35px rgba(0, 0, 0, 0.45)'
                  }}
                >
                  <div>
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, #ef4444, #991b1b)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        marginBottom: '1.25rem',
                        boxShadow: '0 8px 20px rgba(239, 68, 68, 0.35)'
                      }}
                    >
                      <Bot size={28} />
                    </div>
                    <span className="glass-badge" style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem', marginBottom: '0.75rem', display: 'inline-block' }}>
                      🔥 ACTIVE PROTOTYPE
                    </span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                      Solo with AI
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.55, margin: '0 0 1.5rem 0' }}>
                      {language === 'uz'
                        ? '3D dumaloq stolda 7 ta sun’iy intellekt gumonlanuvchisi bilan tergov olib boring. Alibilarni tahlil qiling va yolg‘onchini fosh eting.'
                        : 'Investigate alongside 7 specialized AI suspects around the 3D rounded table. Analyze testimonies and detect linguistic deception.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActive3dGame('mafia_pregame')}
                    style={{
                      width: '100%',
                      padding: '0.9rem',
                      borderRadius: '16px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #ef4444, #991b1b)',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      cursor: 'pointer',
                      boxShadow: '0 8px 20px rgba(239, 68, 68, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span>{language === 'uz' ? 'Solo Rejimini Tanlash' : 'Select Solo with AI'}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>

                {/* Mode 2: Play with Friends (Marked as SOON) */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '2.25rem 2rem',
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.02) 100%)',
                    border: '1.5px solid rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    opacity: 0.8
                  }}
                >
                  <div>
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#94a3b8',
                        marginBottom: '1.25rem'
                      }}
                    >
                      <Users size={28} />
                    </div>
                    <span className="glass-badge" style={{ color: '#f59e0b', borderColor: '#f59e0b', fontSize: '0.72rem', padding: '0.2rem 0.65rem', marginBottom: '0.75rem', display: 'inline-block', fontWeight: 800 }}>
                      ⏳ SOON
                    </span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e2e8f0', margin: '0 0 0.5rem 0' }}>
                      Play with Friends
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.55, margin: '0 0 1.5rem 0' }}>
                      {language === 'uz'
                        ? 'Do‘stlaringiz bilan real vaqtda ovozli WebRTC orqali 3D xonada to‘planish imkoniyati (Tez Kunda).'
                        : 'Real-time spatial multiplayer room with WebRTC voice communication for friend matchmaking (Coming Soon).'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled
                    style={{
                      width: '100%',
                      padding: '0.9rem',
                      borderRadius: '16px',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      background: 'rgba(255, 255, 255, 0.08)',
                      color: '#94a3b8',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      cursor: 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <Clock size={16} />
                    <span>{language === 'uz' ? 'Tez Kunda (SOON)' : 'Coming Soon'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              SUB-SCREEN 2: PRE-GAME LOBBY (Settings marked SOON, Start Game active)
              ========================================================== */}
          {active3dGame === 'mafia_pregame' && (
            <div
              className="glass-panel"
              style={{
                maxWidth: '620px',
                margin: '1.5rem auto',
                padding: '2.5rem 2.25rem',
                borderRadius: '28px',
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(25, 10, 20, 0.98) 100%)',
                border: '1.5px solid rgba(239, 68, 68, 0.4)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    {language === 'uz' ? 'Tergov Xonasi Sozlamalari' : 'Interrogation Chamber Setup'}
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.86rem', color: '#94a3b8' }}>
                    Guess The Liar: Mafia — Solo Mode
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActive3dGame('mafia_mode_select')}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 0.85rem',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: '#fff'
                  }}
                >
                  ← {language === 'uz' ? 'Orqaga' : 'Back'}
                </button>
              </div>

              {/* Option 1: Appearance Settings (Marked as SOON) */}
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: '18px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#94a3b8'
                    }}
                  >
                    <Sliders size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#e2e8f0', fontSize: '0.98rem' }}>
                      {language === 'uz' ? 'Tashqi Ko‘rinish Sozlamalari' : 'Appearance Settings'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {language === 'uz' ? 'Kiyim, ranglar va aksessuarlar tanlovi' : 'Suit, color scheme & accessory customization'}
                    </div>
                  </div>
                </div>

                <span className="glass-badge" style={{ color: '#f59e0b', borderColor: '#f59e0b', fontSize: '0.72rem', padding: '0.2rem 0.6rem', fontWeight: 800 }}>
                  ⏳ SOON
                </span>
              </div>

              {/* Option 2: Character Avatar Selection (Marked as SOON) */}
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: '18px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  marginBottom: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#94a3b8'
                    }}
                  >
                    <Users size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#e2e8f0', fontSize: '0.98rem' }}>
                      {language === 'uz' ? 'Qahramonni Tanlash' : 'Character Appearance'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {language === 'uz' ? 'Boshqa 3D personaj tanlash' : 'Select alternate 3D detective character model'}
                    </div>
                  </div>
                </div>

                <span className="glass-badge" style={{ color: '#f59e0b', borderColor: '#f59e0b', fontSize: '0.72rem', padding: '0.2rem 0.6rem', fontWeight: 800 }}>
                  ⏳ SOON
                </span>
              </div>

              {/* Start the Game Button (ACTIVE) */}
              <button
                type="button"
                onClick={() => setActive3dGame('mafia_room')}
                style={{
                  width: '100%',
                  padding: '1.05rem',
                  borderRadius: '18px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)',
                  color: '#fff',
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  letterSpacing: '0.02em',
                  cursor: 'pointer',
                  boxShadow: '0 12px 30px rgba(239, 68, 68, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.65rem'
                }}
              >
                <span>{language === 'uz' ? 'O‘yinni Boshlash' : 'Start the Game'}</span>
                <ArrowRight size={22} />
              </button>
            </div>
          )}

          {/* ==========================================================
              SUB-SCREEN 3: 3D MAFIA ROOM (8 Players, Rounded Table, No Lamp, Eye-Opening Animation, 1st/3rd POV)
              ========================================================== */}
          {active3dGame === 'mafia_room' && (
            <Mafia3DRoom onExit={() => setActive3dGame('menu')} />
          )}

          {/* ==========================================================
              FULLSCREEN 3D MAFIA: The Last Light (Embedded HTML Prototype)
              ========================================================== */}
          {active3dGame === 'mafia_fullscreen' && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 999999,
                background: '#090d11',
                overflow: 'hidden'
              }}
            >
              {/* Discreet Go Back Button at the top of the screen */}
              <button
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) {
                    try { document.exitFullscreen(); } catch (err) {}
                  }
                  setActive3dGame('menu');
                }}
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 1000000,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 14px',
                  borderRadius: '20px',
                  background: 'rgba(15, 23, 42, 0.72)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: '#94a3b8',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  letterSpacing: '0.02em',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                  userSelect: 'none'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#f8fafc';
                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#94a3b8';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.14)';
                  e.currentTarget.style.background = 'rgba(15, 23, 42, 0.72)';
                }}
                title={language === 'uz' ? 'Orqaga (Esc)' : 'Back (Esc)'}
              >
                <ArrowLeft size={13} />
                <span>{language === 'uz' ? 'Orqaga' : 'Back'}</span>
                <span style={{ fontSize: '0.65rem', opacity: 0.5, marginLeft: '2px' }}>Esc</span>
              </button>

              <iframe
                src="/games/mafia-game.html"
                title="Guess The Liar: Mafia 3D"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block'
                }}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              />
            </div>
          )}

          {active3dGame === 'runner' && (
            <CyberRunner3D onBack={() => setActive3dGame('menu')} />
          )}
        </>
      )}

      {/* ========================================================
          6. 2D GAMES VIEW
          ======================================================== */}
      {selectedCategory === '2d' && (
        <FlappyBand2D onBack={() => setSelectedCategory('hub')} />
      )}
    </div>
  );
}
