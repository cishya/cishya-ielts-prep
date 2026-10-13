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
  id: 'ai_casual_talk_en',
  title: 'Casual Conversation',
  opening: "Hey there! Great to chat with you today. How's everything going with you, and what have you been up to lately?",
  followUps: [
    "That sounds interesting! How do you usually like to spend your free time or relax?",
    "I hear you! Have you watched any good movies or picked up any fun hobbies recently?",
    "By the way, do you prefer staying in and relaxing, or heading out to explore new places?",
    "That's really neat! What's something exciting you're looking forward to this week?"
  ]
};

const CASUAL_TOPIC_UZ = {
  id: 'ai_casual_talk_uz',
  title: 'Erkin Suhbat',
  opening: "Assalomu alaykum! Bugun siz bilan suhbatlashayotganimdan juda xursandman. Ishlar, kayfiyatlar qalay? Bugungi kuningiz qanday o‘tyapti?",
  followUps: [
    "Juda ajoyib! Bo‘sh vaqtingizda yoki dam olish kunlarida asosan nimalar bilan shug‘ullanishni yoqtirasiz?",
    "Tushunarli! Yaqin orada biror qiziqarli film ko‘rdingizmi yoki yangi mashg‘ulot boshladingizmi?",
    "Aytgancha, uyda tinchgina hordiq chiqarish ma'qulmi yoki yangi joylarga borib aylanishmi?",
    "Haqiqatan ham qiziq! Shu kunlarda sizni ko‘proq nima quvontiryapti yoki qanday rejalaringiz bor?"
  ]
};

