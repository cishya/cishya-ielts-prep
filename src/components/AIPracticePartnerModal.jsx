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
import { getAuthIdToken } from '../firebase';

const CONVERSATION_TOPICS = [
  {
    id: 'ai_daily_life',
    title: 'Modern Habits, Productivity & Work-Life Balance',
    opening: "Hello! I'm your IELTS AI Speaking Partner. Let's have an open speaking session. To kick things off, how do you usually balance demanding work or study commitments with personal downtime?",
    followUps: [
      "That's interesting. Do you believe contemporary society places too much pressure on individuals to remain constantly productive?",
      "In what ways have digital devices and smartphones altered the way people unwind during their leisure hours?",
      "Looking ahead, do you anticipate work structures becoming more flexible, or will people struggle even more with burnout?"
    ]
  },
  {
    id: 'ai_travel_places',
    title: 'Urban Living, Travel & Changing Communities',
    opening: "Welcome to our speaking session! I'm glad to practice with you. Let's talk about living spaces. Would you say your neighborhood has undergone notable transformations over the past few years?",
    followUps: [
      "How do those changes affect the sense of community among longtime residents?",
      "Some people advocate that living in vibrant metropolitan centers offers far greater opportunities than rural towns. What is your perspective on this?",
      "If you could relocate to any city in the world to immerse yourself in a completely different lifestyle, where would you choose and why?"
    ]
  },
  {
    id: 'ai_technology_society',
    title: 'Artificial Intelligence, Innovation & The Future',
    opening: "Hi there! I'm thrilled to pair up with you for speaking practice today. Let's delve into technology: how reliant are people around you on automated tools and AI in their everyday routines?",
    followUps: [
      "Some critics argue that heavy automation diminishes our capacity for critical thinking. To what extent do you agree or disagree?",
      "What skills do you think young people ought to cultivate so they remain indispensable in the automated workplace?",
      "Do you reckon technological breakthroughs inherently lead to higher happiness, or can they exacerbate social disconnection?"
    ]
  },
  {
    id: 'ai_environmental_shift',
    title: 'Environment, Consumerism & Sustainable Choices',
    opening: "Great to have you here! Let's explore environmental awareness. In your observation, are everyday consumers genuinely altering their shopping habits to protect the environment?",
    followUps: [
      "Do you feel the burden of climate preservation rests primarily on individual lifestyle changes, or is state regulation far more pivotal?",
      "Why do you think eco-friendly alternatives often remain considerably more expensive than conventional mass-produced goods?",
      "What realistic step could cities implement tomorrow to make sustainable living effortless for regular citizens?"
    ]
  }
];

