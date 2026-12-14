import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Award, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Clock, 
  Send, 
  X, 
  CheckCircle2, 
  Bookmark, 
  Check, 
  Lightbulb, 
  MessageSquare,
  HelpCircle,
  Zap,
  Activity,
  Loader2,
  Headphones
} from 'lucide-react';
import confetti from 'canvas-confetti';
import ChatGptVoiceOrb from './ChatGptVoiceOrb';
import AiPartnerTrackingIcon from './AiPartnerTrackingIcon';
import { analyzeIELTSSpeech } from '../utils/ieltsFeedbackEngine';
import { createUnifiedAssessment } from '../utils/assessmentContract';
import { fetchNeuralVoiceAudio } from '../utils/examinerVoiceEngine';
import { getAuthIdToken } from '../firebase';

const CASUAL_TOPIC_EN = {
  id: 'cishya_maya_talk_en',
  title: 'Thought Partner & Casual Dialogue',
  opening: "Hey there! I'm Cishya AI, your creative thought partner and speaking companion. Whether you want to bounce ideas around, practice for IELTS, or just chat about life, I'm all ears. What's on your mind today?",
  followUps: [
    "Ooh, that's such a fascinating perspective! What led you to see it that way?",
    "Totally! If you had to argue the exact opposite case just for fun, what would you say?",
    "That's wild! How do you think that shapes the way people live their day-to-day lives?",
    "I love that analogy! What's another real-world example of that in action?"
  ]
};

const CASUAL_TOPIC_UZ = {
  id: 'cishya_maya_talk_uz',
  title: 'Erkin Muloqot va Ijodiy Suhbat',
  opening: "Assalomu alaykum! Men Cishya AI — sizning ijodiy suhbatdoshingiz va IELTS bo'yicha hamkoringizman. Yangi g'oyalarni muhokama qilamizmi, nutq mashq qilamizmi yoki shunchaki dildan suhbatlashamizmi, men tayyorman! Bugun nimalar haqida o'ylayapsiz?",
  followUps: [
    "Voy, judayam qiziq fikr bo'ldi! Aynan nima sababdan shunday deb o'ylaysiz?",
    "Rostdan-a! Agar kimdir sizga butunlay teskari fikr bildirsa, qanday javob bergan bo'lardingiz?",
    "Ajoyib yondashuv! Bu holat kundalik hayotimizda qanday o'zgarishlarga sabab bo'lmoqda deb hisoblaysiz?",
    "Fikringiz juda to'g'ri. Bunga hayotiy biror yorqin misol keltira olasizmi?"
  ]
};