export default function AIPracticePartnerModal({ isOpen, onClose, onSaveNote, user, onSessionComplete }) {
  const [partnerLanguage, setPartnerLanguage] = useState('en'); // 'en' | 'uz'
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
  const aiAnimFrameRef = useRef(null);

  // Auto turn-taking and async event sync refs
  const viewModeRef = useRef(viewMode);
  const isSessionStartedRef = useRef(isSessionStarted);
  const isRecordingRef = useRef(isRecording);
  const partnerLanguageRef = useRef(partnerLanguage);
  const silenceTimeoutRef = useRef(null);
  const hasSpokenInTurnRef = useRef(false);
  const autoListenTimerRef = useRef(null);

  useEffect(() => { viewModeRef.current = viewMode; }, [viewMode]);
  useEffect(() => { isSessionStartedRef.current = isSessionStarted; }, [isSessionStarted]);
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

  // Overall Session Timer (up to 30 mins) - only active after candidate starts conversation
  useEffect(() => {
    if (isOpen && !finalReport && isSessionStarted) {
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
  }, [isOpen, finalReport, isSessionStarted, maxMinutes]);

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
            }, 1850);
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
      setIsAISpeaking(false);
      setIsThinking(false);
      setIsTyping(false);
      setSessionSeconds(0);
      setMessages([]);
      setFinalReport(null);
    }
  }, [isOpen]);


  // Explicitly start conversation upon user pressing Start button or tapping orb
  const handleStartConversation = (topic = activeTopic) => {
    stopAudioPlayback();
    setIsSessionStarted(true);
    setSessionSeconds(0);
    const openingMsg = {
      id: 'msg_0',
      sender: 'ai',
      text: topic.opening,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([openingMsg]);
    speakAI(topic.opening);
  };

  // Browser SpeechSynthesis fallback in case backend neural synthesis is offline
  const fallbackSpeechSynthesis = (text) => {
    if (audioMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsAISpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      if (partnerLanguageRef.current === 'uz') {
        const uzVoice = voices.find(v => v.lang.includes('uz') || v.lang.includes('tr'));
        if (uzVoice) utterance.voice = uzVoice;
      } else {
        const englishVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
        if (englishVoice) utterance.voice = englishVoice;
      }

      utterance.onstart = () => {
        setIsAISpeaking(true);
        setIsThinking(false);
      };
      utterance.onend = () => {
        setIsAISpeaking(false);
        setAiAudioLevel(0);

        // Auto turn-taking in Voice mode: automatically open mic when AI finishes speaking
        if (viewModeRef.current === 'voice' && isSessionStartedRef.current && !isRecordingRef.current) {
          if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
          autoListenTimerRef.current = setTimeout(() => {
            startRecording();
          }, 380);
        }
      };
      utterance.onerror = () => {
        setIsAISpeaking(false);
        setAiAudioLevel(0);
      };
      utterance.onboundary = () => {
        setAiAudioLevel(prev => Math.min(prev + 0.35, 0.95));
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsAISpeaking(false);
    }
  };

  // High-Definition Studio Voice Streaming (uz: Madina Neural 24kHz / en: Sonia Neural British IELTS 24kHz)
  const speakAI = async (text) => {
    stopAudioPlayback();
    if (audioMuted || !text) {
      setIsAISpeaking(false);
      return;
    }

    try {
      // Allow dynamic flow engine to determine optimal rhythm, breathing, and tempo contour (gemini-3.8-flash-lite-tts + Sulafat)
      const audioUrl = await fetchNeuralVoiceAudio(text, partnerLanguageRef.current, 'partner', null);
      if (!audioUrl) {
        fallbackSpeechSynthesis(text);
        return;
      }

      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      // Connect Web Audio API Analyser for real-time visualizer reactivity
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          const audioCtx = new AudioContextClass();
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.6;
          const source = audioCtx.createMediaElementSource(audio);
          source.connect(analyser);
          analyser.connect(audioCtx.destination);

          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          const updateAiLevel = () => {
            if (!currentAudioRef.current || currentAudioRef.current.paused) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
            const avg = sum / bufferLength / 255;
            setAiAudioLevel(Math.min(avg * 2.6 + 0.15, 0.98));
            aiAnimFrameRef.current = requestAnimationFrame(updateAiLevel);
          };

          audio.onplay = () => {
            if (audioCtx.state === 'suspended') audioCtx.resume();
            setIsAISpeaking(true);
            setIsThinking(false);
            updateAiLevel();
          };
        } else {
          audio.onplay = () => {
            setIsAISpeaking(true);
            setIsThinking(false);
          };
        }
      } catch (audioCtxErr) {
        audio.onplay = () => {
          setIsAISpeaking(true);
          setIsThinking(false);
        };
      }

      audio.onended = () => {
        setIsAISpeaking(false);
        setAiAudioLevel(0);
        if (aiAnimFrameRef.current) cancelAnimationFrame(aiAnimFrameRef.current);
        URL.revokeObjectURL(audioUrl);
        if (currentAudioRef.current === audio) currentAudioRef.current = null;

        // Auto turn-taking in Voice mode: automatically open mic when AI finishes speaking
        if (viewModeRef.current === 'voice' && isSessionStartedRef.current && !isRecordingRef.current) {
          if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
          autoListenTimerRef.current = setTimeout(() => {
            startRecording();
          }, 380);
        }
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        if (currentAudioRef.current === audio) currentAudioRef.current = null;
        fallbackSpeechSynthesis(text);
      };

      await audio.play();
    } catch (err) {
      fallbackSpeechSynthesis(text);
    }
  };

  const handleLanguageChange = (newLang) => {
    if (newLang === partnerLanguage) return;
    stopAudioPlayback();
    setPartnerLanguage(newLang);
    partnerLanguageRef.current = newLang;
    const nextTopic = newLang === 'uz' ? CASUAL_TOPIC_UZ : CASUAL_TOPIC_EN;
    setActiveTopic(nextTopic);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = newLang === 'uz' ? 'uz-UZ' : 'en-US';
      } catch (e) {}
    }
    if (isSessionStarted) {
      handleStartConversation(nextTopic);
    }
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

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Microphone note:', err);
      setIsRecording(true);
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

    const spokenText = transcriptAccRef.current.trim() || liveTranscript.trim();
    const textToSend = spokenText || userInputText.trim();

    if (!textToSend) {
      // If candidate did not utter speech yet, re-arm listening in voice mode
      if (viewModeRef.current === 'voice' && isSessionStartedRef.current) {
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
          lang: partnerLanguageRef.current,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.reply) {
          nextReply = data.reply;
          isGuided = Boolean(data.isGuidedFallback);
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
      speakAI(nextReply);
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
                  color: partnerLanguage === 'uz' ? '#34d399' : 'var(--accent-cyan)', 
                  borderColor: partnerLanguage === 'uz' ? 'rgba(52, 211, 153, 0.35)' : 'rgba(56, 189, 248, 0.35)',
                  background: partnerLanguage === 'uz' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(56, 189, 248, 0.1)',
                  fontSize: '0.7rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}>
                  <Sparkles size={11} />
                  <span>
                    {partnerLanguage === 'uz' 
                      ? 'Madina Studio (24kHz HD)' 
                      : 'Sulafat • Gemini AI Studio HD'}
                  </span>
                </span>
              </div>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {partnerLanguage === 'uz'
                  ? 'IELTS bo‘yicha AI suhbatdosh bilan real vaqtda jonli muloqot va nutq mashg‘uloti.'
                  : 'Practice open IELTS dialogue with your AI partner in real time with studio neural voice.'}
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
            {/* Active Language Badge & Casual Mode */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="glass-badge" style={{
                color: partnerLanguage === 'uz' ? '#34d399' : 'var(--accent-cyan)',
                borderColor: partnerLanguage === 'uz' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(56, 189, 248, 0.4)',
                background: partnerLanguage === 'uz' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                fontSize: '0.75rem',
                fontWeight: 700
              }}>
                {partnerLanguage === 'uz' ? '🇺🇿 O‘zbekcha (Madina)' : '🇬🇧 English (Sulafat)'}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>
                {partnerLanguage === 'uz' ? 'Erkin Suhbat' : 'Casual Conversation'}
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
                    {partnerLanguage === 'uz' ? 'AI Do‘st bilan Erkin Muloqot' : 'Casual Conversation with AI Partner'}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)', margin: 0, lineHeight: 1.5, maxWidth: '520px' }}>
                    {partnerLanguage === 'uz'
                      ? 'Mavzu tanlash shart emas. Shunchaki tilni tanlang va "Suhbatni Boshlash" tugmasini bosing — AI do‘stingiz erkin suhbat boshlaydi!'
                      : 'No formal topics needed. Just choose your language and press Start Conversation to chat casually about everyday life, hobbies, and ideas!'}
                  </p>
                </div>

                {/* 1. LANGUAGE SELECTOR (English vs Uzbek) */}
                <div style={{ width: '100%', maxWidth: '500px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.45rem', textAlign: 'center' }}>
                    {partnerLanguage === 'uz' ? 'Muloqot Tilini Tanlang' : 'Select Language'}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                    {/* English Option */}
                    <button
                      onClick={() => handleLanguageChange('en')}
                      style={{
                        padding: '1rem',
                        borderRadius: '1.15rem',
                        border: partnerLanguage === 'en' ? '2px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: partnerLanguage === 'en' ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.28), rgba(99, 102, 241, 0.28))' : 'rgba(15, 23, 42, 0.6)',
                        boxShadow: partnerLanguage === 'en' ? '0 0 25px rgba(56, 189, 248, 0.35)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.3rem',
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    >
                      <div style={{ fontSize: '1.4rem' }}>🇬🇧</div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff' }}>English</div>
                      <div style={{ fontSize: '0.72rem', color: partnerLanguage === 'en' ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                        Sulafat • Gemini AI Studio HD
                      </div>
                    </button>

                    {/* Uzbek Option */}
                    <button
                      onClick={() => handleLanguageChange('uz')}
                      style={{
                        padding: '1rem',
                        borderRadius: '1.15rem',
                        border: partnerLanguage === 'uz' ? '2px solid #34d399' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: partnerLanguage === 'uz' ? 'linear-gradient(135deg, rgba(13, 148, 136, 0.32), rgba(5, 150, 105, 0.28))' : 'rgba(15, 23, 42, 0.6)',
                        boxShadow: partnerLanguage === 'uz' ? '0 0 25px rgba(52, 211, 153, 0.35)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.3rem',
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    >
                      <div style={{ fontSize: '1.4rem' }}>🇺🇿</div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff' }}>O‘zbekcha</div>
                      <div style={{ fontSize: '0.72rem', color: partnerLanguage === 'uz' ? '#34d399' : 'var(--text-muted)' }}>
                        Madina Studio 24kHz
                      </div>
                    </button>
                  </div>
                </div>

                {/* Central Idle Voice Orb */}
                <div style={{ margin: '0.2rem 0' }}>
                  <ChatGptVoiceOrb
                    state="idle"
                    audioLevel={0}
                    size={190}
                    onClick={() => handleStartConversation(activeTopic)}
                  />
                </div>

                {/* PRIMARY START CONVERSATION BUTTON */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                  <button
                    onClick={() => handleStartConversation(activeTopic)}
                    className="glass-button"
                    style={{
                      padding: '1.1rem 3.4rem',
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
                    {partnerLanguage === 'uz'
                      ? 'Erkin ovozli suhbat · Boshlaganingizda 30 daqiqalik sessiya ishga tushadi'
                      : 'Casual hands-free voice dialogue · 30-min timer begins when you start'}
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
                    color: partnerLanguage === 'uz' ? '#34d399' : 'var(--accent-cyan)',
                    borderColor: partnerLanguage === 'uz' ? '#34d399' : 'var(--accent-cyan)',
                    background: partnerLanguage === 'uz' ? 'rgba(52, 211, 153, 0.18)' : 'rgba(56, 189, 248, 0.18)',
                    padding: '0.5rem 1.35rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    boxShadow: partnerLanguage === 'uz' ? '0 0 25px rgba(52, 211, 153, 0.35)' : '0 0 25px rgba(56, 189, 248, 0.35)'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: partnerLanguage === 'uz' ? '#34d399' : 'var(--accent-cyan)', animation: 'pulse 0.75s infinite' }} />
                    <span style={{ fontWeight: 800 }}>
                      {partnerLanguage === 'uz' ? 'AI Imtihonchi Gapirmoqda...' : 'Examiner Speaking...'}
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
                      {partnerLanguage === 'uz' ? `Nutqingiz eshitilmoqda... (${formatTimer(speechSeconds)})` : `Listening to You... (${formatTimer(speechSeconds)})`}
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
                      {partnerLanguage === 'uz' ? 'IELTS Savolini Tayyorlamoqda...' : 'Formulating IELTS Question...'}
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
                      {partnerLanguage === 'uz' ? 'Avtomatik Eshitishga Tayyor · Erkin Gapiring' : 'Listening Automatically · Speak Freely'}
                    </span>
                  </div>
                )}
              </div>

              {/* Central Voice Orb (ChatGPT Voice style, Reactive to audio levels) */}
              <div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ChatGptVoiceOrb
                  state={isRecording ? 'listening' : isAISpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle'}
                  audioLevel={isRecording ? micAudioLevel : isAISpeaking ? aiAudioLevel : 0}
                  size={270}
                  onClick={isAISpeaking ? stopAudioPlayback : isRecording ? stopRecordingAndSend : startRecording}
                />
                <span style={{
                  fontSize: '0.78rem',
                  color: isRecording ? 'var(--accent-rose)' : isAISpeaking ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  marginTop: '0.65rem',
                  letterSpacing: '0.04em',
                  fontWeight: 600
                }}>
                  {isAISpeaking
                    ? (partnerLanguage === 'uz' ? 'AI GAPIRMOQDA · TO‘XTATISH UCHUN SHARNI BOSING' : 'AI IS SPEAKING · TAP ORB TO INTERRUPT')
                    : isRecording
                      ? (partnerLanguage === 'uz' ? 'NUTQINGIZ ESHITILMOQDA · TUGATISH UCHUN SHARNI BOSING' : 'LISTENING TO YOU · TAP ORB TO FINISH TURN')
                      : isThinking
                        ? (partnerLanguage === 'uz' ? 'JAVOB TAYYORLANMOQDA...' : 'FORMULATING RESPONSE...')
                        : (partnerLanguage === 'uz' ? 'ERKIN GAPIRING · AI AVTOMATIK ESHITADI' : 'SPEAK NATURALLY · AI HEARS YOU AUTOMATICALLY')}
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

                {/* 3. STOP CONVERSATION BUTTON */}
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

                <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                  {partnerLanguage === 'uz' ? 'Yozma muloqot rejimi' : 'Interactive text chatting mode'}
                </div>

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
                          <span>{isAI ? (partnerLanguage === 'uz' ? 'IELTS AI Suhbatdosh' : 'IELTS AI Examiner') : (user?.nickname || (partnerLanguage === 'uz' ? 'Siz' : 'You'))}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{m.timestamp}</span>
                        </div>

                        <div style={{ fontSize: '0.92rem', lineHeight: 1.55, color: '#f1f5f9' }}>
                          {m.text}
                        </div>

                        {isAI && (
                          <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => speakAI(m.text)}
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