export default function AIPracticePartnerModal({ isOpen, onClose, onSaveNote, user, onSessionComplete }) {
  const [activeTopic, setActiveTopic] = useState(CONVERSATION_TOPICS[0]);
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
  const [aiAudioLevel, setAiAudioLevel] = useState(0);
  const [micAudioLevel, setMicAudioLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [viewMode, setViewMode] = useState('voice'); // 'voice' | 'transcript'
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

  // Clean up Web Audio resources on unmount
  useEffect(() => {
    return () => {
      if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch (e) {}
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, viewMode]);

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
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript + ' ';
          }
          const clean = text.trim();
          transcriptAccRef.current = clean;
          setLiveTranscript(clean);
        };

        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('SpeechRecognition init note:', e);
      }
    }
  }, []);

  // Reset state when modal is closed
  useEffect(() => {
    if (!isOpen) {
      window.speechSynthesis.cancel();
      setIsSessionStarted(false);
      setIsAISpeaking(false);
      setIsThinking(false);
      setSessionSeconds(0);
      setMessages([]);
      setFinalReport(null);
    }
  }, [isOpen]);

  // Explicitly start conversation upon user pressing Start button or tapping orb
  const handleStartConversation = (topic = activeTopic) => {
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

  const speakAI = (text) => {
    if (audioMuted || !('speechSynthesis' in window)) {
      setIsAISpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
      if (englishVoice) utterance.voice = englishVoice;

      utterance.onstart = () => {
        setIsAISpeaking(true);
        setIsThinking(false);
      };
      utterance.onend = () => {
        setIsAISpeaking(false);
        setAiAudioLevel(0);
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

  const handleSwitchTopic = (topic) => {
    setActiveTopic(topic);
    window.speechSynthesis.cancel();
    setIsAISpeaking(false);
    setIsThinking(false);
    if (isSessionStarted) {
      handleStartConversation(topic);
    }
  };

  // Start Candidate Voice Recording with Real-Time Web Audio Analyzer
  const startRecording = async () => {
    transcriptAccRef.current = '';
    setLiveTranscript('');
    audioChunksRef.current = [];
    setSpeechSeconds(0);
    window.speechSynthesis.cancel();
    setIsAISpeaking(false);
    setIsThinking(false);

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
            analyser.smoothingTimeConstant = 0.5;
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
    if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
      analyserRef.current = null;
    }
    setMicAudioLevel(0);

    if (mediaRecorderRef.current && isRecording) {
      try { mediaRecorderRef.current.stop(); } catch (e) {}
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    setIsRecording(false);

    const spokenText = transcriptAccRef.current.trim() || liveTranscript.trim();
    const textToSend = spokenText || userInputText.trim();

    if (!textToSend) {
      // No input detected; do not inject fabricated answers.
      return;
    }

    submitCandidateTurn(textToSend, false);
  };

  const submitCandidateTurn = async (text, isTyped = false) => {
    if (!text || !text.trim()) return;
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
    setIsThinking(true); // Triggers ChatGPT swirling thinking state on orb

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
        const dynamicFollowUps = [
          "That is an interesting viewpoint. Could you give a concrete real-life example to illustrate how that plays out?",
          "I see your point. Looking at the counter-perspective, why might some people strongly disagree with that?",
          "Do you believe this tendency is unique to our current generation, or has it always been that way?",
          "What role do educational institutions or community leaders play in addressing that situation?"
        ];
        nextReply = dynamicFollowUps[(candidateTurnsCount) % dynamicFollowUps.length];
      }
    }

    const aiReplyMsg = {
      id: 'ai_' + Date.now(),
      sender: 'ai',
      text: nextReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isGuided,
    };

    setMessages(prev => [...prev, aiReplyMsg]);
    setIsThinking(false);
    speakAI(nextReply);
  };

  // End Session & Generate Comprehensive Diagnostic Feedback
  const finishSessionAndEvaluate = () => {
    window.speechSynthesis.cancel();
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

      if (unified.provisionalBand && unified.provisionalBand >= 7.5) {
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
    window.speechSynthesis.cancel();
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  IELTS AI Practice Partner
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                  Live Dialogue Mode (Up to 30 Mins)
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Speak naturally with AI Examiner. Powered by real-time voice intelligence.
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
                if (!audioMuted) window.speechSynthesis.cancel();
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

        {/* Topic Quick Switcher & Mode Segmented Toggle */}
        {!finalReport && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '0.65rem 0',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            flexWrap: 'wrap'
          }}>
            {/* Topic Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', overflowX: 'auto', flex: 1, minWidth: '280px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, flexShrink: 0, textTransform: 'uppercase' }}>
                Topic:
              </span>
              {CONVERSATION_TOPICS.map((top) => {
                const isSelected = top.id === activeTopic.id;
                return (
                  <button
                    key={top.id}
                    onClick={() => handleSwitchTopic(top)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '0.75rem',
                      border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                      background: isSelected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.03)',
                      color: isSelected ? '#fff' : 'var(--text-sub)',
                      fontSize: '0.75rem',
                      fontWeight: isSelected ? 700 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s'
                    }}
                  >
                    {top.title}
                  </button>
                );
              })}
            </div>

            {/* Mode Toggle Bar: ChatGPT Voice Mode vs Transcript Mode */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'rgba(0,0,0,0.35)',
              padding: '3px',
              borderRadius: '0.75rem',
              border: '1px solid rgba(255,255,255,0.08)',
              flexShrink: 0
            }}>
              <button
                onClick={() => setViewMode('voice')}
                style={{
                  padding: '0.35rem 0.8rem',
                  borderRadius: '0.6rem',
                  border: 'none',
                  background: viewMode === 'voice' ? 'var(--accent-cyan)' : 'transparent',
                  color: viewMode === 'voice' ? '#041325' : 'var(--text-sub)',
                  fontWeight: viewMode === 'voice' ? 800 : 600,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.18s ease'
                }}
              >
                <Headphones size={13} />
                <span>Voice Mode</span>
              </button>
              <button
                onClick={() => setViewMode('transcript')}
                style={{
                  padding: '0.35rem 0.8rem',
                  borderRadius: '0.6rem',
                  border: 'none',
                  background: viewMode === 'transcript' ? 'var(--accent-cyan)' : 'transparent',
                  color: viewMode === 'transcript' ? '#041325' : 'var(--text-sub)',
                  fontWeight: viewMode === 'transcript' ? 800 : 600,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.18s ease'
                }}
              >
                <MessageSquare size={13} />
                <span>Transcript ({messages.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Body: Either Live Practice or Final Diagnostic Report */}
        {!finalReport ? (
          viewMode === 'voice' ? (
            /* ChatGPT Voice Mode Hero View */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 1rem 0.75rem',
              position: 'relative',
              overflowY: 'auto',
              background: 'radial-gradient(circle at 50% 36%, rgba(56, 189, 248, 0.1) 0%, rgba(99, 102, 241, 0.04) 40%, rgba(15, 23, 42, 0) 70%)'
            }}>
              {/* Dynamic Status Pill */}
              <div style={{ marginBottom: '0.25rem' }}>
                {!isSessionStarted ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-cyan)',
                    borderColor: 'rgba(56, 189, 248, 0.4)',
                    background: 'rgba(56, 189, 248, 0.1)',
                    padding: '0.45rem 1.25rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 0 20px rgba(56, 189, 248, 0.2)'
                  }}>
                    <Sparkles size={14} color="var(--accent-cyan)" />
                    <span style={{ fontWeight: 700 }}>AI Speaking Partner Ready · Press Start When You're Ready</span>
                  </div>
                ) : isAISpeaking ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-cyan)',
                    borderColor: 'var(--accent-cyan)',
                    background: 'rgba(56, 189, 248, 0.16)',
                    padding: '0.45rem 1.15rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 0 25px rgba(56, 189, 248, 0.35)'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-cyan)', animation: 'pulse 0.75s infinite' }} />
                    <span style={{ fontWeight: 800 }}>IELTS AI Examiner Speaking...</span>
                  </div>
                ) : isRecording ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-rose)',
                    borderColor: 'var(--accent-rose)',
                    background: 'rgba(244, 63, 94, 0.18)',
                    padding: '0.45rem 1.15rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 0 25px rgba(244, 63, 94, 0.4)'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-rose)', animation: 'pulse 0.6s infinite' }} />
                    <span style={{ fontWeight: 800 }}>Listening to You... ({formatTimer(speechSeconds)})</span>
                  </div>
                ) : isThinking ? (
                  <div className="glass-badge" style={{
                    color: 'var(--accent-purple)',
                    borderColor: 'var(--accent-purple)',
                    background: 'rgba(192, 132, 252, 0.16)',
                    padding: '0.45rem 1.15rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 0 20px rgba(192, 132, 252, 0.3)'
                  }}>
                    <Loader2 size={14} style={{ animation: 'spin 1.2s linear infinite' }} />
                    <span style={{ fontWeight: 800 }}>Formulating IELTS Question...</span>
                  </div>
                ) : (
                  <div className="glass-badge" style={{
                    color: 'var(--text-sub)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    background: 'rgba(255, 255, 255, 0.04)',
                    padding: '0.45rem 1.15rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Sparkles size={14} color="var(--accent-cyan)" />
                    <span>Ready · Tap orb or press mic below to answer</span>
                  </div>
                )}
              </div>

              {/* Central ChatGPT Voice Orb */}
              <div style={{ margin: '0.5rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ChatGptVoiceOrb
                  state={!isSessionStarted ? 'idle' : isRecording ? 'listening' : isAISpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle'}
                  audioLevel={!isSessionStarted ? 0 : isRecording ? micAudioLevel : isAISpeaking ? aiAudioLevel : 0}
                  size={260}
                  onClick={!isSessionStarted ? () => handleStartConversation(activeTopic) : isRecording ? stopRecordingAndSend : startRecording}
                />
                <span style={{
                  fontSize: '0.72rem',
                  color: !isSessionStarted ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  marginTop: '0.35rem',
                  letterSpacing: '0.04em',
                  fontWeight: 600
                }}>
                  {!isSessionStarted 
                    ? 'TAP ORB TO START CONVERSATION' 
                    : isRecording 
                      ? 'TAP ORB TO FINISH ANSWER' 
                      : 'TAP ORB TO SPEAK ALOUD'}
                </span>
              </div>

              {!isSessionStarted ? (
                /* Pre-Conversation Overview & Start Button */
                <div style={{
                  width: '100%',
                  maxWidth: '680px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.85rem'
                }}>
                  {/* Topic Brief Box */}
                  <div style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.75)',
                    border: '1px solid rgba(56, 189, 248, 0.22)',
                    borderRadius: '1.25rem',
                    padding: '1.1rem 1.4rem',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                    textAlign: 'center',
                    backdropFilter: 'blur(16px)'
                  }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                      Selected Topic
                    </div>
                    <div style={{ fontSize: '1.15rem', color: '#ffffff', fontWeight: 700, lineHeight: 1.4, marginBottom: '0.35rem' }}>
                      {activeTopic.title}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.825rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
                      When you are ready, click <strong style={{ color: '#fff' }}>Start Conversation</strong>. Your AI partner will greet you and ask the first IELTS question aloud.
                    </p>
                  </div>

                  {/* Primary Start Conversation Action Button */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                    <button
                      onClick={() => handleStartConversation(activeTopic)}
                      className="glass-button"
                      style={{
                        padding: '0.95rem 2.8rem',
                        borderRadius: '9999px',
                        background: 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '1rem',
                        boxShadow: '0 0 35px rgba(56, 189, 248, 0.45)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    >
                      <Play size={20} fill="#ffffff" />
                      <span>Start Conversation</span>
                    </button>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      Free dialogue practice · 30-min timer starts when you begin
                    </span>
                  </div>
                </div>
              ) : (
                /* Active Practice Interaction UI */
                <>
                  {/* Prompt / Live Subtitle Display Box */}
                  <div style={{
                    maxWidth: '680px',
                    width: '100%',
                    minHeight: '84px',
                    background: 'rgba(15, 23, 42, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '1.25rem',
                    padding: '0.95rem 1.25rem',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(16px)',
                    marginBottom: '0.85rem'
                  }}>
                    {isRecording ? (
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>
                          Your Live Spoken Response
                        </div>
                        <div style={{ fontSize: '1.02rem', color: '#ffffff', fontStyle: 'italic', lineHeight: 1.5 }}>
                          "{liveTranscript || 'Listening to your speech... Speak naturally.'}"
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>
                          Examiner Question
                        </div>
                        <div style={{ fontSize: '1.05rem', color: '#ffffff', fontWeight: 600, lineHeight: 1.55 }}>
                          "{[...messages].reverse().find(m => m.sender === 'ai')?.text || activeTopic.opening}"
                        </div>
                        {!isAISpeaking && (
                          <button
                            onClick={() => {
                              const lastText = [...messages].reverse().find(m => m.sender === 'ai')?.text || activeTopic.opening;
                              speakAI(lastText);
                            }}
                            style={{
                              marginTop: '0.6rem',
                              background: 'rgba(56, 189, 248, 0.12)',
                              border: '1px solid rgba(56, 189, 248, 0.3)',
                              padding: '0.3rem 0.85rem',
                              borderRadius: '9999px',
                              color: 'var(--accent-cyan)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              transition: 'all 0.15s'
                            }}
                          >
                            <Volume2 size={13} />
                            <span>Replay Examiner Audio</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action Controls */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.85rem',
                    flexWrap: 'wrap',
                    width: '100%',
                    maxWidth: '680px'
                  }}>
                    {/* Main Microphone Button */}
                    {!isRecording ? (
                      <button
                        onClick={startRecording}
                        className="glass-button"
                        style={{
                          padding: '0.9rem 2.2rem',
                          borderRadius: '9999px',
                          background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          boxShadow: '0 0 28px rgba(244, 63, 94, 0.45)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}
                      >
                        <Mic size={19} />
                        <span>Answer Aloud (Press to Speak)</span>
                      </button>
                    ) : (
                      <button
                        onClick={stopRecordingAndSend}
                        className="glass-button"
                        style={{
                          padding: '0.9rem 2.2rem',
                          borderRadius: '9999px',
                          background: 'rgba(239, 68, 68, 0.35)',
                          borderColor: 'rgba(239, 68, 68, 0.8)',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          boxShadow: '0 0 28px rgba(239, 68, 68, 0.55)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          cursor: 'pointer'
                        }}
                      >
                        <Square size={18} />
                        <span>Finish Speaking & Send Turn</span>
                      </button>
                    )}

                    {/* Text Input Toggle */}
                    <button
                      onClick={() => setShowTypeInput(!showTypeInput)}
                      className="glass-button"
                      style={{
                        padding: '0.75rem 1.15rem',
                        borderRadius: '9999px',
                        fontSize: '0.8rem',
                        color: showTypeInput ? 'var(--accent-cyan)' : 'var(--text-sub)',
                        borderColor: showTypeInput ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)'
                      }}
                      title="Type response instead of speaking"
                    >
                      <MessageSquare size={15} />
                      <span>{showTypeInput ? 'Hide Input' : 'Type Response'}</span>
                    </button>

                    {/* Finish & Grade Session */}
                    <button
                      onClick={finishSessionAndEvaluate}
                      disabled={messages.filter(m => m.sender === 'candidate').length === 0 || isEvaluating}
                      className="glass-button"
                      style={{
                        padding: '0.75rem 1.25rem',
                        borderRadius: '9999px',
                        borderColor: 'var(--accent-emerald)',
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem'
                      }}
                    >
                      <Award size={15} color="var(--accent-emerald)" />
                      <span>Finish & Grade</span>
                    </button>
                  </div>

                  {/* Optional Collapsible Type Input Drawer */}
                  {showTypeInput && (
                    <div style={{
                      width: '100%',
                      maxWidth: '680px',
                      marginTop: '0.75rem',
                      display: 'flex',
                      gap: '0.5rem',
                      animation: 'fadeIn 0.2s ease-out'
                    }}>
                      <input
                        type="text"
                        placeholder="Type your IELTS response here..."
                        className="glass-input"
                        value={userInputText}
                        onChange={(e) => setUserInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && userInputText.trim()) {
                            submitCandidateTurn(userInputText.trim(), true);
                          }
                        }}
                        style={{ flex: 1, height: '42px', fontSize: '0.85rem' }}
                      />
                      {userInputText.trim() && (
                        <button
                          onClick={() => submitCandidateTurn(userInputText.trim(), true)}
                          className="glass-button"
                          style={{ padding: '0.65rem 1rem', borderRadius: '0.75rem', background: 'var(--accent-cyan)', color: '#000' }}
                        >
                          <Send size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* Transcript History View */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              
              {/* Sticky Mini Top Voice Visualizer in Transcript View */}
              <div style={{
                background: 'rgba(15, 23, 42, 0.65)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '0.5rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <ChatGptVoiceOrb
                    state={isRecording ? 'listening' : isAISpeaking ? 'speaking' : isThinking ? 'thinking' : 'idle'}
                    audioLevel={isRecording ? micAudioLevel : isAISpeaking ? aiAudioLevel : 0}
                    size={46}
                    onClick={isRecording ? stopRecordingAndSend : startRecording}
                  />
                  <div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffffff' }}>
                      {!isSessionStarted ? 'AI Speaking Partner Ready' : isAISpeaking ? '🔊 AI Speaking...' : isRecording ? '🎙️ Listening to You...' : isThinking ? '🧠 Thinking...' : 'Ready for Dialogue'}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {!isSessionStarted ? 'Select a topic and press Start Conversation' : isRecording ? `Turn timer: ${formatTimer(speechSeconds)}` : 'Tap to switch back to Voice Mode'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setViewMode('voice')}
                  className="glass-button"
                  style={{
                    padding: '0.35rem 0.8rem',
                    fontSize: '0.75rem',
                    borderRadius: '0.65rem',
                    color: 'var(--accent-cyan)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Headphones size={13} />
                  <span>Enter Voice Orb Mode</span>
                </button>
              </div>

              {/* Messages Scroll Area */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1rem 0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                {!isSessionStarted || messages.length === 0 ? (
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2.5rem 1rem',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(99, 102, 241, 0.2))',
                      border: '1.5px solid var(--accent-cyan)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1rem',
                      boxShadow: '0 0 25px rgba(56, 189, 248, 0.25)'
                    }}>
                      <AiPartnerTrackingIcon size={32} color="var(--accent-cyan)" glowColor="rgba(56, 189, 248, 0.8)" />
                    </div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '0.35rem' }}>
                      Topic: {activeTopic.title}
                    </h3>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-sub)', maxWidth: '440px', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                      Your IELTS AI Examiner is ready. Click below to begin the session and receive your first opening question.
                    </p>
                    <button
                      onClick={() => handleStartConversation(activeTopic)}
                      className="glass-button"
                      style={{
                        padding: '0.85rem 2.2rem',
                        borderRadius: '9999px',
                        background: 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        boxShadow: '0 0 25px rgba(56, 189, 248, 0.4)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <Play size={18} fill="#ffffff" />
                      <span>Start Conversation</span>
                    </button>
                  </div>
                ) : (
                  messages.map((m) => {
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
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px'
                        }}>
                          <AiPartnerTrackingIcon size={18} color="#ffffff" glowColor="rgba(255,255,255,0.8)" />
                        </div>
                      )}

                      <div style={{
                        maxWidth: '75%',
                        background: isAI ? 'rgba(30, 41, 59, 0.7)' : 'linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(99, 102, 241, 0.3))',
                        border: isAI ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(56, 189, 248, 0.5)',
                        borderRadius: isAI ? '1rem 1rem 1rem 0.25rem' : '1rem 1rem 0.25rem 1rem',
                        padding: '0.85rem 1.15rem',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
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
                          <span>{isAI ? 'IELTS AI Examiner' : (user?.nickname || 'You')}</span>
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
                                gap: '0.25rem',
                                fontSize: '0.72rem'
                              }}
                            >
                              <Volume2 size={13} />
                              <span>Replay Audio</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {!isAI && (
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #c084fc, #f43f5e)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '0.8rem'
                        }}>
                          {user?.nickname?.[0] || 'C'}
                        </div>
                      )}
                    </div>
                  );
                }))}
                <div ref={messagesEndRef} />
              </div>

              {/* Speaking / Input Control Bar in Transcript View */}
              {isSessionStarted && (
                <div style={{
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                  paddingTop: '0.85rem',
                  marginTop: 'auto'
                }}>
                  
                  {/* Speaking Indicator Status */}
                  {isRecording && (
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.15), rgba(15, 23, 42, 0.6))',
                      borderRadius: '0.85rem',
                      padding: '0.65rem 1rem',
                      marginBottom: '0.65rem',
                      border: '1px solid var(--accent-rose)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-rose)', animation: 'pulse 1s infinite' }} />
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                          Listening to your voice... ({formatTimer(speechSeconds)})
                        </span>
                      </div>

                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Speak freely. Press "Finish Answer" when done.
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                    {!isRecording ? (
                      <button
                        onClick={startRecording}
                        className="glass-button glass-button-primary"
                        style={{
                          flex: 1,
                          padding: '0.85rem',
                          borderRadius: '1rem',
                          background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
                          fontWeight: 700,
                          fontSize: '0.925rem'
                        }}
                      >
                        <Mic size={18} />
                        <span>Hold Mic / Press to Answer Aloud</span>
                      </button>
                    ) : (
                      <button
                        onClick={stopRecordingAndSend}
                        className="glass-button glass-button-danger"
                        style={{
                          flex: 1,
                          padding: '0.85rem',
                          borderRadius: '1rem',
                          background: 'rgba(239, 68, 68, 0.35)',
                          borderColor: 'rgba(239, 68, 68, 0.8)',
                          fontWeight: 700,
                          fontSize: '0.925rem'
                        }}
                      >
                        <Square size={17} />
                        <span>Finish Speaking & Send Turn</span>
                      </button>
                    )}

                    {/* Optional Type Answer / Quick Send */}
                    <input
                      type="text"
                      placeholder="Or type a quick response here..."
                      className="glass-input"
                      value={userInputText}
                      onChange={(e) => setUserInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && userInputText.trim()) {
                          submitCandidateTurn(userInputText.trim(), true);
                        }
                      }}
                      style={{ flex: 1.2, height: '44px', fontSize: '0.85rem' }}
                    />

                    {userInputText.trim() && (
                      <button
                        onClick={() => submitCandidateTurn(userInputText.trim(), true)}
                        className="glass-button"
                        style={{ padding: '0.7rem 1rem', borderRadius: '0.85rem', background: 'var(--accent-cyan)', color: '#000' }}
                      >
                        <Send size={16} />
                      </button>
                    )}

                    {/* Complete & Evaluate Session Button */}
                    <button
                      onClick={finishSessionAndEvaluate}
                      disabled={messages.filter(m => m.sender === 'candidate').length === 0 || isEvaluating}
                      className="glass-button"
                      style={{
                        padding: '0.85rem 1.25rem',
                        borderRadius: '1rem',
                        borderColor: 'var(--accent-emerald)',
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Award size={16} color="var(--accent-emerald)" />
                      <span>Finish & Grade</span>
                    </button>
                  </div>
                </div>
              )}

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
                  Dialogue Diagnostic Report
                </span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.3rem' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>
                    Band {finalReport.overallBand || (finalReport.provisionalBand ? `${finalReport.provisionalBand} (Prov.)` : '—')}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                    {finalReport.overallBand
                      ? (parseFloat(finalReport.overallBand) >= 7.5 ? '✓ Target Achieved!' : 'Aiming for 7.5+')
                      : (finalReport.provisionalBand ? 'Provisional Practice Band' : 'Unscored')}
                  </span>
                </div>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.825rem', color: 'var(--text-sub)' }}>
                  {finalReport.provisionalNote || `Evaluated across ${finalReport.stats.turnsCount} turns (${finalReport.stats.sessionMinutes} mins dialogue, ~${finalReport.stats.avgWpm} WPM)`}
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
                <span>Start New 30-Min Session</span>
              </button>
            </div>

            {/* Criteria Breakdown Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.85rem',
              marginBottom: '1.5rem'
            }}>
              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Fluency & Coherence</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-cyan)', margin: '0.2rem 0' }}>
                  {finalReport.scores.fc || '—'}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Flow & Transitions</span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Lexical Resource</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-purple)', margin: '0.2rem 0' }}>
                  {finalReport.scores.lr || '—'}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Vocabulary Variety</span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Grammar Range</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-rose)', margin: '0.2rem 0' }}>
                  {finalReport.scores.gra || '—'}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Complex Structures</span>
              </div>

              <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', borderRadius: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Pronunciation</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent-amber)', margin: '0.2rem 0' }}>
                  {finalReport.scores.pr || '—'}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {finalReport.scores.pr && finalReport.scores.pr !== '—' ? 'Clarity & Pace' : 'Not Assessed (Audio Required)'}
                </span>
              </div>
            </div>

            {/* Strengths */}
            <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.25rem', borderRadius: '1rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                <CheckCircle2 size={16} />
                <span>Demonstrated Strengths in Dialogue</span>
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
                <span>Examiner Actionable Native Upgrades</span>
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
                          <span>{isSaved ? 'Saved to Notes' : 'Save to Notes'}</span>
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