export default function AIPracticePartnerModal({ isOpen, onClose, onSaveNote, user, onSessionComplete }) {
  const [partnerLanguage, setPartnerLanguage] = useState('en');
  const [activeTopic, setActiveTopic] = useState(CASUAL_TOPIC_EN);

  const [messages, setMessages] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSeconds, setSpeechSeconds] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0); // Up to 30 mins
  const [maxMinutes] = useState(30);
  const [audioMuted, setAudioMuted] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [finalReport, setFinalReport] = useState(null);
  const [userInputText, setUserInputText] = useState('');
  const [savedNotes, setSavedNotes] = useState({});
  const [isSessionStarted, setIsSessionStarted] = useState(false);
  const [isSessionPaused, setIsSessionPaused] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');

  // ChatGPT-style voice orb animation states
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isTyping, setIsTyping] = useState(false); // AI typing state for chat mode
  const [aiAudioLevel, setAiAudioLevel] = useState(0);
  const [micAudioLevel, setMicAudioLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [viewMode, setViewMode] = useState('voice'); // 'voice' | 'chat'
  const [showTypeInput, setShowTypeInput] = useState(false);

  const sessionTimerRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const transcriptAccRef = useRef('');
  const messagesEndRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const micAnimFrameRef = useRef(null);
  const currentAudioRef = useRef(null);
  const persistentAudioRef = useRef(null);
  const currentBufferSourceRef = useRef(null);
  const aiAnimFrameRef = useRef(null);
  const speechGenRef = useRef(0);

  // Auto turn-taking and async event sync refs
  const viewModeRef = useRef(viewMode);
  const isSessionStartedRef = useRef(isSessionStarted);
  const isSessionPausedRef = useRef(isSessionPaused);
  const isRecordingRef = useRef(isRecording);
  const partnerLanguageRef = useRef(partnerLanguage);
  const silenceTimeoutRef = useRef(null);
  const hasSpokenInTurnRef = useRef(false);
  const autoListenTimerRef = useRef(null);

  useEffect(() => { viewModeRef.current = viewMode; }, [viewMode]);
  useEffect(() => { isSessionStartedRef.current = isSessionStarted; }, [isSessionStarted]);
  useEffect(() => { isSessionPausedRef.current = isSessionPaused; }, [isSessionPaused]);
  useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);
  useEffect(() => { partnerLanguageRef.current = partnerLanguage; }, [partnerLanguage]);

  // Modulation of AI speech audio level for realistic fluid undulation
  useEffect(() => {
    if (!isAISpeaking) {
      setAiAudioLevel(0);
      return;
    }
    let step = 0;
    const interval = setInterval(() => {
      step += 0.28;
      const wave = 0.45 + Math.sin(step * 3.5) * 0.28 + Math.cos(step * 5.2) * 0.16;
      setAiAudioLevel(Math.max(0.18, Math.min(wave, 0.95)));
    }, 55);
    return () => clearInterval(interval);
  }, [isAISpeaking]);

  // Clean up Web Audio resources and timers on unmount
  useEffect(() => {
    return () => {
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
      if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
      if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
      if (aiAnimFrameRef.current) cancelAnimationFrame(aiAnimFrameRef.current);
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch (e) {}
      }
      if (currentAudioRef.current) {
        try {
          currentAudioRef.current.pause();
          currentAudioRef.current.src = '';
        } catch (e) {}
        currentAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, viewMode, isTyping]);

  // Overall Session Timer (up to 30 mins) - only active after candidate starts conversation and not paused
  useEffect(() => {
    if (isOpen && !finalReport && isSessionStarted && !isSessionPaused) {
      sessionTimerRef.current = setInterval(() => {
        setSessionSeconds(prev => {
          if (prev >= maxMinutes * 60) {
            clearInterval(sessionTimerRef.current);
            finishSessionAndEvaluate();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(sessionTimerRef.current);
    }
    return () => clearInterval(sessionTimerRef.current);
  }, [isOpen, finalReport, isSessionStarted, isSessionPaused, maxMinutes]);

  // Candidate Live Speaking Counter
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setSpeechSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(recordingTimerRef.current);
    }
    return () => clearInterval(recordingTimerRef.current);
  }, [isRecording]);

  // Web Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = partnerLanguageRef.current === 'uz' ? 'uz-UZ' : 'en-US';

        recognition.onresult = (event) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript + ' ';
          }
          const clean = text.trim();
          transcriptAccRef.current = clean;
          setLiveTranscript(clean);

          // Candidate spoke words -> arm silence timeout for auto turn-taking
          if (clean.length > 0) {
            hasSpokenInTurnRef.current = true;
            if (silenceTimeoutRef.current) {
              clearTimeout(silenceTimeoutRef.current);
            }
            silenceTimeoutRef.current = setTimeout(() => {
              if (isRecordingRef.current && viewModeRef.current === 'voice') {
                stopRecordingAndSend();
              }
            }, 950);
          }
        };

        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('SpeechRecognition init note:', e);
      }
    }
  }, []);

  // Stop any playing audio (both HTMLAudioElement and speechSynthesis)
  const stopAudioPlayback = () => {
    speechGenRef.current++;
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
    if (aiAnimFrameRef.current) {
      cancelAnimationFrame(aiAnimFrameRef.current);
      aiAnimFrameRef.current = null;
    }
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.src = '';
      } catch (e) {}
      currentAudioRef.current = null;
    }
    if (currentBufferSourceRef.current) {
      try {
        currentBufferSourceRef.current.stop();
        currentBufferSourceRef.current.disconnect();
      } catch (e) {}
      currentBufferSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsAISpeaking(false);
    setAiAudioLevel(0);
  };

  // Reset state when modal is closed
  useEffect(() => {
    if (!isOpen) {
      stopAudioPlayback();
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
      if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
      setIsSessionStarted(false);
      setIsSessionPaused(false);
      isSessionPausedRef.current = false;
      setIsAISpeaking(false);
      setIsThinking(false);
      setIsTyping(false);
      setSessionSeconds(0);
      setMessages([]);
      setFinalReport(null);
    }
  }, [isOpen]);

  // Pre-warm opening audio in background so "Start Conversation" plays instantly without latency
  useEffect(() => {
    if (!isOpen) return;
    const prewarm = (text, lang) => {
      if (!text) return;
      const trimmed = text.trim();
      const match = trimmed.match(/^([^.!?]+[.!?]+)\s+([\s\S]+)$/);
      const firstChunk = match && match[1] && match[2] ? match[1].trim() : trimmed;
      fetchNeuralVoiceAudio(firstChunk, lang, 'conversation', null).catch(() => {});
    };
    if (activeTopic?.opening) {
      prewarm(activeTopic.opening, partnerLanguage);
    }
    if (partnerLanguage === 'en') {
      prewarm(CASUAL_TOPIC_UZ.opening, 'uz');
    } else {
      prewarm(CASUAL_TOPIC_EN.opening, 'en');
    }
  }, [isOpen, activeTopic, partnerLanguage]);


  // Canonical bilingual switch detection and lexical framing (v3 single-voice contract)
  const CYR_MAP = {
    'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n',
    'о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','ъ':'\'','ь':'','э':'e','ю':'yu','я':'ya',
    'ў':'o\'','ғ':'g\'','қ':'q','ҳ':'h'
  };

  const canonical = (text) => {
    let t = (text || '').normalize('NFC').toLowerCase();
    t = t.replace(/[’‘ʻʼ`ʹˈˊ]/g, "'");
    return t.split('').map(c => CYR_MAP[c] || c).join('');
  };

  const unquoted = (text) => {
    let t = (text || '').replace(/"[^"\n]*"|“[^”\n]*”|«[^»\n]*»/g, ' ');
    return t.replace(/(?<!\w)'[^'\n]+'(?!\w)/g, ' ');
  };

  const tokens = (text) => {
    const matches = canonical(unquoted(text)).match(/[a-z]+(?:'[a-z]+)*/g);
    return matches || [];
  };

  const UZ_WORDS_SET = new Set(`
salom assalomu alaykum men siz biz sen u bugun kecha ertaga hozir qanday qalay
qandaysiz yaxshimisiz yaxshi yomon rahmat uchun bilan haqida qayerda qachon nega
nima nimani menga sizga kerak mumkin lekin ammo chunki ham juda biroz ancha
charchadim tayyorman tushunmadim bilmayman xohlayman iltimos savol savollarini
javob bering gapiring gapir gaplashamiz gaplashaylik qilamiz qilamizmi qilaylik
qilmoqchiman qilgim kelyapti mashq o'zbekcha o'zbek inglizcha tilida davom
bo'ldi to'g'ri yo'q qandaydir yaxshi ekan ekanman ishlayman ishda o'qish
o'rganmoqchiman vaqtim kayfiyatim bugungi tushuntiring ayting ayt ishlar
`.trim().split(/\s+/));

  const EN_WORDS_SET = new Set(`
i you we they he she it am is are was were my your our the a an what where when
why how would could should usually because about actually really enjoy think
hometown weekend work study let's practice today tired please tell explain
want like have has do does can need speak talk respond reply answer continue
`.trim().split(/\s+/));

  const NEUTRAL_SET = new Set(["ok", "okay", "yes", "yeah", "ha", "xo'p", "xop", "hmm", "aha", "normal", "no"]);

  const UZ_TARGET = "(?:o'?zbek(?:cha|\\s+tilida|\\s+tiliga)?|uzbek(?:cha|\\s+tilida)?)";
  const EN_TARGET = "(?:ingliz(?:cha|\\s+tilida|\\s+tiliga)?|english)";
  const UZ_ACTION = "(?:gapir(?:ing|aylik)?|gaplash(?:ing|aylik|amiz)?|so'zlash(?:ing|aylik|amiz)?|javob\\s+ber(?:ing|gin|avering)?|davom\\s+et(?:ing|aylik|amiz)?|yoz(?:ing|avering)?|tushuntir(?:ing)?|ayt(?:ing)?|o't(?:ing|aylik)?|qayt(?:ing|aylik)?)\\b";

  const NEG_UZ = /\b(?:gapirma(?:ng)?|gaplashma(?:ng)?|yozma(?:ng)?|aytma(?:ng)?|berma(?:ng)?|etma(?:ng)?|o'tma(?:ng)?)\b/i;
  const NEG_EN = /\b(?:not|don't|dont|never|stop|avoid)\b/i;
  const TRANSLATION = /\b(?:translate|translation|means?|how do (?:i|you) say|tarjima|so'zi|degani|degan)\b/i;

  const detectExplicitLanguageSwitch = (text) => {
    if (!text || typeof text !== 'string') return null;
    const t = canonical(unquoted(text));
    const fullUz = new RegExp(`^\\s*(?:(?:in|faqat)\\s+)?${UZ_TARGET}(?:\\s+(?:please|iltimos))?[.!?\\s]*$`, 'i');
    const fullEn = new RegExp(`^\\s*(?:(?:in|faqat)\\s+)?${EN_TARGET}(?:\\s+(?:please|iltimos))?[.!?\\s]*$`, 'i');
    if (fullUz.test(t)) return 'uz';
    if (fullEn.test(t)) return 'en';

    const clauses = t.split(/[.!?;,\n]+|\bbut\b|\blekin\b/i);
    let found = null;
    for (const clause of clauses) {
      if (TRANSLATION.test(clause)) continue;
      if (NEG_UZ.test(clause) || NEG_EN.test(clause)) continue;
      const candidates = [];
      const uzPatterns = [
        new RegExp(`\\b${UZ_TARGET}\\s+${UZ_ACTION}`, 'i'),
        new RegExp(`\\b(?:speak|talk|respond|reply|answer|continue|switch|write|explain)\\b(?:\\s+\\w+){0,4}?\\s+${UZ_TARGET}\\b`, 'i'),
        new RegExp(`\\b(?:use)\\s+${UZ_TARGET}\\b`, 'i'),
        new RegExp(`\\b${UZ_TARGET}\\s+(?:please|iltimos)\\b`, 'i'),
        new RegExp(`\\b(?:nega|why)\\b.*?${UZ_TARGET}.*?(?:gapir|speak|respond|reply)`, 'i')
      ];
      const enPatterns = [
        new RegExp(`\\b${EN_TARGET}\\s+${UZ_ACTION}`, 'i'),
        new RegExp(`\\b(?:speak|talk|respond|reply|answer|continue|switch|write|explain)\\b(?:\\s+\\w+){0,4}?\\s+${EN_TARGET}\\b`, 'i'),
        new RegExp(`\\b(?:use)\\s+${EN_TARGET}\\b`, 'i'),
        new RegExp(`\\b${EN_TARGET}\\s+(?:please|iltimos)\\b`, 'i'),
        new RegExp(`\\b(?:nega|why)\\b.*?${EN_TARGET}.*?(?:gapir|speak|respond|reply)`, 'i')
      ];
      for (const p of uzPatterns) {
        const m = p.exec(clause);
        if (m) candidates.push({ idx: m.index, lang: 'uz' });
      }
      for (const p of enPatterns) {
        const m = p.exec(clause);
        if (m) candidates.push({ idx: m.index, lang: 'en' });
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => b.idx - a.idx);
        found = candidates[0].lang;
      }
    }
    return found;
  };

  const detectMessageLanguage = (text, currentLang = 'en') => {
    if (!text || typeof text !== 'string') return currentLang;
    const explicit = detectExplicitLanguageSwitch(text);
    if (explicit) return explicit;

    const ts = tokens(text);
    if (!ts.length || (ts.length <= 2 && ts.every(t => NEUTRAL_SET.has(t)))) {
      return currentLang;
    }
    let uz = 0;
    let en = 0;
    for (const t of ts) {
      if (UZ_WORDS_SET.has(t)) uz++;
      if (EN_WORDS_SET.has(t)) en++;
    }
    if (uz >= 2 && uz >= en) return 'uz';
    if (uz === 1 && en === 0 && ['salom', 'charchadim', 'tushunmadim', 'qandaysiz'].includes(ts[0])) return 'uz';
    if (en >= 2 && en > uz) return 'en';

    // Phonetic ASR fallback
    const lower = text.toLowerCase().trim();
    const phoneticUzbek = (lower.match(/\b(make a feedback bear|mega feedback bear|not came each in|nut came each in|slam can dies|slam can die says|is back cha|rock mat|gap lash|mening|meaning|so lom|suh lom)\b/gi) || []).length;
    if (phoneticUzbek > 0) return 'uz';

    return currentLang;
  };

  // Toggle or switch conversation language between English and Uzbek (preserves topic content)
  const handleLanguageChange = (lang) => {
    if (isAISpeaking) {
      stopAudioPlayback();
    }
    partnerLanguageRef.current = lang;
    setPartnerLanguage(lang);
    if (!isSessionStarted) {
      const newTopic = lang === 'uz' ? CASUAL_TOPIC_UZ : CASUAL_TOPIC_EN;
      setActiveTopic(newTopic);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = lang === 'uz' ? 'uz-UZ' : 'en-US';
      } catch (e) {}
    }
  };

  // Explicitly start conversation upon user pressing Start button or tapping orb
  const handleStartConversation = (topic = activeTopic) => {
    stopAudioPlayback();
    setVoiceNotice('');
    setIsSessionStarted(true);
    isSessionStartedRef.current = true;
    viewModeRef.current = 'voice';
    setSessionSeconds(0);
    // Unlock AudioContext and persistent HTMLAudioElement directly during user click interaction
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioContextRef.current ??= new AudioCtx();
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(() => {});
        }
      }
      if (!persistentAudioRef.current && typeof Audio !== 'undefined') {
        persistentAudioRef.current = new Audio();
      }
      if (persistentAudioRef.current) {
        persistentAudioRef.current.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        persistentAudioRef.current.play().then(() => {
          persistentAudioRef.current.pause();
        }).catch(() => {});
      }
    } catch (e) {}
    const openingMsg = {
      id: 'msg_0',
      sender: 'ai',
      text: topic.opening,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([openingMsg]);
    speakAI(topic.opening);
  };

  // Pause session: halts timer, audio, and mic while preserving active conversation state
  const handlePauseSession = () => {
    stopAudioPlayback();
    if (isRecording) {
      if (mediaRecorderRef.current) try { mediaRecorderRef.current.stop(); } catch (e) {}
      if (recognitionRef.current) try { recognitionRef.current.stop(); } catch (e) {}
      setIsRecording(false);
    }
    setIsSessionPaused(true);
    isSessionPausedRef.current = true;
  };

  // Resume session: resumes active countdown and re-opens listening
  const handleResumeSession = () => {
    setIsSessionPaused(false);
    isSessionPausedRef.current = false;
    if (viewModeRef.current === 'voice') {
      startRecording();
    }
  };

  // Fallback speech synthesis to ensure zero dead silence if neural API is busy
  const speakFallback = (textToSpeak, effectiveLang, onDone) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      if (onDone) onDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      const isUz = effectiveLang === 'uz';
      utterance.lang = isUz ? 'uz-UZ' : 'en-US';
      const voices = window.speechSynthesis.getVoices();
      
      // STRICT FILTER: NEVER choose a robotic male voice (David, Mark, George, Guy, etc.)
      const femaleMatch = voices.find(v => {
        const name = (v.name || '').toLowerCase();
        const l = (v.lang || '').toLowerCase();
        if (isUz) return (l.startsWith('uz') || l.startsWith('tr')) && (name.includes('female') || name.includes('madina') || name.includes('natural') || !name.includes('male'));
        return l.startsWith('en') && (
          name.includes('zira') || 
          name.includes('jenny') || 
          name.includes('aria') || 
          name.includes('samantha') || 
          name.includes('victoria') || 
          name.includes('female') || 
          name.includes('natural')
        );
      }) || voices.find(v => {
        const name = (v.name || '').toLowerCase();
        const l = (v.lang || '').toLowerCase();
        return isUz 
          ? (l.startsWith('uz') || l.startsWith('tr'))
          : (l.startsWith('en') && !name.includes('david') && !name.includes('mark') && !name.includes('george') && !name.includes('guy') && !name.includes('male'));
      });

      if (femaleMatch) utterance.voice = femaleMatch;
      utterance.rate = isUz ? 1.05 : 0.98;
      utterance.pitch = 1.08; // Warm female assistant pitch, never deep robotic male
      utterance.onstart = () => {
        setIsAISpeaking(true);
        setIsThinking(false);
      };
      utterance.onend = () => {
        setIsAISpeaking(false);
        if (onDone) onDone();
      };
      utterance.onerror = () => {
        setIsAISpeaking(false);
        if (onDone) onDone();
      };
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      if (onDone) onDone();
    }
  };

  const finishSpeakingTurn = () => {
    setIsAISpeaking(false);
    setIsThinking(false);
    setAiAudioLevel(0);
    if (aiAnimFrameRef.current) cancelAnimationFrame(aiAnimFrameRef.current);
    if (viewModeRef.current === 'voice' && !isRecordingRef.current) {
      if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = setTimeout(() => {
        startRecording();
      }, 300);
    }
  };

  // If voice synthesis is unavailable, show notice and speak via fallback so user never has silence
  const handleVoiceUnavailable = (err = null, fallbackText = null) => {
    setAiAudioLevel(0);
    const isUz = partnerLanguageRef.current === 'uz';
    const msg = err?.message || '';
    if (msg.includes('quota') || msg.includes('429')) {
      setVoiceNotice(
        isUz
          ? "Cishya AI ovoz xizmati band boʻldi. Zaxira ovoz orqali davom etilmoqda."
          : "Cishya AI studio voice is busy. Continuing with backup speech."
      );
    }
    if (fallbackText) {
      speakFallback(fallbackText, partnerLanguageRef.current, finishSpeakingTurn);
      return;
    }
    finishSpeakingTurn();
  };

  // High-Definition Studio Voice Streaming with Instant First-Sentence Pipelining (Cishya AI Voice)
  const speakAI = async (text, langOverride = null) => {
    stopAudioPlayback();
    if (audioMuted || !text) {
      setIsAISpeaking(false);
      setIsThinking(false);
      return;
    }

    const effectiveLang = langOverride || partnerLanguageRef.current;
    const currentGen = ++speechGenRef.current;
    setIsThinking(true);

    const trimmed = text.trim();
    // Split into first sentence and remainder for instant response streaming
    const match = trimmed.match(/^([^.!?]+[.!?]+)\s+([\s\S]+)$/);
    const hasMultiple = Boolean(match && match[1] && match[2]);

    const firstChunk = hasMultiple ? match[1].trim() : trimmed;
    const secondChunk = hasMultiple ? match[2].trim() : null;

    const playSegment = (audioUrl, onDone) => {
      if (currentGen !== speechGenRef.current) {
        URL.revokeObjectURL(audioUrl);
        return;
      }

      const audio = persistentAudioRef.current || new Audio();
      persistentAudioRef.current = audio;
      currentAudioRef.current = audio;
      audio.src = audioUrl;

      audio.onplay = () => {
        setIsAISpeaking(true);
        setIsThinking(false);
      };

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        if (currentAudioRef.current === audio) currentAudioRef.current = null;
        if (currentGen === speechGenRef.current) {
          onDone();
        }
      };

      const fallbackToWebAudio = () => {
        try {
          const actx = audioContextRef.current;
          if (actx && actx.state !== 'closed') {
            actx.resume().then(async () => {
              const res = await fetch(audioUrl);
              const ab = await res.arrayBuffer();
              const decoded = await actx.decodeAudioData(ab);
              if (currentGen !== speechGenRef.current) {
                URL.revokeObjectURL(audioUrl);
                return;
              }
              const src = actx.createBufferSource();
              src.buffer = decoded;
              src.connect(actx.destination);
              if (analyserRef.current) {
                try { src.connect(analyserRef.current); } catch (e) {}
              }
              currentBufferSourceRef.current = src;
              src.onended = () => {
                URL.revokeObjectURL(audioUrl);
                if (currentBufferSourceRef.current === src) currentBufferSourceRef.current = null;
                if (currentGen === speechGenRef.current) onDone();
              };
              src.start(0);
              setIsAISpeaking(true);
              setIsThinking(false);
            }).catch((err) => {
              console.warn('WebAudio playback error, falling back:', err);
              URL.revokeObjectURL(audioUrl);
              if (currentGen === speechGenRef.current) {
                speakFallback(trimmed, effectiveLang, onDone);
              }
            });
            return;
          }
        } catch (ctxErr) {}

        URL.revokeObjectURL(audioUrl);
        if (currentGen === speechGenRef.current) {
          speakFallback(trimmed, effectiveLang, onDone);
        }
      };

      audio.onerror = (e) => {
        console.warn('Audio playback error, attempting WebAudio fallback:', e);
        fallbackToWebAudio();
      };

      audio.play().catch((playErr) => {
        console.warn('Audio play call note, attempting WebAudio fallback:', playErr);
        fallbackToWebAudio();
      });
    };

    try {
      setVoiceNotice('');

      if (hasMultiple && secondChunk && firstChunk.length <= 140) {
        // Fast streaming: Synthesize and play first sentence immediately
        const chunk1Url = await fetchNeuralVoiceAudio(firstChunk, effectiveLang, 'conversation', null);
        if (!chunk1Url || currentGen !== speechGenRef.current) {
          if (currentGen === speechGenRef.current) {
            handleVoiceUnavailable(null, trimmed);
          }
          return;
        }

        // Prefetch second sentence in background while sentence 1 is playing
        const chunk2Promise = fetchNeuralVoiceAudio(secondChunk, effectiveLang, 'conversation', null);

        playSegment(chunk1Url, async () => {
          if (currentGen !== speechGenRef.current) return;
          try {
            const chunk2Url = await chunk2Promise;
            if (chunk2Url && currentGen === speechGenRef.current) {
              playSegment(chunk2Url, finishSpeakingTurn);
            } else {
              finishSpeakingTurn();
            }
          } catch {
            finishSpeakingTurn();
          }
        });
      } else {
        const audioUrl = await fetchNeuralVoiceAudio(trimmed, effectiveLang, 'conversation', null);
        if (!audioUrl || currentGen !== speechGenRef.current) {
          if (currentGen === speechGenRef.current) {
            handleVoiceUnavailable(null, trimmed);
          }
          return;
        }
        playSegment(audioUrl, finishSpeakingTurn);
      }
    } catch (err) {
      handleVoiceUnavailable(err, trimmed);
    }
  };

  // Single-Renderer Whole-Utterance Speech Plan Player (v3 Single-Voice Requirement)
  // Sends the complete mixed reply through one locked renderer once, preventing
  // per-word voice switching, separate speaker profiles, or inter-segment pauses.
  const speakSpeechPlan = async (plan, effectiveLang = partnerLanguageRef.current) => {
    const textToSpeak = (plan?.display_text || '').trim();
    if (!textToSpeak) return;
    return speakAI(textToSpeak, effectiveLang);
  };

  // Start Candidate Voice Recording with Real-Time Web Audio Analyzer and Silence Detection
  const startRecording = async () => {
    stopAudioPlayback();
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);

    hasSpokenInTurnRef.current = false;
    transcriptAccRef.current = '';
    setLiveTranscript('');
    audioChunksRef.current = [];
    setSpeechSeconds(0);
    setIsAISpeaking(false);
    setIsThinking(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = partnerLanguageRef.current === 'uz' ? 'uz-UZ' : 'en-US';
      } catch (e) {}
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        // Connect Web Audio API Analyser for real-time visualizer reactivity
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.45;
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);

            audioContextRef.current = audioCtx;
            analyserRef.current = analyser;

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateVolume = () => {
              if (!analyserRef.current) return;
              analyserRef.current.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
              }
              const avg = sum / bufferLength / 255;
              setMicAudioLevel(Math.min(avg * 2.8, 1));

              // Silence detection: when candidate speaks and then pauses for ~1.8s
              if (avg > 0.045) {
                hasSpokenInTurnRef.current = true;
                if (silenceTimeoutRef.current) {
                  clearTimeout(silenceTimeoutRef.current);
                  silenceTimeoutRef.current = null;
                }
              } else if (hasSpokenInTurnRef.current) {
                if (!silenceTimeoutRef.current) {
                  silenceTimeoutRef.current = setTimeout(() => {
                    if (isRecordingRef.current && viewModeRef.current === 'voice') {
                      stopRecordingAndSend();
                    }
                  }, 1800);
                }
              }

              micAnimFrameRef.current = requestAnimationFrame(updateVolume);
            };
            updateVolume();
          }
        } catch (audioErr) {
          console.warn('AudioContext init note:', audioErr);
        }

        let mimeType = 'audio/webm';
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        }

        const options = MediaRecorder.isTypeSupported(mimeType) ? { mimeType } : undefined;
        const mediaRecorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
        };

        mediaRecorder.start(1000);
      }
      setIsRecording(true);
      isRecordingRef.current = true;

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Microphone note:', err);
      setIsRecording(true);
      isRecordingRef.current = true;
    }
  };

  // Stop Recording & Send Candidate's Voice Turn
  const stopRecordingAndSend = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
    if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
      analyserRef.current = null;
    }
    setMicAudioLevel(0);

    if (mediaRecorderRef.current && isRecordingRef.current) {
      try { mediaRecorderRef.current.stop(); } catch (e) {}
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    setIsRecording(false);
    isRecordingRef.current = false;

    const spokenText = transcriptAccRef.current.trim() || liveTranscript.trim();
    const textToSend = spokenText || userInputText.trim();

    if (!textToSend) {
      // If candidate did not utter speech yet, re-arm listening in voice mode
      if (viewModeRef.current === 'voice') {
        setTimeout(() => {
          if (!isRecordingRef.current && !isAISpeaking && viewModeRef.current === 'voice') {
            startRecording();
          }
        }, 500);
      }
      return;
    }

    submitCandidateTurn(textToSend, false);
  };

  // Switch to Text Chatting Mode (stops speaking immediately, triggers typing animation)
  const handleSwitchToChatting = () => {
    stopAudioPlayback();
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);

    if (isRecording) {
      if (mediaRecorderRef.current) {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsRecording(false);
      setMicAudioLevel(0);
    }

    setViewMode('chat');
    // Simulate AI typing indicator on entering chat mode
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 850);
  };

  // Switch back to Hands-Free Voice Mode
  const handleSwitchToVoice = () => {
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
    setIsTyping(false);
    setViewMode('voice');

    // Replay latest question aloud to re-anchor speech, which then auto-opens mic
    const lastAiMsg = [...messages].reverse().find(m => m.sender === 'ai');
    if (lastAiMsg) {
      speakAI(lastAiMsg.text);
    } else {
      startRecording();
    }
  };

  const submitCandidateTurn = async (text, isTyped = false) => {
    if (!text || !text.trim()) return;
    stopAudioPlayback();
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);

    const cleanText = text.trim();
    setLiveTranscript('');

    const candidateMsg = {
      id: 'c_' + Date.now(),
      sender: 'candidate',
      text: cleanText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      duration: speechSeconds || Math.max(5, Math.round(cleanText.split(/\s+/).length * 0.45)),
      isTyped,
    };

    const newMsgs = [...messages, candidateMsg];
    setMessages(newMsgs);
    setUserInputText('');
    setSpeechSeconds(0);

    const isChatMode = viewModeRef.current === 'chat' || isTyped;

    if (isChatMode) {
      setIsTyping(true);
      setIsThinking(false);
    } else {
      setIsThinking(true);
      setIsTyping(false);
    }

    let nextReply = '';
    let isGuided = false;
    let receivedPlan = null;

    const detectedLang = detectMessageLanguage(cleanText, partnerLanguageRef.current);
    let targetLang = detectedLang || partnerLanguageRef.current;
    if (detectedLang && detectedLang !== partnerLanguageRef.current) {
      handleLanguageChange(detectedLang);
      targetLang = detectedLang;
    }

    // Call backend conversational chat endpoint
    try {
      const token = await getAuthIdToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/practice-partner/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: cleanText,
          history: newMsgs,
          topic: activeTopic,
          lang: targetLang,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const serverLang = data.effectiveLanguage || data.detectedLanguageChange;
        if (serverLang && serverLang !== partnerLanguageRef.current) {
          handleLanguageChange(serverLang);
          targetLang = serverLang;
        } else if (serverLang) {
          targetLang = serverLang;
        }
        if (data.reply) {
          nextReply = data.reply;
          isGuided = Boolean(data.isGuidedFallback);
        }
        if (data.speechPlan) {
          receivedPlan = data.speechPlan;
        }
      }
    } catch (err) {
      console.warn('Practice partner chat fetch failed:', err);
    }

    // Fallback follow-up (explicitly marked as guided practice)
    if (!nextReply) {
      isGuided = true;
      const candidateTurnsCount = newMsgs.filter(m => m.sender === 'candidate').length;
      if (candidateTurnsCount <= activeTopic.followUps.length) {
        nextReply = activeTopic.followUps[candidateTurnsCount - 1];
      } else {
        const dynamicFollowUpsEn = [
          "That is an interesting viewpoint. Could you give a concrete real-life example to illustrate how that plays out?",
          "I see your point. Looking at the counter-perspective, why might some people strongly disagree with that?",
          "Do you believe this tendency is unique to our current generation, or has it always been that way?",
          "What role do educational institutions or community leaders play in addressing that situation?"
        ];
        const dynamicFollowUpsUz = [
          "Juda qiziq fikr. Buni hayotiy biror aniq misol bilan yanada batafsilroq tushuntirib bera olasizmi?",
          "Fikringizni tushundim. Boshqa tomondan qaraganda, nima uchun ba'zi insonlar bunga qarshi chiqishi mumkin deb o'ylaysiz?",
          "Sizningcha, bu holat faqat bugungi zamonimizga xosmi yoki avval ham shunday bo'lganmi?",
          "Bu vaziyatni yaxshilashda ta'lim dargohlari va jamiyat yetakchilari qanday rol o'ynashi kerak?"
        ];
        const pool = partnerLanguageRef.current === 'uz' ? dynamicFollowUpsUz : dynamicFollowUpsEn;
        nextReply = pool[(candidateTurnsCount) % pool.length];
      }
    }

    const aiReplyMsg = {
      id: 'ai_' + Date.now(),
      sender: 'ai',
      text: nextReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isGuided,
      speechPlan: receivedPlan,
    };

    if (isChatMode) {
      // In chat mode: brief typing animation delay, then append response WITHOUT speaking TTS
      setTimeout(() => {
        setMessages(prev => [...prev, aiReplyMsg]);
        setIsTyping(false);
      }, 600);
    } else {
      setMessages(prev => [...prev, aiReplyMsg]);
      setIsThinking(false);
      if (receivedPlan && receivedPlan.segments?.length > 1) {
        speakSpeechPlan(receivedPlan, targetLang);
      } else {
        speakAI(nextReply, targetLang);
      }
    }
  };

  // End Session & Generate Comprehensive Diagnostic Feedback
  const finishSessionAndEvaluate = () => {
    stopAudioPlayback();
    if (isRecording) {
      stopRecordingAndSend();
    }

    setIsEvaluating(true);

    setTimeout(() => {
      const candidateMsgs = messages.filter(m => m.sender === 'candidate');
      const allCandidateText = candidateMsgs.map(m => m.text).join(' ').trim();
      const words = allCandidateText.split(/\s+/).filter(Boolean);
      const totalWords = words.length;
      const turnsCount = candidateMsgs.length;
      const allTyped = candidateMsgs.length > 0 && candidateMsgs.every(m => m.isTyped);

      const totalSpeechSecs = candidateMsgs.reduce((acc, m) => acc + (m.duration || 0), 0);
      const effectiveSecs = Math.max(totalSpeechSecs, sessionSeconds, 15);
      const avgWpm = totalSpeechSecs > 0
        ? Math.round((totalWords / (totalSpeechSecs / 60)))
        : (sessionSeconds > 0 ? Math.round(totalWords / (sessionSeconds / 60)) : 0);

      if (totalWords < 10) {
        const emptyReport = {
          assessmentStatus: 'cannot_assess',
          overallBand: null,
          provisionalBand: null,
          provisionalNote: 'Insufficient speech recorded to assess (fewer than 10 words). Please speak at length during the conversation.',
          scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
          stats: {
            turnsCount,
            totalWords,
            sessionMinutes: Math.max(1, Math.round(sessionSeconds / 60)),
            avgWpm: 0,
          },
          strengths: ['Joined the practice session.'],
          upgrades: [
            {
              criterion: 'Fluency & Coherence',
              issue: 'Sample too brief for assessment',
              recommendation: 'Aim to answer each question with at least 2-3 developed sentences.',
            }
          ],
          _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
        };
        setFinalReport(emptyReport);
        setIsEvaluating(false);
        return;
      }

      // Run honest evaluation engine
      const analysis = analyzeIELTSSpeech(allCandidateText, effectiveSecs, 'Part 3', activeTopic.title);
      const unified = createUnifiedAssessment({
        mode: 'dialogue_practice',
        rawResult: analysis,
        candidateTranscript: allCandidateText,
        questionText: activeTopic.opening,
        section: 'Dialogue Practice',
        isTyped: allTyped,
      });

      const report = {
        assessmentStatus: unified.assessmentStatus,
        overallBand: unified.overallBand,
        provisionalBand: unified.provisionalBand,
        provisionalNote: unified.provisionalNote,
        scores: {
          fc: unified.scores.fc,
          lr: unified.scores.lr,
          gra: unified.scores.gra,
          pr: unified.scores.pr,
        },
        stats: {
          turnsCount,
          totalWords,
          sessionMinutes: Math.max(1, Math.round(sessionSeconds / 60)),
          avgWpm,
        },
        strengths: unified.goodPoints?.length > 0 ? unified.goodPoints : [
          `Participated across ${turnsCount} conversational turns on "${activeTopic.title}".`,
          `Delivered ${totalWords} total words during the dialogue session.`
        ],
        upgrades: unified.mistakesAndUpgrades?.length > 0
          ? unified.mistakesAndUpgrades.map(m => ({
              criterion: m.category || 'Feedback',
              issue: m.issue,
              recommendation: m.fix,
            }))
          : [
            {
              criterion: 'Fluency & Coherence',
              issue: 'Maintain extended discourse flow',
              recommendation: 'Use signposting phrases like "To begin with...", "Furthermore...", "All things considered...".',
            }
          ],
        _SOURCE_NOTE: unified._SOURCE_NOTE,
      };

      setFinalReport(report);
      setIsEvaluating(false);

      if (turnsCount >= 2 && totalWords >= 20) {
        confetti({ particleCount: 90, spread: 65, origin: { y: 0.6 } });
      }

      if (onSessionComplete) {
        onSessionComplete(report);
      }
    }, 600);
  };

  const handleSaveUpgradeNote = (item, idx) => {
    if (onSaveNote) {
      onSaveNote({
        id: 'ai_partner_up_' + Date.now() + '_' + idx,
        topic: `AI Practice Partner: ${activeTopic.title}`,
        type: item.criterion,
        text: item.recommendation,
        meaning: item.issue,
        example: `From 30-min AI Dialogue practice session`,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedNotes(prev => ({ ...prev, [idx]: true }));
    }
  };

  const handleCloseModal = () => {
    stopAudioPlayback();
    if (isRecording) {
      if (mediaRecorderRef.current) try { mediaRecorderRef.current.stop(); } catch (e) {}
      if (recognitionRef.current) try { recognitionRef.current.stop(); } catch (e) {}
    }
    setIsRecording(false);
    setIsAISpeaking(false);
    setIsThinking(false);
    setIsSessionStarted(false);
    setSessionSeconds(0);
    setMessages([]);
    setFinalReport(null);
    onClose();
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div 
        className="glass-panel" 
        style={{
          width: '100%',
          maxWidth: '920px',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          padding: '1.25rem',
          borderRadius: '1.5rem',
          border: '1.5px solid var(--glass-border-strong)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.85), 0 0 35px var(--glow-color)',
          overflow: 'hidden'
        }}
      >
        {/* Modal Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '1rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '1rem',
              background: 'linear-gradient(135deg, #0284c7, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.45)'
            }}>
              <AiPartnerTrackingIcon size={26} color="#ffffff" glowColor="rgba(255, 255, 255, 0.9)" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  IELTS AI Practice Partner
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                  Live Dialogue (30 Mins)
                </span>
                <span className="glass-badge" style={{ 
                  color: 'var(--accent-cyan)', 
                  borderColor: 'rgba(56, 189, 248, 0.35)',
                  background: 'rgba(56, 189, 248, 0.1)',
                  fontSize: '0.7rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}>
                  <Sparkles size={11} />
                  <span>Cishya AI · Studio Voice</span>
                </span>
              </div>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {partnerLanguage === 'uz'
                  ? "Cishya AI bilan jonli, erkin va ijodiy muloqot · O'zbek va ingliz tillarida ravon so'zlashuvchi hamkor."
                  : 'Low-latency, emotionally expressive thought partner and IELTS speaking companion.'}
              </p>
            </div>
          </div>

          {/* Right Controls: Timer & Mute & Close */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(0,0,0,0.3)',
              padding: '0.4rem 0.8rem',
              borderRadius: '0.85rem',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: '0.85rem',
              fontWeight: 700,
              color: !isSessionStarted ? 'var(--text-muted)' : sessionSeconds > 25 * 60 ? 'var(--accent-rose)' : 'var(--accent-cyan)'
            }}>
              <Clock size={15} />
              <span>{isSessionStarted ? `${formatTimer(sessionSeconds)} / 30:00` : '30:00 Max'}</span>
            </div>

            <button
              onClick={() => {
                if (!audioMuted) stopAudioPlayback();
                setAudioMuted(!audioMuted);
              }}
              className="glass-button"
              style={{ padding: '0.5rem', borderRadius: '0.75rem' }}
              title={audioMuted ? "Unmute AI Examiner voice" : "Mute AI Examiner voice"}
            >
              {audioMuted ? <VolumeX size={17} color="var(--accent-rose)" /> : <Volume2 size={17} color="var(--accent-cyan)" />}
            </button>

            <button
              onClick={handleCloseModal}
              className="glass-button"
              style={{ padding: '0.5rem', borderRadius: '0.75rem' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Top Topic / Language Bar (shown when session started) */}
        {!finalReport && isSessionStarted && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '0.65rem 0',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            flexWrap: 'wrap'
          }}>
            {/* Active AI Partner Identity Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div
                className="glass-badge"
                style={{
                  color: 'var(--accent-cyan)',
                  borderColor: 'rgba(56, 189, 248, 0.4)',
                  background: 'rgba(56, 189, 248, 0.12)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Sparkles size={11} />
                <span>Cishya AI</span>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>
                {partnerLanguage === 'uz' ? 'Ijodiy Hamkor' : 'Witty Thought Partner'}
              </span>
            </div>

            {/* Quick Mode Toggle (Voice Mode vs Chatting Mode) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {viewMode === 'chat' ? (
                <button
                  onClick={handleSwitchToVoice}
                  className="glass-button"
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    color: 'var(--accent-cyan)',
                    borderColor: 'var(--accent-cyan)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Switch to Hands-Free Voice Mode"
                >
                  <Headphones size={13} />
                  <span>{partnerLanguage === 'uz' ? '🎙️ Ovozli Rejim' : '🎙️ Voice Mode'}</span>
                </button>
              ) : (
                <button
                  onClick={handleSwitchToChatting}
                  className="glass-button"
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    color: 'var(--accent-purple)',
                    borderColor: 'rgba(192, 132, 252, 0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Switch to Text Chatting Mode"
                >
                  <MessageSquare size={13} />
                  <span>{partnerLanguage === 'uz' ? '💬 Chatting (Yozish)' : '💬 Chatting'}</span>
                </button>
              )}

              {/* Stop Conversation Button in Header */}
              <button
                onClick={finishSessionAndEvaluate}
                className="glass-button"
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: '9999px',
                  borderColor: 'rgba(244, 63, 94, 0.5)',
                  background: 'rgba(244, 63, 94, 0.12)',
                  color: 'var(--accent-rose)',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Square size={13} fill="currentColor" />
                <span>{partnerLanguage === 'uz' ? 'Suhbatni To‘xtatish' : 'Stop Conversation'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Body */}
        {!finalReport ? (
          !isSessionStarted ? (
            /* PRE-CONVERSATION SCREEN (DIRECT CASUAL TALK) */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem 1rem',
              overflowY: 'auto',
              background: 'radial-gradient(circle at 50% 36%, rgba(56, 189, 248, 0.12) 0%, rgba(99, 102, 241, 0.05) 45%, rgba(15, 23, 42, 0) 75%)'
            }}>
              <div style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.4rem' }}>
                
                {/* Header intro */}
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.4rem' }}>
                    {partnerLanguage === 'uz' ? 'Cishya AI bilan Jonli Muloqot' : 'Casual Conversation with Cishya AI'}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)', margin: 0, lineHeight: 1.5, maxWidth: '520px' }}>
                    {partnerLanguage === 'uz'
                      ? "Erkin ijodiy fikr almashinuvi, IELTS mashqi va do'stona suhbat. Oʻzingizga qulay tilda bemalol gapiring!"
                      : 'Warm, attentive thought partner and IELTS speaking companion. Brainstorm ideas, explore IELTS topics, or chat about life!'}
                  </p>
                </div>


                {/* Central Idle Voice Orb */}
                <div style={{ margin: '0.3rem 0' }}>
                  <ChatGptVoiceOrb
                    state="idle"
                    audioLevel={0}
                    size={200}
                    onClick={() => handleStartConversation(activeTopic)}
                  />
                </div>

                {/* PRIMARY START CONVERSATION BUTTON */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                  <button
                    onClick={() => handleStartConversation(activeTopic)}
                    className="glass-button"
                    style={{
                      padding: '1.1rem 3.6rem',
                      borderRadius: '9999px',
                      background: partnerLanguage === 'uz' ? 'linear-gradient(135deg, #0d9488 0%, #059669 100%)' : 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      boxShadow: partnerLanguage === 'uz' ? '0 0 35px rgba(13, 148, 136, 0.55)' : '0 0 35px rgba(56, 189, 248, 0.55)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  >
                    <Play size={22} fill="#ffffff" />
                    <span>{partnerLanguage === 'uz' ? 'Suhbatni Boshlash' : 'Start Conversation'}</span>
                  </button>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {partnerLanguage === 'uz' ? 'Uzluksiz jonli ovozli muloqot · 30 daqiqalik taymer' : 'Continuous hands-free voice dialogue · 30-min timer begins on start'}
                  </span>
                </div>

              </div>
            </div>
          ) : viewMode === 'voice' ? (
            /* IMMERSIVE VOICE CONVERSATION SCREEN (NO TRANSCRIPTS SHOWN) */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.5rem 1rem 1rem',
              position: 'relative',
              overflowY: 'auto',
              background: 'radial-gradient(circle at 50% 40%, rgba(56, 189, 248, 0.12) 0%, rgba(99, 102, 241, 0.05) 45%, rgba(15, 23, 42, 0) 75%)'
            }}>
              {/* Dynamic Status Pill */}
              <div style={{ marginBottom: '0.5rem' }}>
                {isAISpeaking ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-cyan)',
                    borderColor: 'var(--accent-cyan)',
                    background: 'rgba(56, 189, 248, 0.18)',
                    padding: '0.5rem 1.35rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    boxShadow: '0 0 25px rgba(56, 189, 248, 0.35)'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-cyan)', animation: 'pulse 0.75s infinite' }} />
                    <span style={{ fontWeight: 800 }}>
                      Cishya AI is Speaking...
                    </span>
                  </div>
                ) : isRecording ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-rose)',
                    borderColor: 'var(--accent-rose)',
                    background: 'rgba(244, 63, 94, 0.18)',
                    padding: '0.5rem 1.35rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    boxShadow: '0 0 25px rgba(244, 63, 94, 0.45)'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-rose)', animation: 'pulse 0.6s infinite' }} />
                    <span style={{ fontWeight: 800 }}>
                      Listening to You... ({formatTimer(speechSeconds)})
                    </span>
                  </div>
                ) : isThinking ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-purple)',
                    borderColor: 'var(--accent-purple)',
                    background: 'rgba(192, 132, 252, 0.18)',
                    padding: '0.5rem 1.35rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    boxShadow: '0 0 20px rgba(192, 132, 252, 0.3)'
                  }}>
                    <Loader2 size={15} style={{ animation: 'spin 1.2s linear infinite' }} />
                    <span style={{ fontWeight: 800 }}>
                      Cishya AI is thinking...
                    </span>
                  </div>
                ) : (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-cyan)',
                    borderColor: 'rgba(56, 189, 248, 0.3)',
                    background: 'rgba(56, 189, 248, 0.1)',
                    padding: '0.5rem 1.35rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem'
                  }}>
                    <Sparkles size={14} color="var(--accent-cyan)" />
                    <span style={{ fontWeight: 700 }}>
                      Listening Automatically · Speak Freely
                    </span>
                  </div>
                )}
              </div>

              {voiceNotice && (
                <div className="glass-badge" style={{
                  color: 'var(--accent-amber)',
                  borderColor: 'rgba(245, 158, 11, 0.4)',
                  background: 'rgba(245, 158, 11, 0.12)',
                  padding: '0.45rem 1.25rem',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  maxWidth: '520px',
                  textAlign: 'center',
                  lineHeight: 1.4,
                  marginTop: '0.4rem'
                }}>
                  {voiceNotice}
                </div>
              )}

              {/* Central Voice Orb (ChatGPT Voice style, Reactive to audio levels) */}
              <div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ChatGptVoiceOrb
                  state={isSessionPaused ? 'idle' : isRecording ? 'listening' : isAISpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle'}
                  audioLevel={isRecording ? micAudioLevel : isAISpeaking ? aiAudioLevel : 0}
                  size={270}
                  onClick={isSessionPaused ? handleResumeSession : isAISpeaking ? stopAudioPlayback : isRecording ? stopRecordingAndSend : startRecording}
                />
                <span style={{
                  fontSize: '0.78rem',
                  color: isSessionPaused ? 'var(--accent-amber)' : isRecording ? 'var(--accent-rose)' : isAISpeaking ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  marginTop: '0.65rem',
                  letterSpacing: '0.04em',
                  fontWeight: 600
                }}>
                  {isSessionPaused
                    ? (partnerLanguage === 'uz' ? 'SUHBAT PAUZADA · BOSING VA DAVOM ETTIRING' : 'SESSION PAUSED · TAP TO RESUME')
                    : isAISpeaking
                      ? (partnerLanguage === 'uz' ? 'CISHYA AI GAPIRMOQDA · TO‘XTATISH UCHUN BOSING' : 'CISHYA AI IS SPEAKING · TAP ORB TO INTERRUPT')
                      : isRecording
                        ? (partnerLanguage === 'uz' ? 'SIZNI TINGLAMOQDA · YAKUNLASH UCHUN BOSING' : 'LISTENING TO YOU · TAP ORB TO FINISH TURN')
                        : isThinking
                          ? (partnerLanguage === 'uz' ? 'CISHYA AI O‘YLANMOQDA...' : 'CISHYA AI IS THINKING...')
                          : (partnerLanguage === 'uz' ? 'BEMALOL GAPIRING · CISHYA AI AVTOMATIK TINGLAYDI' : 'SPEAK NATURALLY · CISHYA AI HEARS YOU AUTOMATICALLY')}
                </span>
              </div>

              {/* Bottom In-Conversation Control Bar */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
                width: '100%',
                maxWidth: '640px',
                paddingTop: '0.5rem'
              }}>
                {/* 1. CHATTING BUTTON */}
                <button
                  onClick={handleSwitchToChatting}
                  className="glass-button"
                  style={{
                    padding: '0.9rem 1.6rem',
                    borderRadius: '9999px',
                    borderColor: 'rgba(192, 132, 252, 0.5)',
                    background: 'rgba(192, 132, 252, 0.15)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    boxShadow: '0 0 24px rgba(192, 132, 252, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  title="Stop speaking and switch to typing chat"
                >
                  <MessageSquare size={18} color="var(--accent-purple)" />
                  <span>{partnerLanguage === 'uz' ? '💬 Chatting (Yozish)' : '💬 Chatting'}</span>
                </button>

                {/* 2. MANUAL MIC TOGGLE (Optional helper) */}
                {isRecording ? (
                  <button
                    onClick={stopRecordingAndSend}
                    className="glass-button"
                    style={{
                      padding: '0.9rem 1.8rem',
                      borderRadius: '9999px',
                      background: 'rgba(239, 68, 68, 0.35)',
                      borderColor: 'rgba(239, 68, 68, 0.8)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.92rem',
                      boxShadow: '0 0 28px rgba(239, 68, 68, 0.55)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      cursor: 'pointer'
                    }}
                  >
                    <Square size={17} />
                    <span>{partnerLanguage === 'uz' ? 'Javobni Tugatish' : 'Finish Answer'}</span>
                  </button>
                ) : (
                  <button
                    onClick={startRecording}
                    className="glass-button"
                    style={{
                      padding: '0.9rem 1.8rem',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.92rem',
                      boxShadow: '0 0 28px rgba(244, 63, 94, 0.45)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Mic size={18} />
                    <span>{partnerLanguage === 'uz' ? 'Ovozli Javob' : 'Speak Turn'}</span>
                  </button>
                )}

                {/* 3. PAUSE / RESUME BUTTON */}
                <button
                  onClick={isSessionPaused ? handleResumeSession : handlePauseSession}
                  className="glass-button"
                  style={{
                    padding: '0.9rem 1.4rem',
                    borderRadius: '9999px',
                    borderColor: isSessionPaused ? 'rgba(56, 189, 248, 0.5)' : 'rgba(251, 191, 36, 0.5)',
                    background: isSessionPaused ? 'rgba(56, 189, 248, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  title={isSessionPaused ? "Resume conversation" : "Pause conversation"}
                >
                  {isSessionPaused ? <Play size={16} fill="currentColor" color="var(--accent-cyan)" /> : <Pause size={16} fill="currentColor" color="var(--accent-amber)" />}
                  <span>{isSessionPaused ? (partnerLanguage === 'uz' ? 'Davom ettirish' : 'Resume') : (partnerLanguage === 'uz' ? 'Pauza' : 'Pause')}</span>
                </button>

                {/* 4. STOP CONVERSATION BUTTON */}
                <button
                  onClick={finishSessionAndEvaluate}
                  className="glass-button"
                  style={{
                    padding: '0.9rem 1.6rem',
                    borderRadius: '9999px',
                    borderColor: 'rgba(244, 63, 94, 0.5)',
                    background: 'rgba(244, 63, 94, 0.15)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    boxShadow: '0 0 24px rgba(244, 63, 94, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  title="End conversation and generate IELTS evaluation"
                >
                  <Square size={16} fill="currentColor" color="var(--accent-rose)" />
                  <span>{partnerLanguage === 'uz' ? 'Suhbatni To‘xtatish' : 'Stop Conversation'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE CHATTING MODE SCREEN */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              
              {/* Top Subheader in Chatting Mode */}
              <div style={{
                background: 'rgba(15, 23, 42, 0.65)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '0.6rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem'
              }}>
                <button
                  onClick={handleSwitchToVoice}
                  className="glass-button"
                  style={{
                    padding: '0.45rem 1rem',
                    borderRadius: '9999px',
                    fontSize: '0.78rem',
                    color: 'var(--accent-cyan)',
                    borderColor: 'var(--accent-cyan)',
                    background: 'rgba(56, 189, 248, 0.12)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontWeight: 700
                  }}
                >
                  <Headphones size={14} />
                  <span>{partnerLanguage === 'uz' ? '🎙️ Ovozli Rejimga Qaytish' : '🎙️ Return to Voice Mode'}</span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <button
                    onClick={isSessionPaused ? handleResumeSession : handlePauseSession}
                    className="glass-button"
                    style={{
                      padding: '0.45rem 0.95rem',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      color: isSessionPaused ? 'var(--accent-cyan)' : 'var(--accent-amber)',
                      borderColor: isSessionPaused ? 'rgba(56, 189, 248, 0.5)' : 'rgba(251, 191, 36, 0.5)',
                      background: isSessionPaused ? 'rgba(56, 189, 248, 0.12)' : 'rgba(251, 191, 36, 0.12)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontWeight: 700
                    }}
                    title={isSessionPaused ? "Resume conversation" : "Pause conversation"}
                  >
                    {isSessionPaused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
                    <span>{isSessionPaused ? (partnerLanguage === 'uz' ? 'Davom ettirish' : 'Resume') : (partnerLanguage === 'uz' ? 'Pauza' : 'Pause')}</span>
                  </button>

                  <button
                    onClick={finishSessionAndEvaluate}
                    className="glass-button"
                    style={{
                      padding: '0.45rem 1rem',
                      borderRadius: '9999px',
                      borderColor: 'rgba(244, 63, 94, 0.5)',
                      background: 'rgba(244, 63, 94, 0.15)',
                      color: 'var(--accent-rose)',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <Square size={13} fill="currentColor" />
                    <span>{partnerLanguage === 'uz' ? 'Suhbatni To‘xtatish' : 'Stop Conversation'}</span>
                  </button>
                </div>
              </div>

              {/* Chat Messages Scroll Container */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1.25rem 0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                {messages.map((m) => {
                  const isAI = m.sender === 'ai';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: isAI ? 'flex-start' : 'flex-end',
                        gap: '0.65rem',
                        alignItems: 'flex-start'
                      }}
                    >
                      {isAI && (
                        <div style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px',
                          boxShadow: '0 0 15px rgba(56, 189, 248, 0.35)'
                        }}>
                          <AiPartnerTrackingIcon size={19} color="#ffffff" glowColor="rgba(255,255,255,0.8)" />
                        </div>
                      )}

                      <div style={{
                        maxWidth: '75%',
                        background: isAI ? 'rgba(30, 41, 59, 0.75)' : 'linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(99, 102, 241, 0.3))',
                        border: isAI ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(56, 189, 248, 0.5)',
                        borderRadius: isAI ? '1.15rem 1.15rem 1.15rem 0.25rem' : '1.15rem 1.15rem 0.25rem 1.15rem',
                        padding: '0.85rem 1.15rem',
                        boxShadow: '0 4px 18px rgba(0,0,0,0.25)'
                      }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.35rem',
                          fontSize: '0.7rem',
                          color: isAI ? 'var(--accent-cyan)' : 'var(--accent-purple)',
                          fontWeight: 700
                        }}>
                          <span>{isAI ? 'Cishya AI (Partner)' : (user?.nickname || 'You')}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{m.timestamp}</span>
                        </div>

                        <div style={{ fontSize: '0.92rem', lineHeight: 1.55, color: '#f1f5f9' }}>
                          {m.speechPlan?.segments && m.speechPlan.segments.length > 1 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                              {m.speechPlan.segments.map((seg, sIdx) => {
                                if (seg.kind === 'practice_question') {
                                  return (
                                    <div
                                      key={sIdx}
                                      style={{
                                        padding: '0.65rem 0.85rem',
                                        background: 'rgba(56, 189, 248, 0.12)',
                                        borderLeft: '3px solid var(--accent-cyan)',
                                        borderRadius: '0.5rem',
                                        color: '#38bdf8',
                                        fontWeight: 600
                                      }}
                                    >
                                      <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(56, 189, 248, 0.8)', marginBottom: '0.2rem' }}>
                                        🎯 IELTS Practice Prompt ({seg.lang.toUpperCase()})
                                      </div>
                                      <div>{seg.text}</div>
                                    </div>
                                  );
                                }
                                return (
                                  <div key={sIdx}>{seg.text}</div>
                                );
                              })}
                            </div>
                          ) : (
                            m.text
                          )}
                        </div>

                        {isAI && (
                          <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => {
                                if (m.speechPlan && m.speechPlan.segments?.length > 1) {
                                  speakSpeechPlan(m.speechPlan, partnerLanguage);
                                } else {
                                  speakAI(m.text, partnerLanguage);
                                }
                              }}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--accent-cyan)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.72rem'
                              }}
                            >
                              <Volume2 size={13} />
                              <span>{partnerLanguage === 'uz' ? 'Tinglash' : 'Hear Audio'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {!isAI && (
                        <div style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #c084fc, #f43f5e)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '0.82rem'
                        }}>
                          {user?.nickname?.[0] || 'C'}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* AI Typing Indicator Bubble */}
                {isTyping && (
                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start', animation: 'fadeIn 0.2s ease-out' }}>
                    <div style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}>
                      <AiPartnerTrackingIcon size={19} color="#ffffff" glowColor="rgba(255,255,255,0.8)" />
                    </div>
                    <div style={{
                      background: 'rgba(30, 41, 59, 0.75)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '1.15rem 1.15rem 1.15rem 0.25rem',
                      padding: '0.85rem 1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem'
                    }}>
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.4rem', fontWeight: 600 }}>
                        {partnerLanguage === 'uz' ? 'AI yozmoqda...' : 'AI is typing...'}
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Chat Mode Bottom Input Bar */}
              <div style={{
                borderTop: '1px solid rgba(255,255,255,0.08)',
                padding: '0.85rem 0.5rem 0',
                marginTop: 'auto'
              }}>
                <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder={partnerLanguage === 'uz' ? 'Javobingizni bu yerga yozing (Enter bosing)...' : 'Type your IELTS response here (Press Enter)...'}
                    className="glass-input"
                    value={userInputText}
                    onChange={(e) => setUserInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && userInputText.trim() && !isTyping) {
                        submitCandidateTurn(userInputText.trim(), true);
                      }
                    }}
                    disabled={isTyping}
                    style={{ flex: 1, height: '46px', fontSize: '0.9rem', padding: '0 1.15rem' }}
                  />

                  <button
                    onClick={() => {
                      if (userInputText.trim() && !isTyping) {
                        submitCandidateTurn(userInputText.trim(), true);
                      }
                    }}
                    disabled={!userInputText.trim() || isTyping}
                    className="glass-button"
                    style={{
                      padding: '0.75rem 1.35rem',
                      borderRadius: '0.85rem',
                      background: userInputText.trim() && !isTyping ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                      color: userInputText.trim() && !isTyping ? '#000' : 'var(--text-muted)',
                      cursor: userInputText.trim() && !isTyping ? 'pointer' : 'not-allowed',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontWeight: 700
                    }}
                  >
                    <Send size={17} />
                    <span>{partnerLanguage === 'uz' ? 'Yuborish' : 'Send'}</span>
                  </button>
                </div>
              </div>

            </div>
          )
        ) : (
          /* Final Diagnostic Report View */
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0.25rem', animation: 'fadeIn 0.3s ease-out' }}>
            
            {/* Banner */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(192, 132, 252, 0.2))',
              borderRadius: '1.25rem',
              border: '1.5px solid var(--accent-cyan)',
              padding: '1.5rem',
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                  {partnerLanguage === 'uz' ? 'Suhbat Diagnostikasi' : 'Dialogue Practice Summary'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.4rem' }}>
                  <CheckCircle2 size={26} color="var(--accent-emerald)" />
                  <span style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
                    {partnerLanguage === 'uz' ? 'Mashg‘ulot Yakunlandi' : 'Practice Completed'}
                  </span>
                </div>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                  {partnerLanguage === 'uz'
                    ? `${finalReport.stats.turnsCount} ta bosqich, jami ${finalReport.stats.totalWords} ta so‘z (${finalReport.stats.sessionMinutes} daqiqa suhbat, ~${finalReport.stats.avgWpm} WPM)`
                    : `Completed ${finalReport.stats.turnsCount} turns across ${finalReport.stats.sessionMinutes} mins dialogue (~${finalReport.stats.avgWpm} WPM)`}
                </p>
              </div>

              <button
                onClick={() => {
                  setFinalReport(null);
                  setMessages([]);
                  setSessionSeconds(0);
                  setIsSessionStarted(false);
                }}
                className="glass-button glass-button-primary"
                style={{ padding: '0.75rem 1.25rem', fontSize: '0.85rem' }}
              >
                <RotateCcw size={16} />
                <span>{partnerLanguage === 'uz' ? 'Yangi Suhbat Boshlash' : 'Start New Practice'}</span>
              </button>
            </div>

            {/* Dialogue Activity & Fluency Metrics Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.85rem',
              marginBottom: '1.5rem'
            }}>
              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {partnerLanguage === 'uz' ? 'Suhbat Bosqichlari' : 'Dialogue Turns'}
                </span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-cyan)', margin: '0.2rem 0' }}>
                  {finalReport.stats.turnsCount}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {partnerLanguage === 'uz' ? 'Savol-javoblar soni' : 'Exchanges completed'}
                </span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {partnerLanguage === 'uz' ? 'Jami So‘zlar' : 'Words Spoken'}
                </span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-purple)', margin: '0.2rem 0' }}>
                  {finalReport.stats.totalWords}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {partnerLanguage === 'uz' ? 'Aytilgan so‘zlar soni' : 'Total candidate output'}
                </span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {partnerLanguage === 'uz' ? 'Mashg‘ulot Vaqti' : 'Practice Duration'}
                </span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-emerald)', margin: '0.2rem 0' }}>
                  {finalReport.stats.sessionMinutes}m
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {partnerLanguage === 'uz' ? 'Faol suhbat vaqti' : 'Active conversation time'}
                </span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {partnerLanguage === 'uz' ? 'Nutq Tezligi' : 'Speaking Pace'}
                </span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-amber)', margin: '0.2rem 0' }}>
                  ~{finalReport.stats.avgWpm}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  WPM (Words / min)
                </span>
              </div>
            </div>

            {/* Strengths */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.25rem', borderRadius: '1rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                <CheckCircle2 size={16} />
                <span>{partnerLanguage === 'uz' ? 'Suhbatdagi Kuchli Jihatlar' : 'Demonstrated Strengths in Dialogue'}</span>
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-sub)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                {finalReport.strengths.map((str, i) => (
                  <li key={i}>{str}</li>
                ))}
              </ul>
            </div>

            {/* Actionable Native Upgrades */}
            <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '1rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.85rem' }}>
                <Sparkles size={16} />
                <span>{partnerLanguage === 'uz' ? 'Tavsiya Etilgan Fraza va Yaxshilanishlar' : 'Actionable Native Upgrades'}</span>
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {finalReport.upgrades.map((up, i) => {
                  const isSaved = savedNotes[i];
                  return (
                    <div
                      key={i}
                      style={{
                        background: 'rgba(0,0,0,0.3)',
                        borderRadius: '0.85rem',
                        padding: '1rem',
                        border: '1px solid rgba(255,255,255,0.06)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span className="glass-badge" style={{ color: 'var(--accent-purple)', fontSize: '0.7rem' }}>
                          {up.criterion}
                        </span>
                        <button
                          onClick={() => handleSaveUpgradeNote(up, i)}
                          className="glass-button"
                          style={{ padding: '0.3rem 0.65rem', fontSize: '0.72rem' }}
                        >
                          {isSaved ? <Check size={13} color="var(--accent-emerald)" /> : <Bookmark size={13} />}
                          <span>
                            {isSaved
                              ? (partnerLanguage === 'uz' ? 'Saqlandi' : 'Saved to Notes')
                              : (partnerLanguage === 'uz' ? 'Saqlash' : 'Save to Notes')}
                          </span>
                        </button>
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
                        {up.issue}
                      </div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--accent-cyan)', lineHeight: 1.45 }}>
                        💡 {up.recommendation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
