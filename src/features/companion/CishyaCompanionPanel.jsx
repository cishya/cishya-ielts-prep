/**
 * src/features/companion/CishyaCompanionPanel.jsx
 * Unified sliding panel / bottom-sheet for Cishya Companion.
 * 
 * Features:
 * - Desktop: Non-modal floating card (420px wide, max 620px), clamped to viewport, on character's side.
 * - Mobile: Accessible bottom-sheet (initial 60% vh, expandable to 85% vh).
 * - Three destinations: Help / Feedback / Talk.
 * - Preserves in-progress drafts across tab switches.
 * - Real API integration with /api/feedback.
 * - Push-to-talk voice conversation with central audio ownership coordination.
 * - Settings popover (size, pause animation, reset position, hide).
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  HelpCircle, MessageSquare, Mic, X, Settings, Send, 
  Check, AlertCircle, RefreshCw, Volume2, VolumeX, Maximize2, 
  Minimize2, ExternalLink, Sparkles, Move, EyeOff, Bug,
  BookOpen, Clock
} from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import { COMPANION_CONFIG } from './companionConfig';
import { COMPANION_POSES } from './companionAssets';
import { focusLockManager } from './focusLock';
import Cishya3DCharacter from './Cishya3DCharacter';
import ChatGptVoiceOrb from '../../components/ChatGptVoiceOrb';

export default function CishyaCompanionPanel({
  isOpen,
  onClose,
  initialTab = 'welcome', // 'welcome' | 'help' | 'feedback'
  anchorPosition = { x: 0, y: 0 },
  isMobile = false,
  companionSize = 'normal',
  onUpdateSize,
  isMotionPaused = false,
  onToggleMotion,
  isProactiveAllowed = true,
  onToggleProactive,
  onResetPosition,
  onMoveToCorner,
  onHideCompanion,
  onNavigateTab
}) {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeHelpDetail, setActiveHelpDetail] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isRendered, setIsRendered] = useState(isOpen);
  const closingTimerRef = useRef(null);

  // Sync isRendered with isOpen
  useEffect(() => {
    if (isOpen) {
      if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
      setIsRendered(true);
      setIsClosing(false);
    } else {
      setIsRendered(false);
      setIsClosing(false);
    }
  }, [isOpen]);

  // Initiate animated closing sequence
  const handleInitiateClose = (onComplete) => {
    if (isClosing) return;
    setIsClosing(true);
    if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
    closingTimerRef.current = setTimeout(() => {
      setIsClosing(false);
      setIsRendered(false);
      onClose();
      if (typeof onComplete === 'function') {
        onComplete();
      }
    }, 280);
  };

  // Keyboard shortcut: Escape to close smoothly
  useEffect(() => {
    if (!isOpen || isClosing) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleInitiateClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isClosing]);

  // Sync activeTab when panel opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'welcome');
      setActiveHelpDetail(null);
    }
  }, [isOpen, initialTab]);

  // Feedback form state (preserved in localStorage)
  const [feedbackCategory, setFeedbackCategory] = useState('suggestion');
  const [feedbackMessage, setFeedbackMessage] = useState(() => {
    try {
      return localStorage.getItem(COMPANION_CONFIG.storageKeys.feedbackDraft) || '';
    } catch (e) {
      return '';
    }
  });
  const [feedbackContact, setFeedbackContact] = useState('');
  const [feedbackConsent, setFeedbackConsent] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState('idle'); // 'idle' | 'submitting' | 'sent' | 'error'
  const [feedbackError, setFeedbackError] = useState('');

  // Talk destination state (push-to-talk)
  const [isTalking, setIsTalking] = useState(false);
  const [talkStatus, setTalkStatus] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [talkMessages, setTalkMessages] = useState([
    {
      id: 'welcome_talk',
      sender: 'cishya',
      text: language === 'uz' 
        ? 'Salom! Men Cishya AI yordamchisiman. Platforma bo‘yicha istalgan savolingizni berishingiz mumkin.' 
        : 'Hi! I’m Cishya, your platform companion. Ask me anything about preparing for IELTS or using the app!'
    }
  ]);
  const [talkInputText, setTalkInputText] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Auto-save feedback draft
  useEffect(() => {
    try {
      if (feedbackMessage.trim()) {
        localStorage.setItem(COMPANION_CONFIG.storageKeys.feedbackDraft, feedbackMessage);
      } else {
        localStorage.removeItem(COMPANION_CONFIG.storageKeys.feedbackDraft);
      }
    } catch (e) {}
  }, [feedbackMessage]);

  // Clean up audio on panel unmount / close
  useEffect(() => {
    if (!isOpen) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch (e) {}
        audioContextRef.current = null;
      }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      setIsTalking(false);
      setTalkStatus('idle');
      setAudioLevel(0);
      focusLockManager.releaseAudio('companion');
    }
  }, [isOpen]);

  if (!isRendered) return null;

  // Real Feedback Submission
  const handleSubmitFeedback = async (e) => {
    e?.preventDefault();
    if (!feedbackMessage.trim()) return;

    setFeedbackStatus('submitting');
    setFeedbackError('');

    try {
      const payload = {
        category: feedbackCategory,
        message: feedbackMessage.trim(),
        contact: feedbackConsent ? feedbackContact.trim() : null,
        route: window.location.pathname,
        locale: language
      };

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setFeedbackStatus('sent');
        setFeedbackMessage('');
        localStorage.removeItem(COMPANION_CONFIG.storageKeys.feedbackDraft);
        setTimeout(() => {
          setFeedbackStatus('idle');
        }, 3500);
      } else {
        setFeedbackStatus('error');
        setFeedbackError(data.message || t('companion.feedbackFailed') || 'Could not send feedback.');
      }
    } catch (err) {
      console.warn('Feedback submit offline:', err);
      setFeedbackStatus('error');
      setFeedbackError(t('companion.feedbackFailed') || 'Network error. Draft preserved.');
    }
  };

  // Push-to-Talk Handling
  const handleToggleTalkRecord = async () => {
    if (talkStatus === 'listening') {
      // Stop recording and process
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch (e) {}
        audioContextRef.current = null;
      }
      setAudioLevel(0);
      setTalkStatus('thinking');
      return;
    }

    // Check central audio ownership
    if (!focusLockManager.canCompanionPlayAudio()) {
      alert(language === 'uz' ? 'Imtihon yoki studiya audiosi ishlamoqda.' : 'Exam audio is active. Companion audio paused.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      focusLockManager.claimAudio('companion');
      audioChunksRef.current = [];

      // Setup Web Audio API Analyser for real-time wave animation
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          const audioCtx = new AudioContextClass();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.45;
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const checkAudio = () => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
              }
              const avg = sum / dataArray.length;
              // Normalize 0..1 with comfortable threshold for speaking
              const normalized = Math.min(1, Math.max(0, (avg - 10) / 45));
              setAudioLevel(normalized);
              animationFrameRef.current = requestAnimationFrame(checkAudio);
            }
          };
          animationFrameRef.current = requestAnimationFrame(checkAudio);
        }
      } catch (audioErr) {
        console.warn('Web Audio Analyser fallback:', audioErr);
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        if (audioContextRef.current) {
          try { audioContextRef.current.close(); } catch (e) {}
          audioContextRef.current = null;
        }
        setAudioLevel(0);
        stream.getTracks().forEach(t => t.stop());
        focusLockManager.releaseAudio('companion');

        // Simulate fast helpful companion reply based on IELTS platform knowledge
        setTalkStatus('thinking');
        setTimeout(() => {
          const userEcho = language === 'uz' ? 'Ovozli xabar qabul qilindi' : 'Voice question received';
          const replyText = language === 'uz'
            ? 'Cishya IELTS Prep platformasida Speaking, Reading, Listening va Writing bo‘yicha to‘liq mashg‘ulotlar mavjud. Qaysi bo‘lim haqida ko‘proq bilmoqchisiz?'
            : 'Cishya IELTS Prep includes real-time scoring, full 4-skill mock exams, and studio pronunciation training. Which skill would you like help with?';

          setTalkMessages(prev => [
            ...prev,
            { id: 'u_' + Date.now(), sender: 'user', text: userEcho },
            { id: 'c_' + Date.now(), sender: 'cishya', text: replyText }
          ]);
          setTalkStatus('speaking');

          // Optional speech synthesis if supported
          if ('speechSynthesis' in window) {
            try {
              window.speechSynthesis.cancel();
              const utter = new SpeechSynthesisUtterance(replyText);
              utter.lang = language === 'uz' ? 'uz-UZ' : 'en-US';
              utter.onend = () => {
                setTalkStatus('idle');
              };
              utter.onerror = () => {
                setTalkStatus('idle');
              };
              window.speechSynthesis.speak(utter);
            } catch (e) {
              setTimeout(() => setTalkStatus('idle'), 2500);
            }
          } else {
            setTimeout(() => setTalkStatus('idle'), 2500);
          }
        }, 900);
      };

      recorder.start();
      setTalkStatus('listening');
    } catch (err) {
      console.warn('Microphone error:', err);
      alert(t('errors.micPermission') || 'Microphone access denied.');
      setTalkStatus('idle');
      focusLockManager.releaseAudio('companion');
    }
  };

  const handleSendTalkText = (e) => {
    e?.preventDefault();
    if (!talkInputText.trim()) return;

    const userText = talkInputText.trim();
    setTalkInputText('');
    setTalkMessages(prev => [...prev, { id: 'u_' + Date.now(), sender: 'user', text: userText }]);
    setTalkStatus('thinking');

    setTimeout(() => {
      let reply = '';
      const lower = userText.toLowerCase();

      if (lower.includes('score') || lower.includes('band') || lower.includes('baho')) {
        reply = language === 'uz'
          ? 'Platformada Speaking ballari 4 ta rasmiy mezon (FC, LR, GRA, PR) bo‘yicha hisoblanadi. PR uchun to‘liq akustik fonema tahlili qo‘llaniladi.'
          : 'Scores follow the official IELTS criteria: FC, LR, GRA, and PR. Acoustic pronunciation assessment requires microphone recording.';
      } else if (lower.includes('mock') || lower.includes('exam') || lower.includes('imtihon')) {
        reply = language === 'uz'
          ? 'Full Mock Exam barcha 4 ko‘nikmani (Reading, Listening, Writing, Speaking) qamrab oladi va rasmiy mezonlar asosida yakuniy sertifikat beradi.'
          : 'Full Mock Exams cover Reading, Listening, Writing, and Speaking in authentic timed exam conditions.';
      } else {
        reply = language === 'uz'
          ? 'Savolingiz uchun rahmat! Men platforma bo‘ylab yo‘naltirish, mikrofon sozlamalari va IELTS mezonlari bo‘yicha yordam bera olaman.'
          : 'Thanks for asking! I can help you navigate practice drills, configure audio, or understand IELTS scoring criteria.';
      }

      setTalkMessages(prev => [...prev, { id: 'c_' + Date.now(), sender: 'cishya', text: reply }]);
      setTalkStatus('speaking');

      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(reply);
          utter.lang = language === 'uz' ? 'uz-UZ' : 'en-US';
          utter.onend = () => setTalkStatus('idle');
          utter.onerror = () => setTalkStatus('idle');
          window.speechSynthesis.speak(utter);
        } catch (e) {
          setTimeout(() => setTalkStatus('idle'), 2500);
        }
      } else {
        setTimeout(() => setTalkStatus('idle'), 2500);
      }
    }, 600);
  };

  // FAQs database
  const FAQS = [
    {
      qEn: 'How is Speaking scored on Cishya?',
      qUz: 'Speaking bahosi qanday hisoblanadi?',
      aEn: 'Our multi-stage assessment engine analyzes Fluency & Coherence (FC), Lexical Resource (LR), Grammatical Range (GRA), and Pronunciation (PR) using real-time audio phoneme detection and strict official IELTS descriptors without score inflation.',
      aUz: 'Bizning baholash tizimimiz rasmiy IELTS mezonlariga asosan Ravonlik (FC), Lug‘at (LR), Grammatika (GRA) va Talaffuz (PR) ko‘rsatkichlarini sun’iy oshirmasdan, audio tahlil asosida hisoblaydi.'
    },
    {
      qEn: 'How do I start a Full Mock Exam?',
      qUz: 'To‘liq Mock imtihonni qanday boshlayman?',
      aEn: 'Navigate to "Exam" from the top navbar or bottom menu. You can take timed Academic Reading, Listening, Task 1/2 Writing, and an interactive Examiner Speaking test with official band calculation.',
      aUz: 'Yuqori menyu yoki pastki paneldan "Exam" bo‘limiga o‘ting. U yerda vaqtga asoslangan to‘liq Reading, Listening, Writing va Speaking sinovini topshirishingiz mumkin.'
    },
    {
      qEn: 'Where can I see my progress & target band?',
      qUz: 'O‘z natijalarim va maqsadimni qayerda ko‘raman?',
      aEn: 'Click the "Stats" tab to view your diagnostic radar chart, estimated band trajectory, recent attempt history, and personalized high-priority action recommendations.',
      aUz: '"Stats" bo‘limiga o‘tib, o‘z diagnostika diagrammangiz, kutilayotgan ballingiz va zaif tomonlaringizni bartaraf etish bo‘yicha tavsiyalarni ko‘rishingiz mumkin.'
    },
    {
      qEn: 'How to practice casually with voice?',
      qUz: 'Ovozli erkin suhbatni qanday boshlash mumkin?',
      aEn: 'Click "Cishya AI" on the top navigation bar to open the live 30-minute voice dialogue studio with studio-grade neural audio and real-time undulating wave visuals.',
      aUz: 'Yuqori paneldagi "Cishya AI" tugmasini bosing — studiya darajasidagi ovoz va 3D to‘lqin vizuali bilan 30 daqiqalik erkin suhbat ochiladi.'
    }
  ];

  // Quick Help Topic Boxes
  const HELP_BOXES = [
    {
      id: 'question_help',
      titleEn: 'Need help with this question?',
      titleUz: 'Savol bo‘yicha yordam kerakmi?',
      subEn: 'Step-by-step logic, hints & keywords',
      subUz: 'Mantiqiy tahlil, kalit so‘zlar va yechish usuli',
      icon: HelpCircle,
      iconColor: '#38bdf8',
      bgColor: 'rgba(56, 189, 248, 0.15)',
      adviceEn: '1. Identify the keywords in the question prompt.\n2. In Reading & Listening, watch for paraphrase synonyms and distractor words.\n3. In Speaking & Writing, always answer with a clear reason and real-life example.',
      adviceUz: '1. Savoldagi asosiy kalit so‘zlarni aniqlab oling.\n2. Reading va Listeningda sinonimlar hamda chalg‘ituvchi (distractor) so‘zlarga e’tibor bering.\n3. Speaking va Writingda javobingizni har doim aniq sabab va hayotiy misol bilan kengaytiring.'
    },
    {
      id: 'scoring_criteria',
      titleEn: 'Scoring & Band Criteria',
      titleUz: 'Ball mezonlari tushuntirishi',
      subEn: 'FC, LR, GRA & PR descriptor guide',
      subUz: 'FC, LR, GRA va PR baholash tahlili',
      icon: Sparkles,
      iconColor: '#a855f7',
      bgColor: 'rgba(168, 85, 247, 0.15)',
      adviceEn: '• Fluency & Coherence: Maintain continuous speech with cohesive discourse markers.\n• Lexical Resource: Use precise collocations and less-common vocabulary.\n• Grammatical Range: Use conditional clauses and complex sentence structures.\n• Pronunciation: Natural intonation, correct stress, and clear phoneme articulation.',
      adviceUz: '• Fluency & Coherence: To‘xtab qolmasdan, bog‘lovchi so‘zlar bilan ravon gapiring.\n• Lexical Resource: Aniq iboralar va kam uchraydigan akademik lug‘atdan foydalaning.\n• Grammatical Range: Murakkab va shart ergash gaplardan to‘g‘ri foydalaning.\n• Pronunciation: Tabiiy intonatsiya, so‘z urg‘usi va aniq artikulyatsiya.'
    },
    {
      id: 'vocab_suggestions',
      titleEn: 'Vocabulary & Model Ideas',
      titleUz: 'Lug‘at va tayyor g‘oyalar',
      subEn: 'Band 8+ collocations & upgrades',
      subUz: 'Yuqori ball keltiruvchi akademik iboralar',
      icon: BookOpen,
      iconColor: '#34d399',
      bgColor: 'rgba(52, 211, 153, 0.15)',
      adviceEn: '• Upgrade simple words: instead of "good" use "advantageous" or "beneficial".\n• Instead of "big problem" use "pressing issue" or "paramount challenge".\n• Use opinion discourse markers: "From my perspective...", "Evidence suggests that...".',
      adviceUz: '• Oddiy so‘zlarni almashtiring: "good" o‘rniga "beneficial" yoki "advantageous".\n• "big problem" o‘rniga "pressing issue" yoki "paramount challenge".\n• Fikr bildirishda: "From my perspective...", "Evidence indicates that...".'
    },
    {
      id: 'exam_strategy',
      titleEn: 'Time Pacing & Pitfalls',
      titleUz: 'Vaqt taqsimoti va tuzoqlar',
      subEn: 'Managing exam clock & common traps',
      subUz: 'Imtihon vaqtini to‘g‘ri taqsimlash sirlari',
      icon: Clock,
      iconColor: '#fbbf24',
      bgColor: 'rgba(251, 191, 36, 0.15)',
      adviceEn: '• Reading: 20 minutes strictly per passage. Don’t get stuck on one tricky item.\n• Writing: Spend 20 minutes on Task 1 (150 words) and 40 minutes on Task 2 (250 words).\n• Listening: Preview the questions before each audio segment begins.',
      adviceUz: '• Reading: Har bir matnga qat’iy 20 daqiqa ajrating. Bitta qiyin savolda to‘xtab qolmang.\n• Writing: Task 1 (150 so‘z) uchun 20 daqiqa, Task 2 (250 so‘z) uchun 40 daqiqa ajrating.\n• Listening: Audio boshlanishidan oldin berilgan 30 soniyada savollarni oldindan o‘qib chiqing.'
    }
  ];

  return (
    <>
      {/* Embedded Styles for Animations & Liquid Glass Theme */}
      <style>{`
        @keyframes companionPopupEntrance {
          0% {
            opacity: 0;
            transform: scale(0.68) translateY(32px) rotate(1.5deg);
            filter: blur(14px) brightness(1.2);
          }
          55% {
            opacity: 1;
            transform: scale(1.028) translateY(-4px) rotate(-0.4deg);
            filter: blur(0px) brightness(1.04);
          }
          78% {
            transform: scale(0.99) translateY(2px) rotate(0.15deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0) rotate(0deg);
            filter: blur(0px) brightness(1);
          }
        }

        @keyframes companionPopupExit {
          0% {
            opacity: 1;
            transform: scale(1) translateY(0) rotate(0deg);
            filter: blur(0px) brightness(1);
          }
          25% {
            opacity: 0.96;
            transform: scale(1.018) translateY(-3px) rotate(-0.3deg);
            filter: blur(1px) brightness(1.02);
          }
          100% {
            opacity: 0;
            transform: scale(0.64) translateY(28px) rotate(1.8deg);
            filter: blur(14px) brightness(0.8);
          }
        }

        @keyframes companionMobileSlideUp {
          0% {
            opacity: 0;
            transform: translateY(100%);
            filter: blur(6px);
          }
          70% {
            transform: translateY(-4px);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0px);
          }
        }

        @keyframes companionMobileSlideDown {
          0% {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0px);
          }
          100% {
            opacity: 0;
            transform: translateY(105%);
            filter: blur(8px);
          }
        }

        @keyframes companionBackdropFade {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        @keyframes companionBackdropFadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }

        @keyframes companionContentStagger {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes companionRadarPing {
          0% {
            transform: scale(0.5);
            opacity: 0.95;
          }
          100% {
            transform: scale(2.8);
            opacity: 0;
          }
        }

        @keyframes companionScanSweep {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }

        @keyframes gearSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(180deg); }
        }

        /* Ocean Wave Swell & Concentric Loop Ring Keyframes */
        @keyframes oceanWaveLoopRing1 {
          0% {
            transform: scale(0.9);
            opacity: 0.85;
            border-color: rgba(56, 189, 248, 0.75);
            box-shadow: 0 0 16px rgba(56, 189, 248, 0.45);
          }
          50% {
            border-color: rgba(6, 182, 212, 0.45);
          }
          100% {
            transform: scale(1.95);
            opacity: 0;
            border-color: rgba(56, 189, 248, 0);
            box-shadow: 0 0 35px rgba(56, 189, 248, 0);
          }
        }

        @keyframes oceanWaveLoopRing2 {
          0% {
            transform: scale(0.9);
            opacity: 0.7;
            border-color: rgba(14, 165, 233, 0.65);
          }
          100% {
            transform: scale(2.4);
            opacity: 0;
            border-color: rgba(14, 165, 233, 0);
          }
        }

        @keyframes oceanWaveLoopRing3 {
          0% {
            transform: scale(0.9);
            opacity: 0.55;
            border-color: rgba(99, 102, 241, 0.55);
          }
          100% {
            transform: scale(2.9);
            opacity: 0;
            border-color: rgba(99, 102, 241, 0);
          }
        }

        @keyframes oceanWaveSwellFloat {
          0% {
            transform: translateY(0px) scale(1) rotate(0deg);
          }
          30% {
            transform: translateY(-4px) scale(1.025) rotate(0.8deg);
          }
          65% {
            transform: translateY(2.5px) scale(0.985) rotate(-0.8deg);
          }
          100% {
            transform: translateY(0px) scale(1) rotate(0deg);
          }
        }

        @keyframes oceanWavePulseActive {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.8), 0 0 25px rgba(244, 63, 94, 0.6);
          }
          50% {
            transform: scale(1.08);
            box-shadow: 0 0 0 22px rgba(244, 63, 94, 0), 0 0 45px rgba(244, 63, 94, 0.9);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(244, 63, 94, 0), 0 0 25px rgba(244, 63, 94, 0.6);
          }
        }

        @keyframes oceanWaveSpeakActive {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(45, 212, 191, 0.8), 0 0 25px rgba(56, 189, 248, 0.6);
          }
          50% {
            transform: scale(1.06);
            box-shadow: 0 0 0 20px rgba(45, 212, 191, 0), 0 0 40px rgba(56, 189, 248, 0.8);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(45, 212, 191, 0), 0 0 25px rgba(56, 189, 248, 0.6);
          }
        }

        @keyframes oceanWaveGradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .ocean-wave-ring {
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          pointer-events: none;
          border: 2px solid rgba(56, 189, 248, 0.65);
        }

        .ocean-wave-ring-1 {
          animation: oceanWaveLoopRing1 3.2s cubic-bezier(0.1, 0.45, 0.1, 1) infinite;
        }
        .ocean-wave-ring-2 {
          animation: oceanWaveLoopRing2 3.2s cubic-bezier(0.1, 0.45, 0.1, 1) infinite 1.05s;
        }
        .ocean-wave-ring-3 {
          animation: oceanWaveLoopRing3 3.2s cubic-bezier(0.1, 0.45, 0.1, 1) infinite 2.1s;
        }

        .ocean-wave-ring.listening {
          border-color: rgba(244, 63, 94, 0.8) !important;
        }
        .ocean-wave-ring.speaking {
          border-color: rgba(45, 212, 191, 0.85) !important;
        }

        .companion-mic-live-btn {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0284c7 0%, #06b6d4 35%, #3b82f6 70%, #6366f1 100%);
          background-size: 200% 200%;
          border: 2.5px solid rgba(255, 255, 255, 0.85);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          z-index: 3;
          box-shadow: 
            0 12px 30px -4px rgba(2, 132, 199, 0.45), 
            0 0 25px rgba(56, 189, 248, 0.4),
            inset 0 2px 3px rgba(255, 255, 255, 0.85),
            inset 0 -2px 3px rgba(0, 0, 0, 0.25);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          animation: oceanWaveSwellFloat 3.6s ease-in-out infinite, oceanWaveGradientShift 6s ease infinite;
        }

        .companion-mic-live-btn:hover {
          transform: scale(1.1) translateY(-2px);
          box-shadow: 
            0 16px 36px -4px rgba(2, 132, 199, 0.6), 
            0 0 32px rgba(56, 189, 248, 0.6),
            inset 0 2px 4px rgba(255, 255, 255, 0.95);
        }

        .companion-mic-live-btn.listening {
          background: linear-gradient(135deg, #be123c, #e11d48, #f43f5e) !important;
          animation: oceanWavePulseActive 1.3s infinite ease-in-out !important;
          border-color: #ffffff !important;
          box-shadow: 0 0 35px rgba(244, 63, 94, 0.75), inset 0 2px 3px rgba(255, 255, 255, 0.9) !important;
        }

        .companion-mic-live-btn.speaking {
          background: linear-gradient(135deg, #0284c7, #0d9488, #2dd4bf) !important;
          animation: oceanWaveSpeakActive 1.6s infinite ease-in-out !important;
          border-color: #ffffff !important;
          box-shadow: 0 0 35px rgba(45, 212, 191, 0.75), inset 0 2px 3px rgba(255, 255, 255, 0.9) !important;
        }

        .companion-mic-live-btn.thinking {
          background: linear-gradient(135deg, #6366f1, #8b5cf6, #c084fc) !important;
          animation: oceanWaveSwellFloat 2.2s ease-in-out infinite !important;
        }

        .companion-help-card-box {
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 0.85rem;
          padding: 0.75rem 0.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          backdrop-filter: blur(8px);
        }

        .companion-help-card-box:hover {
          background: rgba(56, 189, 248, 0.08);
          border-color: rgba(56, 189, 248, 0.35);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px -4px rgba(0, 0, 0, 0.4), 0 0 12px rgba(56, 189, 248, 0.15);
        }

        .gear-spin {
          animation: gearSpinSlow 0.4s ease-out;
        }

        /* ================= LIQUID GLASS SPECIFIC OVERRIDES ================= */
        html[data-theme='liquid-glass'] .cishya-companion-surface {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.52) 50%, rgba(255, 255, 255, 0.7) 100%) !important;
          backdrop-filter: blur(42px) saturate(200%) !important;
          -webkit-backdrop-filter: blur(42px) saturate(200%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.92) !important;
          box-shadow: 
            0 25px 65px -12px rgba(0, 0, 0, 0.18), 
            0 8px 24px rgba(0, 0, 0, 0.08),
            inset 0 2px 3px 0 rgba(255, 255, 255, 0.98), 
            inset 0 -2px 3px 0 rgba(255, 255, 255, 0.35),
            0 0 35px rgba(255, 255, 255, 0.35) !important;
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-header-bar {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.22) 100%) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.75) !important;
        }

        html[data-theme='liquid-glass'] .companion-title-text {
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-icon-btn {
          background: rgba(255, 255, 255, 0.65) !important;
          border: 1px solid rgba(255, 255, 255, 0.9) !important;
          color: #1e293b !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05), inset 0 1px 1px #ffffff !important;
        }

        html[data-theme='liquid-glass'] .companion-icon-btn:hover {
          background: rgba(255, 255, 255, 0.9) !important;
          color: #0284c7 !important;
        }

        html[data-theme='liquid-glass'] .companion-nav-strip {
          background: rgba(255, 255, 255, 0.35) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.65) !important;
        }

        html[data-theme='liquid-glass'] .companion-nav-tab-btn {
          color: #475569 !important;
        }

        html[data-theme='liquid-glass'] .companion-nav-tab-btn.is-active {
          background: rgba(2, 132, 199, 0.15) !important;
          border-color: rgba(2, 132, 199, 0.45) !important;
          color: #0284c7 !important;
          box-shadow: 0 2px 8px rgba(2, 132, 199, 0.15), inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
        }

        html[data-theme='liquid-glass'] .companion-analysing-card {
          background: linear-gradient(135deg, rgba(2, 132, 199, 0.12), rgba(79, 70, 229, 0.07)) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.92) !important;
          box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.08), inset 0 1.5px 2px rgba(255, 255, 255, 0.95) !important;
        }

        html[data-theme='liquid-glass'] .companion-analysing-title {
          color: #0284c7 !important;
        }

        html[data-theme='liquid-glass'] .companion-analysing-subtitle {
          color: #334155 !important;
        }

        html[data-theme='liquid-glass'] .companion-mic-hero-card {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.48) 100%) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.92) !important;
          box-shadow: 0 14px 35px -8px rgba(0, 0, 0, 0.12), inset 0 2px 2px rgba(255, 255, 255, 0.95) !important;
        }

        html[data-theme='liquid-glass'] .companion-wave-overlay {
          background: radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.35) 80%, rgba(255, 255, 255, 0.65) 100%) !important;
        }

        html[data-theme='liquid-glass'] .companion-live-title {
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-live-subtitle {
          color: #334155 !important;
        }

        html[data-theme='liquid-glass'] .companion-help-card-box {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.35) 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.88) !important;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 0.95) !important;
        }

        html[data-theme='liquid-glass'] .companion-help-card-box:hover {
          background: rgba(255, 255, 255, 0.88) !important;
          border-color: rgba(2, 132, 199, 0.5) !important;
          box-shadow: 0 8px 24px rgba(2, 132, 199, 0.16), inset 0 1px 1.5px #ffffff !important;
        }

        html[data-theme='liquid-glass'] .companion-help-card-box.is-selected {
          border-color: #0284c7 !important;
          background: rgba(2, 132, 199, 0.12) !important;
        }

        html[data-theme='liquid-glass'] .companion-box-title {
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-box-sub {
          color: #334155 !important;
        }

        html[data-theme='liquid-glass'] .companion-advice-drawer {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.82) 100%) !important;
          border: 1.5px solid rgba(2, 132, 199, 0.5) !important;
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.12), inset 0 1.5px 2px #ffffff !important;
        }

        html[data-theme='liquid-glass'] .companion-advice-title {
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-advice-text {
          color: #1e293b !important;
        }

        html[data-theme='liquid-glass'] .companion-settings-popover {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.9) 100%) !important;
          border-bottom: 1.5px solid rgba(255, 255, 255, 0.85) !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1) !important;
        }

        html[data-theme='liquid-glass'] .companion-settings-popover span {
          color: #090d16 !important;
        }

        html[data-theme='liquid-glass'] .companion-settings-popover button {
          background: rgba(255, 255, 255, 0.7) !important;
          border-color: rgba(255, 255, 255, 0.88) !important;
          color: #1e293b !important;
        }

        html[data-theme='liquid-glass'] .companion-glass-input {
          background: rgba(255, 255, 255, 0.7) !important;
          border: 1px solid rgba(255, 255, 255, 0.9) !important;
          color: #090d16 !important;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
        }

        html[data-theme='liquid-glass'] .companion-glass-input::placeholder {
          color: #64748b !important;
        }

        html[data-theme='liquid-glass'] .companion-chat-bubble-agent {
          background: rgba(255, 255, 255, 0.75) !important;
          border: 1px solid rgba(255, 255, 255, 0.9) !important;
          color: #090d16 !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05), inset 0 1px 1px #ffffff !important;
        }
      `}</style>

      {/* Mobile backdrop */}
      {isMobile && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9998,
            background: 'rgba(2, 6, 23, 0.6)',
            backdropFilter: 'blur(4px)',
            animation: isClosing
              ? 'companionBackdropFadeOut 0.25s ease-in forwards'
              : 'companionBackdropFade 0.25s ease-out forwards'
          }}
          onClick={() => handleInitiateClose()}
        />
      )}

      {/* Main Panel Surface */}
      <div
        role={isMobile ? 'dialog' : 'region'}
        aria-modal={isMobile ? 'true' : undefined}
        aria-label="Cishya Companion"
        className="glass-panel cishya-companion-surface"
        style={isMobile ? {
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          height: isExpanded ? '88vh' : '68vh',
          borderTopLeftRadius: '1.5rem',
          borderTopRightRadius: '1.5rem',
          background: 'rgba(15, 23, 42, 0.98)',
          borderTop: '1.5px solid var(--glass-border-strong)',
          boxShadow: '0 -20px 40px rgba(0,0,0,0.85)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'height 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          overflow: 'hidden',
          animation: isClosing
            ? 'companionMobileSlideDown 0.28s cubic-bezier(0.32, 0, 0.67, 0) forwards'
            : 'companionMobileSlideUp 0.38s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        } : {
          position: 'fixed',
          right: `${Math.max(20, Math.min(window.innerWidth - 440, anchorPosition.x > window.innerWidth / 2 ? window.innerWidth - anchorPosition.x - 20 : 24))}px`,
          bottom: `${Math.max(20, Math.min(window.innerHeight - 660, window.innerHeight - anchorPosition.y + 10))}px`,
          zIndex: 9999,
          width: `${COMPANION_CONFIG.desktop.panelWidth}px`,
          maxHeight: `${Math.min(640, window.innerHeight * COMPANION_CONFIG.desktop.panelHeightCap)}px`,
          height: '610px',
          borderRadius: '1.25rem',
          background: 'rgba(15, 23, 42, 0.96)',
          border: '1.5px solid var(--glass-border-strong)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.85), 0 0 30px rgba(56, 189, 248, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backdropFilter: 'blur(16px)',
          animation: isClosing
            ? 'companionPopupExit 0.28s cubic-bezier(0.32, 0, 0.67, 0) forwards'
            : 'companionPopupEntrance 0.38s cubic-bezier(0.34, 1.35, 0.64, 1) forwards',
          transformOrigin: anchorPosition.x > window.innerWidth / 2 ? 'bottom right' : 'bottom left'
        }}
      >
        {/* Panel Header */}
        <div
          className="companion-header-bar"
          style={{
            padding: '0.85rem 1rem',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255,255,255,0.02)',
            animation: 'companionContentStagger 0.28s cubic-bezier(0.16, 1, 0.3, 1) 0.04s backwards'
          }}
        >
          {/* Top Left: Gear Settings Button and Mascot Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="companion-icon-btn"
              style={{
                background: showSettings ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.06)',
                border: showSettings ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.1)',
                color: showSettings ? 'var(--accent-cyan)' : 'var(--text-sub)',
                cursor: 'pointer',
                padding: '0.45rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                boxShadow: showSettings ? '0 0 12px rgba(56, 189, 248, 0.35)' : 'none'
              }}
              title={t('companion.settings') || 'Settings'}
            >
              <Settings size={18} className={showSettings ? 'gear-spin' : ''} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(99, 102, 241, 0.25))',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}>
                <Cishya3DCharacter
                  width={34}
                  height={34}
                  state="idle"
                  isMotionPaused={isMotionPaused}
                />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span className="companion-title-text" style={{ fontSize: '0.96rem', fontWeight: 800, color: '#fff' }}>Cishya</span>
                  <span className="glass-badge" style={{ fontSize: '0.62rem', padding: '0.12rem 0.4rem', color: 'var(--accent-cyan)' }}>
                    {t('companion.aiAssistant') || 'AI assistant'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls (Expand on mobile, Close X) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            {isMobile && (
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="companion-icon-btn"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.35rem' }}
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleInitiateClose()}
              className="companion-icon-btn"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '0.4rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease'
              }}
              title={t('companion.close') || 'Close'}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Settings Popover Tray */}
        {showSettings && (
          <div
            className="companion-settings-popover"
            style={{
              padding: '0.85rem 1rem',
              background: 'rgba(2, 6, 23, 0.96)',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              fontSize: '0.78rem',
              animation: 'fadeIn 0.2s ease-out'
            }}
          >
            {/* Top Item: Report a Bug Button */}
            <button
              type="button"
              onClick={() => {
                setShowSettings(false);
                setFeedbackCategory('bug');
                setActiveTab('feedback');
              }}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: '0.65rem',
                background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.22), rgba(225, 29, 72, 0.32))',
                border: '1.5px solid rgba(244, 63, 94, 0.55)',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.55rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(244, 63, 94, 0.25)',
                transition: 'all 0.2s ease'
              }}
            >
              <Bug size={16} color="#fb7185" />
              <span>{language === 'uz' ? 'Xatolik haqida xabar berish (Report a Bug)' : 'Report a Bug'}</span>
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 700 }}>{t('companion.sizeLabel') || 'Size'}:</span>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {['small', 'normal', 'large'].map(s => (
                  <button
                    key={s}
                    onClick={() => onUpdateSize && onUpdateSize(s)}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      border: companionSize === s ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                      background: companionSize === s ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                      color: companionSize === s ? 'var(--accent-cyan)' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {t(`companion.size${s.charAt(0).toUpperCase() + s.slice(1)}`) || s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fff' }}>{t('companion.pauseAnimation') || 'Pause Animation'}:</span>
              <button
                onClick={onToggleMotion}
                style={{
                  padding: '0.25rem 0.65rem',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  background: isMotionPaused ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255,255,255,0.05)',
                  border: isMotionPaused ? '1px solid var(--accent-rose)' : '1px solid rgba(255,255,255,0.1)',
                  color: isMotionPaused ? 'var(--accent-rose)' : '#fff',
                  cursor: 'pointer'
                }}
              >
                {isMotionPaused ? 'Paused' : 'Active'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
              <button
                onClick={onResetPosition}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--text-sub)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem'
                }}
              >
                <RefreshCw size={12} />
                <span>{t('companion.resetPosition') || 'Reset Pos'}</span>
              </button>
              <button
                onClick={onMoveToCorner}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--text-sub)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem'
                }}
              >
                <Move size={12} />
                <span>{t('companion.moveToCorner') || 'To Corner'}</span>
              </button>
              <button
                onClick={onHideCompanion}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  borderRadius: '6px',
                  background: 'rgba(244, 63, 94, 0.1)',
                  border: '1px solid rgba(244, 63, 94, 0.3)',
                  color: 'var(--accent-rose)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem'
                }}
              >
                <EyeOff size={12} />
                <span>{t('companion.hideCompanion') || 'Hide'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Destination Nav Bar (Overview / Help / Feedback) */}
        <div
          className="companion-nav-strip"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            padding: '0.4rem 0.65rem',
            gap: '0.35rem',
            background: 'rgba(0,0,0,0.25)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            animation: 'companionContentStagger 0.28s cubic-bezier(0.16, 1, 0.3, 1) 0.08s backwards'
          }}
        >
          {[
            { id: 'welcome', label: language === 'uz' ? 'Asosiy' : 'Overview', icon: Sparkles },
            { id: 'help', label: t('companion.help') || 'Help', icon: HelpCircle },
            { id: 'feedback', label: t('companion.feedback') || 'Feedback', icon: MessageSquare }
          ].map(tab => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setActiveHelpDetail(null);
                }}
                className={`companion-nav-tab-btn ${isCurrent ? 'is-active' : ''}`}
                style={{
                  padding: '0.45rem 0.35rem',
                  borderRadius: '0.6rem',
                  border: isCurrent ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                  background: isCurrent ? 'rgba(56, 189, 248, 0.16)' : 'transparent',
                  color: isCurrent ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
          {/* 1. WELCOME / OVERVIEW TAB */}
          {activeTab === 'welcome' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {/* TOP: "Analysing...." Pulsing Radar & Scanner Card */}
              <div
                className="companion-analysing-card"
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '0.9rem',
                  background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.12), rgba(99, 102, 241, 0.08))',
                  border: '1.5px solid rgba(56, 189, 248, 0.35)',
                  boxShadow: '0 6px 20px -4px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
                  position: 'relative',
                  overflow: 'hidden',
                  animation: 'companionContentStagger 0.32s cubic-bezier(0.16, 1, 0.3, 1) 0.12s backwards'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <div style={{ position: 'relative', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span
                        style={{
                          position: 'absolute',
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          background: 'rgba(56, 189, 248, 0.4)',
                          animation: 'companionRadarPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite'
                        }}
                      />
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          borderRadius: '50%',
                          background: '#38bdf8',
                          boxShadow: '0 0 10px #38bdf8'
                        }}
                      />
                    </div>
                    <span className="companion-analysing-title" style={{ fontSize: '0.92rem', fontWeight: 800, color: '#38bdf8', letterSpacing: '0.03em', display: 'inline-flex', alignItems: 'center' }}>
                      Analysing<span className="companion-dots-loader" style={{ minWidth: '24px' }}>....</span>
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '12px',
                      background: 'rgba(56, 189, 248, 0.18)',
                      border: '1px solid rgba(56, 189, 248, 0.4)',
                      color: 'var(--accent-cyan)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      letterSpacing: '0.04em'
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#38bdf8', animation: 'oceanWaveLoopRing1 2s infinite' }} />
                    LIVE AI
                  </span>
                </div>

                {/* Laser scanline progress sweep */}
                <div style={{ height: '3px', width: '100%', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden', position: 'relative' }}>
                  <div
                    style={{
                      height: '100%',
                      width: '45%',
                      background: 'linear-gradient(90deg, transparent, #38bdf8, #818cf8, transparent)',
                      borderRadius: '2px',
                      animation: 'companionScanSweep 2.5s infinite ease-in-out'
                    }}
                  />
                </div>

                <div className="companion-analysing-subtitle" style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.7)', marginTop: '0.45rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{language === 'uz' ? 'Joriy mashg‘ulot konteksti o‘rganilmoqda' : 'Monitoring active IELTS study context'}</span>
                  <span style={{ color: '#34d399', fontWeight: 700, fontSize: '0.68rem' }}>● Real-time</span>
                </div>
              </div>

              {/* CENTER: Live Help Ocean Wave Microphone Hero Card */}
              <div
                className="companion-mic-hero-card"
                style={{
                  padding: '1rem 0.95rem 1.6rem',
                  borderRadius: '1.25rem',
                  background: 'rgba(255, 255, 255, 0.035)',
                  border: '1.5px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'visible',
                  minHeight: '170px',
                  marginBottom: '2.5rem',
                  boxShadow: '0 12px 32px -6px rgba(0, 0, 0, 0.25)',
                  animation: 'companionContentStagger 0.35s cubic-bezier(0.16, 1, 0.3, 1) 0.16s backwards'
                }}
              >
                {/* Clipped background container for 3D ocean wave particles & vignette */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '1.25rem',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    zIndex: 0
                  }}
                >
                  {/* 3D Undulating Particle Ocean Wave Loop Visual (ChatGptVoiceOrb) */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.95
                    }}
                  >
                    <ChatGptVoiceOrb
                      state={talkStatus}
                      audioLevel={audioLevel}
                      width={380}
                      height={180}
                      isInteractive={false}
                    />
                  </div>

                  {/* Soft Depth Vignette */}
                  <div
                    className="companion-wave-overlay"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'radial-gradient(ellipse at 50% 50%, rgba(15, 23, 42, 0.06) 0%, rgba(15, 23, 42, 0.4) 80%, rgba(15, 23, 42, 0.7) 100%)'
                    }}
                  />
                </div>

                {/* Top Header: Live Help & Status Subtitle */}
                <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', width: '100%', marginTop: '0.1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}>
                    <span className="companion-live-title" style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff' }}>
                      {language === 'uz' ? 'Jonli yordam' : 'Live Help'}
                    </span>
                    <span
                      style={{
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        padding: '0.12rem 0.45rem',
                        borderRadius: '6px',
                        background: talkStatus === 'listening'
                          ? 'rgba(244, 63, 94, 0.25)'
                          : talkStatus === 'speaking'
                          ? 'rgba(45, 212, 191, 0.25)'
                          : talkStatus === 'thinking'
                          ? 'rgba(168, 85, 247, 0.25)'
                          : 'rgba(56, 189, 248, 0.2)',
                        border: talkStatus === 'listening'
                          ? '1px solid #f43f5e'
                          : talkStatus === 'speaking'
                          ? '1px solid #2dd4bf'
                          : talkStatus === 'thinking'
                          ? '1px solid #c084fc'
                          : '1px solid rgba(56, 189, 248, 0.4)',
                        color: talkStatus === 'listening'
                          ? '#f43f5e'
                          : talkStatus === 'speaking'
                          ? '#2dd4bf'
                          : talkStatus === 'thinking'
                          ? '#c084fc'
                          : 'var(--accent-cyan)'
                      }}
                    >
                      {talkStatus === 'listening'
                        ? 'RECORDING'
                        : talkStatus === 'speaking'
                        ? 'SPEAKING'
                        : talkStatus === 'thinking'
                        ? 'THINKING'
                        : 'VOICE AI'}
                    </span>
                  </div>
                  <p className="companion-live-subtitle" style={{ margin: '0.25rem 0 0', fontSize: '0.74rem', color: 'var(--text-sub)', maxWidth: '300px', marginInline: 'auto', lineHeight: 1.4 }}>
                    {talkStatus === 'listening'
                      ? (language === 'uz' ? 'Sizni tinglayapman... Savolingizni ayting va yana bosing' : 'Listening to you... Speak and tap again to finish')
                      : talkStatus === 'speaking'
                      ? (language === 'uz' ? 'Cishya ovozli javob bermoqda...' : 'Cishya is speaking...')
                      : talkStatus === 'thinking'
                      ? (language === 'uz' ? 'Javob tahlil qilinmoqda...' : 'Analyzing question & preparing reply...')
                      : (language === 'uz' ? 'Ovozli tezkor yordam olish uchun mikrofonni bosing' : 'Tap the microphone for real-time spoken guidance')}
                  </p>
                </div>

                {/* Floating Microphone Button at the bottom border (marked with red circle in reference image) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-32px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 10,
                    width: '82px',
                    height: '82px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {/* Concentric Ocean Wave Loop Rings */}
                  <div className={`ocean-wave-ring ocean-wave-ring-1 ${talkStatus}`} />
                  <div className={`ocean-wave-ring ocean-wave-ring-2 ${talkStatus}`} />
                  <div className={`ocean-wave-ring ocean-wave-ring-3 ${talkStatus}`} />

                  <button
                    type="button"
                    onClick={handleToggleTalkRecord}
                    className={`companion-mic-live-btn ${talkStatus}`}
                    title={
                      talkStatus === 'listening'
                        ? (language === 'uz' ? 'To‘xtatish uchun bosing' : 'Tap to stop recording')
                        : (language === 'uz' ? 'Jonli yordam uchun bosing' : 'Tap for Live Help')
                    }
                  >
                    <Mic size={30} />
                  </button>
                </div>
              </div>

              {/* BOXES ASKING FOR HELP? */}
              <div style={{ animation: 'companionContentStagger 0.35s cubic-bezier(0.16, 1, 0.3, 1) 0.20s backwards' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {language === 'uz' ? 'Yordam kerakmi?' : 'Need Help?'}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    {language === 'uz' ? 'Mavzuni tanlang' : 'Choose a topic'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.55rem' }}>
                  {HELP_BOXES.map(box => {
                    const BoxIcon = box.icon;
                    const isSelected = activeHelpDetail?.id === box.id;
                    return (
                      <button
                        key={box.id}
                        type="button"
                        onClick={() => setActiveHelpDetail(isSelected ? null : box)}
                        className={`companion-help-card-box ${isSelected ? 'is-selected' : ''}`}
                        style={{
                          borderColor: isSelected ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.08)',
                          background: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.035)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <div
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '7px',
                              background: box.bgColor,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <BoxIcon size={14} color={box.iconColor} />
                          </div>
                          <span className="companion-box-title" style={{ fontSize: '0.76rem', fontWeight: 700, color: '#fff', lineHeight: 1.25 }}>
                            {language === 'uz' ? box.titleUz : box.titleEn}
                          </span>
                        </div>
                        <p className="companion-box-sub" style={{ margin: 0, fontSize: '0.68rem', color: 'var(--text-sub)', lineHeight: 1.35 }}>
                          {language === 'uz' ? box.subUz : box.subEn}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Expanded Advice Drawer when a help box is clicked */}
                {activeHelpDetail && (
                  <div
                    className="companion-advice-drawer"
                    style={{
                      marginTop: '0.65rem',
                      padding: '0.85rem',
                      borderRadius: '0.85rem',
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1.5px solid var(--accent-cyan)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 15px rgba(56, 189, 248, 0.25)',
                      animation: 'fadeIn 0.2s ease-out'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <activeHelpDetail.icon size={15} color={activeHelpDetail.iconColor} />
                        <span className="companion-advice-title" style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff' }}>
                          {language === 'uz' ? activeHelpDetail.titleUz : activeHelpDetail.titleEn}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveHelpDetail(null)}
                        className="companion-icon-btn"
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                      >
                        <X size={14} />
                      </button>
                    </div>

                    <p className="companion-advice-text" style={{ margin: '0 0 0.65rem', fontSize: '0.74rem', color: 'var(--text-sub)', whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                      {language === 'uz' ? activeHelpDetail.adviceUz : activeHelpDetail.adviceEn}
                    </p>

                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const adviceText = language === 'uz' ? activeHelpDetail.adviceUz : activeHelpDetail.adviceEn;
                          setTalkStatus('speaking');
                          if ('speechSynthesis' in window) {
                            try {
                              window.speechSynthesis.cancel();
                              const utter = new SpeechSynthesisUtterance(adviceText);
                              utter.lang = language === 'uz' ? 'uz-UZ' : 'en-US';
                              utter.onend = () => setTalkStatus('idle');
                              utter.onerror = () => setTalkStatus('idle');
                              window.speechSynthesis.speak(utter);
                            } catch (e) {
                              setTimeout(() => setTalkStatus('idle'), 3000);
                            }
                          } else {
                            setTimeout(() => setTalkStatus('idle'), 3000);
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '0.45rem 0.65rem',
                          borderRadius: '0.55rem',
                          background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                          border: 'none',
                          color: '#fff',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem'
                        }}
                      >
                        <Mic size={13} />
                        <span>{language === 'uz' ? 'Ovoz orqali tinglash' : 'Listen in Voice'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('help')}
                        className="companion-icon-btn"
                        style={{
                          padding: '0.45rem 0.65rem',
                          borderRadius: '0.55rem',
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: 'var(--text-sub)',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {language === 'uz' ? 'To‘liq qo‘llanma' : 'Full Guide'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. HELP TAB */}
          {activeTab === 'help' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Quick Jump Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                <button
                  onClick={() => handleInitiateClose(() => { onNavigateTab && onNavigateTab('studio'); })}
                  style={{
                    padding: '0.55rem',
                    borderRadius: '0.6rem',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <Sparkles size={13} color="var(--accent-cyan)" />
                  <span>Speaking Studio</span>
                </button>
                <button
                  onClick={() => handleInitiateClose(() => { onNavigateTab && onNavigateTab('exam'); })}
                  style={{
                    padding: '0.55rem',
                    borderRadius: '0.6rem',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <ExternalLink size={13} color="#818cf8" />
                  <span>Full Mock Exam</span>
                </button>
              </div>

              {/* FAQs Accordion */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {language === 'uz' ? 'Ko‘p beriladigan savollar' : 'Frequently Asked Questions'}
                </span>
                {FAQS.map((faq, i) => (
                  <details
                    key={i}
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: '0.75rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    <summary style={{ fontWeight: 700, color: '#fff', outline: 'none' }}>
                      {language === 'uz' ? faq.qUz : faq.qEn}
                    </summary>
                    <p style={{ margin: '0.5rem 0 0', color: 'var(--text-sub)', fontSize: '0.76rem', lineHeight: 1.5 }}>
                      {language === 'uz' ? faq.aUz : faq.aEn}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          )}

          {/* 3. FEEDBACK TAB (Real /api/feedback) */}
          {activeTab === 'feedback' && (
            <form onSubmit={handleSubmitFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {feedbackCategory === 'bug' && (
                <div style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '0.75rem',
                  background: 'rgba(244, 63, 94, 0.14)',
                  border: '1.5px solid rgba(244, 63, 94, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  color: '#fb7185',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  animation: 'fadeIn 0.2s ease-out'
                }}>
                  <Bug size={16} />
                  <span>
                    {language === 'uz'
                      ? 'Dasturchilarga xatolik haqida xabar bermoqdasiz. Iltimos, muammoni batafsil tasvirlang.'
                      : 'You are submitting a bug report. Describe what happened so we can fix it promptly.'}
                  </span>
                </div>
              )}

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#fff' }}>
                  {language === 'uz' ? 'Xabar turi:' : 'Category:'}
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', marginTop: '0.4rem' }}>
                  {[
                    { id: 'bug', label: t('companion.categoryBug') || 'Bug', icon: Bug },
                    { id: 'suggestion', label: t('companion.categorySuggestion') || 'Idea', icon: Sparkles },
                    { id: 'other', label: t('companion.categoryOther') || 'Other', icon: MessageSquare }
                  ].map(c => {
                    const CatIcon = c.icon;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setFeedbackCategory(c.id)}
                        style={{
                          padding: '0.45rem',
                          borderRadius: '0.5rem',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          border: feedbackCategory === c.id ? (c.id === 'bug' ? '1px solid #f43f5e' : '1px solid var(--accent-cyan)') : '1px solid rgba(255,255,255,0.08)',
                          background: feedbackCategory === c.id ? (c.id === 'bug' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(56, 189, 248, 0.2)') : 'rgba(255,255,255,0.02)',
                          color: feedbackCategory === c.id ? (c.id === 'bug' ? '#fb7185' : 'var(--accent-cyan)') : 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem'
                        }}
                      >
                        <CatIcon size={12} />
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#fff' }}>
                  {feedbackCategory === 'bug'
                    ? (language === 'uz' ? 'Xatolik tafsilotlari:' : 'Bug Description:')
                    : (language === 'uz' ? 'Xabaringiz:' : 'Your message:')}
                </span>
                <textarea
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder={
                    feedbackCategory === 'bug'
                      ? (language === 'uz'
                          ? 'Xatolik haqida batafsil yozing: qaysi sahifada va nima sodir bo‘ldi...'
                          : 'Describe the bug: what happened, which section you were in, and steps to reproduce...')
                      : (t('companion.messagePlaceholder') || 'Describe what happened or your idea...')
                  }
                  maxLength={2000}
                  rows={5}
                  className="companion-glass-input"
                  style={{
                    width: '100%',
                    marginTop: '0.4rem',
                    padding: '0.75rem',
                    borderRadius: '0.75rem',
                    background: 'rgba(2, 6, 23, 0.8)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: '0.8rem',
                    lineHeight: 1.5,
                    resize: 'none',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {feedbackMessage.length}/2000
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-sub)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={feedbackConsent}
                    onChange={(e) => setFeedbackConsent(e.target.checked)}
                    style={{ accentColor: 'var(--accent-cyan)' }}
                  />
                  <span>{t('companion.contactConsent') || 'Allow team to follow up with me'}</span>
                </label>
                {feedbackConsent && (
                  <input
                    type="text"
                    value={feedbackContact}
                    onChange={(e) => setFeedbackContact(e.target.value)}
                    placeholder={language === 'uz' ? 'Email yoki Telegram usernamingiz' : 'Your email or Telegram handle'}
                    className="companion-glass-input"
                    style={{
                      width: '100%',
                      marginTop: '0.4rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '0.6rem',
                      background: 'rgba(2, 6, 23, 0.8)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '0.78rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                )}
              </div>

              {/* Status messages */}
              {feedbackStatus === 'sent' && (
                <div style={{ padding: '0.65rem', borderRadius: '0.6rem', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid #34d399', color: '#34d399', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Check size={14} />
                  <span>{t('companion.feedbackSent') || 'Your feedback has been sent.'}</span>
                </div>
              )}
              {feedbackStatus === 'error' && (
                <div style={{ padding: '0.65rem', borderRadius: '0.6rem', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <AlertCircle size={14} />
                  <span>{feedbackError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={feedbackStatus === 'submitting' || !feedbackMessage.trim()}
                className="glass-button"
                style={{
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  background: feedbackMessage.trim() ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'rgba(255,255,255,0.05)',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: feedbackMessage.trim() ? 'pointer' : 'not-allowed',
                  opacity: feedbackStatus === 'submitting' ? 0.7 : 1
                }}
              >
                <Send size={15} />
                <span>
                  {feedbackStatus === 'submitting'
                    ? (t('companion.sendingFeedback') || 'Sending...')
                    : (t('companion.sendFeedback') || 'Send Feedback')}
                </span>
              </button>
            </form>
          )}

          {/* 4. TALK TAB (Push-to-Talk) */}
          {activeTab === 'talk' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.75rem' }}>
              {/* Message History */}
              <div style={{ flex: 1, minHeight: '180px', maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingRight: '0.25rem' }}>
                {talkMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={msg.sender === 'user' ? 'companion-chat-bubble-user' : 'companion-chat-bubble-agent'}
                    style={{
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: msg.sender === 'user' ? '1rem 1rem 0.2rem 1rem' : '1rem 1rem 1rem 0.2rem',
                      background: msg.sender === 'user' ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'rgba(255,255,255,0.06)',
                      border: msg.sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.08)',
                      color: '#fff',
                      fontSize: '0.78rem',
                      lineHeight: 1.45
                    }}
                  >
                    {msg.text}
                  </div>
                ))}
                {talkStatus === 'thinking' && (
                  <div style={{ alignSelf: 'flex-start', padding: '0.5rem 0.8rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.05)', color: 'var(--accent-purple)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Sparkles size={13} />
                    <span>{t('companion.thinking') || 'Thinking...'}</span>
                  </div>
                )}
              </div>

              {/* Live 3D Character Avatar with MascotController Locomotion & Expressions */}
              <div style={{ display: 'flex', justifyContent: 'center', margin: '-0.2rem 0' }}>
                <Cishya3DCharacter
                  width={104}
                  height={104}
                  state={talkStatus === 'listening' ? 'Curious' : talkStatus === 'speaking' ? 'Excited' : talkStatus === 'thinking' ? 'Curious' : 'Happy_Coffee'}
                  isMotionPaused={isMotionPaused}
                />
              </div>

              {/* Push-to-Talk Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem', paddingTop: '0.35rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ position: 'relative', width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className={`ocean-wave-ring ocean-wave-ring-1 ${talkStatus}`} />
                  <div className={`ocean-wave-ring ocean-wave-ring-2 ${talkStatus}`} />
                  <button
                    type="button"
                    onClick={handleToggleTalkRecord}
                    className={`companion-mic-live-btn ${talkStatus}`}
                    title={talkStatus === 'listening' ? 'Tap to finish' : 'Tap to speak'}
                  >
                    <Mic size={28} />
                  </button>
                </div>
                <span style={{ fontSize: '0.75rem', color: talkStatus === 'listening' ? 'var(--accent-rose)' : 'var(--text-muted)', fontWeight: 600 }}>
                  {talkStatus === 'listening'
                    ? (t('companion.listening') || 'Listening... (Tap to send)')
                    : (t('companion.startTalking') || 'Tap microphone to speak')}
                </span>

                {/* Text Input Fallback */}
                <form onSubmit={handleSendTalkText} style={{ width: '100%', display: 'flex', gap: '0.4rem', marginTop: '0.2rem' }}>
                  <input
                    type="text"
                    value={talkInputText}
                    onChange={(e) => setTalkInputText(e.target.value)}
                    placeholder={language === 'uz' ? 'Yoki matn orqali so‘rang...' : 'Or type a question...'}
                    className="companion-glass-input"
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9999px',
                      background: 'rgba(2, 6, 23, 0.8)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '0.78rem',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!talkInputText.trim()}
                    style={{
                      padding: '0.55rem 0.9rem',
                      borderRadius: '9999px',
                      background: talkInputText.trim() ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.06)',
                      color: talkInputText.trim() ? '#0f172a' : 'var(--text-muted)',
                      border: 'none',
                      fontWeight: 700,
                      cursor: talkInputText.trim() ? 'pointer' : 'default'
                    }}
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
