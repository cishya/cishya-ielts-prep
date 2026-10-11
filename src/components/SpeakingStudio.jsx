import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Play, 
  RotateCcw, 
  Award, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight,
  TrendingUp,
  Volume2,
  Clock,
  Layers,
  Activity,
  Zap,
  Bookmark,
  Check,
  Shuffle,
  Dice5,
  ArrowRight,
  BookOpen,
  MessageSquare,
  Wand2,
  Gauge,
  Flame,
  Users,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PART1_TOPICS } from '../data/part1Data';
import { MASTER_STORIES } from '../data/masterStories';
import { PART3_TOPICS } from '../data/part3Data';
import { analyzeIELTSSpeech } from '../utils/ieltsFeedbackEngine';
import FeedbackReport from './FeedbackReport';
import AudioAssessmentPanel, { AudioAssessmentLoading } from './AudioAssessmentPanel';
import { runFullAudioPipeline, BACKEND_SETUP_INSTRUCTIONS } from '../utils/audioAssessmentClient';
import { createUnifiedAssessment } from '../utils/assessmentContract';
import { STARTER_CONTENT, isContentUnlocked, LOCKED_FEATURE_DETAILS } from '../utils/planConfig';
import { useTranslation } from '../context/LanguageContext';


const COMMON_FILLERS = [
  'um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'sort of', 'kind of', 'i mean'
];

const NATIVE_STALLING_CHIPS = [
  "That's an intriguing question because...",
  "Off the top of my head, I'd say...",
  "To look at it from another angle...",
  "In the grand scheme of things..."
];

export default function SpeakingStudio({ 
  currentPrompt: initialPrompt, 
  onSaveNote, 
  onSessionComplete, 
  user,
  onOpenVocabTransformer,
  onOpenScratchpad,
  onOpenSurvival,
  onOpenConnectedSpeech,
  onOpenPersona,
  activePersona,
  onOpenPlans,
  onOpenFeatureLock,
  entitlements,
  onRefreshEntitlements,
}) {
  const { t, language, formatDate } = useTranslation();
  const planId = user?.plan || 'free';
  const remainingAnswers = entitlements?.remaining?.answers !== undefined
    ? entitlements.remaining.answers
    : (planId === 'pro' ? 150 : planId === 'plus' ? 60 : 5);
  const resetDateFormatted = entitlements?.resetDate
    ? formatDate(entitlements.resetDate, { month: 'short', day: 'numeric' })
    : 'the 1st of next month';

  // activePrompt starts as initialPrompt, or null so the user is greeted with "Choose Random Topic"
  const [activePrompt, setActivePrompt] = useState(initialPrompt || null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [prepSeconds, setPrepSeconds] = useState(60);
  const [isPrepping, setIsPrepping] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [savedNotes, setSavedNotes] = useState({});
  const [capturedTranscript, setCapturedTranscript] = useState('');
  const [isRoastMode, setIsRoastMode] = useState(false);

  // Audio pipeline assessment (Gemini + timestamps + VAD)
  const [audioAssessmentResult, setAudioAssessmentResult] = useState(null);
  const [isAudioAssessing, setIsAudioAssessing] = useState(false);
  const audioBlobRef = useRef(null); // preserves the raw audio blob for backend submission


  // Real-Time Fluency & Filler Velocity Meter Calculations
  const liveWords = (capturedTranscript || '').split(/\s+/).filter(Boolean);
  const liveWordCount = liveWords.length;
  const liveWpm = recordingSeconds > 3 ? Math.round((liveWordCount / (recordingSeconds / 60))) : 0;
  
  const detectedFillers = (() => {
    if (!capturedTranscript) return [];
    const lower = capturedTranscript.toLowerCase();
    const found = [];
    COMMON_FILLERS.forEach(filler => {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = lower.match(regex);
      if (matches) {
        found.push({ word: filler, count: matches.length });
      }
    });
    return found;
  })();
  const totalFillerCount = detectedFillers.reduce((acc, curr) => acc + curr.count, 0);

  // Randomizer Lottery Animation State
  const [isShuffling, setIsShuffling] = useState(false);
  const [shuffleDisplay, setShuffleDisplay] = useState('Drawing random forecast topic...');
  const [shuffleCategory, setShuffleCategory] = useState('IELTS 2026 Forecast Bank');
  const [shuffleProgress, setShuffleProgress] = useState(0);

  const sampleTitles = [
    { cat: 'Part 1: Work & Study', title: 'Do you prefer working independently or collaboratively?' },
    { cat: 'Part 2: Leadership & Grit', title: 'Describe an ambitious project you managed under tight deadlines' },
    { cat: 'Part 3: Social Dynamics', title: 'How has digital automation changed contemporary workplace ethics?' },
    { cat: 'Part 1: Leisure & Daily Life', title: 'What is your favorite way to unwind after a demanding day?' },
    { cat: 'Part 2: Personal Mentorship', title: 'Describe someone who left an indelible positive impression on your life' },
    { cat: 'Part 3: Environment & Future', title: 'Should governments penalize corporations for high carbon footprints?' },
    { cat: 'Part 1: Art & Creative Expression', title: 'Did you enjoy painting or making crafts when you were younger?' },
    { cat: 'Part 2: Difficult Decisions', title: 'Describe a pivotal choice you made that altered your future path' },
    { cat: 'Part 3: Education & Innovation', title: 'Will virtual reality eventually replace traditional university lectures?' }
  ];

  // Update active prompt if prop changes from outside
  useEffect(() => {
    if (initialPrompt) {
      setActivePrompt(initialPrompt);
    }
  }, [initialPrompt]);

  // Pick a truly random topic with thrilling slot-machine / roulette animation
  const handlePickRandomTopic = (specificType = 'any') => {
    window.speechSynthesis?.cancel();
    setIsShuffling(true);
    setShuffleProgress(0);

    // Fast cycling interval (every 75ms)
    let cycleCount = 0;
    const interval = setInterval(() => {
      cycleCount++;
      const randomSample = sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
      setShuffleDisplay(randomSample.title);
      setShuffleCategory(randomSample.cat);
      setShuffleProgress(Math.min((cycleCount / 18) * 100, 100));
    }, 75);

    // Conclude animation after 1.4 seconds with final topic selection
    setTimeout(() => {
      clearInterval(interval);

      // Choose section type: 0 = Part 1, 1 = Part 2, 2 = Part 3
      let sectionType;
      if (specificType === 'part1') sectionType = 0;
      else if (specificType === 'part2') sectionType = 1;
      else if (specificType === 'part3') sectionType = 2;
      else sectionType = Math.floor(Math.random() * 3);

      let chosen = null;

      if (sectionType === 0) {
        const p1Pool = planId === 'free'
          ? PART1_TOPICS.filter(c => STARTER_CONTENT.part1Topics.includes(c.id))
          : PART1_TOPICS;
        const cat = p1Pool[Math.floor(Math.random() * p1Pool.length)] || PART1_TOPICS[0];
        const q = cat.questions[Math.floor(Math.random() * cat.questions.length)];
        chosen = {
          topicId: cat.id,
          section: 'Part 1',
          title: `Part 1: ${q.q}`,
          category: `Part 1: ${cat.category}`,
          bullets: [
            'Give a direct, natural opening response',
            'Elaborate with personal context, feelings, or reasons',
            'Use conversational discourse markers (e.g., "to be honest", "actually")'
          ],
          masterScript: q.model
        };
      } else if (sectionType === 1) {
        const p2Pool = planId === 'free'
          ? MASTER_STORIES.filter(s => STARTER_CONTENT.part2Stories.includes(s.id))
          : MASTER_STORIES;
        const story = p2Pool[Math.floor(Math.random() * p2Pool.length)] || MASTER_STORIES[0];
        const cue = story.targetCueCards[Math.floor(Math.random() * story.targetCueCards.length)];
        chosen = {
          topicId: cue.id,
          section: 'Part 2',
          title: `Part 2: ${cue.title}`,
          category: `Part 2: ${story.archetype}`,
          bullets: cue.bullets,
          masterScript: story.masterScript
        };
      } else {
        const p3Pool = planId === 'free'
          ? PART3_TOPICS.filter(t => STARTER_CONTENT.part3Topics.includes(t.id))
          : PART3_TOPICS;
        const theme = p3Pool[Math.floor(Math.random() * p3Pool.length)] || PART3_TOPICS[0];
        const q = theme.questions[Math.floor(Math.random() * theme.questions.length)];
        chosen = {
          topicId: theme.id,
          section: 'Part 3',
          title: `Part 3: ${q.q}`,
          category: `Part 3: ${theme.category}`,
          bullets: [
            'Point: Present a clear societal argument',
            'Explain: Explain the root cause or systemic reason',
            'Example: Provide an authentic real-world observation',
            'Link: Conclude with a forward-looking summary'
          ],
          masterScript: q.peelAnswer
        };
      }

      setActivePrompt(chosen);
      setEvaluation(null);
      setAudioUrl(null);
      setCapturedTranscript('');
      setRecordingSeconds(0);
      setIsPrepping(false);
      setPrepSeconds(60);
      setIsShuffling(false);

      // Confetti burst on topic locked
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.55 },
        colors: ['#38bdf8', '#c084fc', '#f43f5e', '#34d399']
      });
    }, 1400);
  };

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioStreamRef = useRef(null);
  const sessionIdRef = useRef(0);
  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);
  const persistentTranscriptRef = useRef('');
  const timerRef = useRef(null);
  const prepTimerRef = useRef(null);
  const transcriptAccumulatorRef = useRef('');

  // Cleanup speech recognition and timers on unmount
  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    };
  }, []);

  // Timer effect for recording
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  // Prep timer effect
  useEffect(() => {
    if (isPrepping && prepSeconds > 0) {
      prepTimerRef.current = setInterval(() => {
        setPrepSeconds(prev => prev - 1);
      }, 1000);
    } else if (prepSeconds === 0 && isPrepping) {
      setIsPrepping(false);
      startRecording();
    } else {
      clearInterval(prepTimerRef.current);
    }
    return () => clearInterval(prepTimerRef.current);
  }, [isPrepping, prepSeconds]);

  const startRecognitionReconnect = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !isRecordingRef.current) return;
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
        setCapturedTranscript(full);
      };
      rec.onerror = (e) => console.warn('[SpeakingStudio] Reconnected recognizer warning:', e);
      rec.onend = () => {
        persistentTranscriptRef.current = transcriptAccumulatorRef.current;
        if (isRecordingRef.current) {
          setTimeout(() => {
            if (isRecordingRef.current) startRecognitionReconnect();
          }, 80);
        }
      };
      rec.start();
      recognitionRef.current = rec;
    } catch (e) {
      console.warn('[SpeakingStudio] Reconnect error:', e);
    }
  };

  const startRecording = async () => {
    setEvaluation(null);
    setAudioUrl(null);
    setCapturedTranscript('');
    transcriptAccumulatorRef.current = '';
    persistentTranscriptRef.current = '';
    audioChunksRef.current = [];
    setRecordingSeconds(0);
    isRecordingRef.current = true;

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        let mimeType = 'audio/webm';
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/aac')) {
          mimeType = 'audio/aac';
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
          try {
            const actualType = mediaRecorder.mimeType || mimeType || 'audio/webm';
            const audioBlob = new Blob(audioChunksRef.current, { type: actualType });
            audioBlobRef.current = audioBlob; // preserve for backend submission
            const url = URL.createObjectURL(audioBlob);
            setAudioUrl(url);
          } catch (e) {
            console.warn("Audio blob creation note:", e);
          }
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start(1000);
      }
      setIsRecording(true);

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch {}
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
            setCapturedTranscript(full);
          };

          rec.onerror = (e) => {
            console.warn('[SpeakingStudio] Speech recognition warning:', e);
          };

          rec.onend = () => {
            persistentTranscriptRef.current = transcriptAccumulatorRef.current;
            if (isRecordingRef.current) {
              setTimeout(() => {
                if (isRecordingRef.current) {
                  try {
                    rec.start();
                  } catch {
                    startRecognitionReconnect();
                  }
                }
              }, 80);
            }
          };

          rec.start();
          recognitionRef.current = rec;
        } catch (e) {
          console.warn('[SpeakingStudio] Recognizer start note:', e);
        }
      }
    } catch (err) {
      console.warn("Microphone stream note:", err);
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        if (typeof mediaRecorderRef.current.requestData === 'function') {
          mediaRecorderRef.current.requestData();
        }
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn('[SpeakingStudio] Error stopping mediaRecorder:', e);
      }
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  // ── Unified Analysis: Engine + Acoustic Audio Assessment (Single Render) ──
  const analyzePerformance = async () => {
    if (isEvaluating) return;
    sessionIdRef.current += 1;
    const currentSessionId = sessionIdRef.current;

    if (isRecording) {
      stopRecording();
      // Allow mediaRecorder.onstop to assemble the final audio Blob
      await new Promise((r) => setTimeout(r, 220));
    }

    const rawText = transcriptAccumulatorRef.current || capturedTranscript || '';
    const hasAudio = Boolean(audioBlobRef.current && audioBlobRef.current.size > 1000);

    // Audio or transcript required: do not block usable audio just because browser ASR failed
    if (!rawText.trim() && !hasAudio) {
      alert('Please record your voice answering the question first. Speak for at least 10 seconds to provide sufficient speech for assessment.');
      return;
    }

    if (remainingAnswers <= 0) {
      alert(`You’ve used your ${planId === 'free' ? '5 monthly' : 'billing month'} AI assessments. You can still record and replay answers. Your next assessment allowance starts on ${resetDateFormatted}.`);
      return;
    }

    setIsEvaluating(true);
    setEvaluation(null);
    setAudioAssessmentResult(null);

    const section = activePrompt?.section || 'Part 1';
    const topicTitle = activePrompt?.category || activePrompt?.title || 'Speaking practice';
    const questionText = activePrompt?.prompt || activePrompt?.question || activePrompt?.title || topicTitle;

    // 1. Base text analysis if candidate transcript was captured
    let baseResult = null;
    if (rawText.trim()) {
      baseResult = analyzeIELTSSpeech(rawText, recordingSeconds, section, topicTitle, questionText);
    }

    let finalEvaluation = null;

    // 2. Multimodal Audio Analysis (Gemini + faster-whisper + Silero VAD)
    if (hasAudio) {
      try {
        // Send actual questionText (not topicTitle!)
        const audioPromise = runFullAudioPipeline(audioBlobRef.current, questionText, section, rawText);
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 25000));
        const audioResult = await Promise.race([audioPromise, timeoutPromise]);

        if (sessionIdRef.current !== currentSessionId) {
          // Newer session started; drop stale result
          return;
        }

        if (audioResult) {
          setAudioAssessmentResult(audioResult);
          const gemini = audioResult?.geminiAssessment?.assessment || audioResult?.geminiAssessment;

          finalEvaluation = createUnifiedAssessment({
            mode: 'audio_multimodal',
            rawResult: {
              ...(baseResult || {}),
              ...gemini,
              hasAcousticPronunciation: Boolean(gemini?.criteria?.pr?.band != null && !isNaN(parseFloat(gemini.criteria.pr.band))),
              criteria: gemini?.criteria || baseResult?.criteria,
              stats: {
                ...(baseResult?.stats || {}),
                durationSeconds: recordingSeconds,
              },
            },
            audioBlob: audioBlobRef.current,
            candidateTranscript: gemini?.candidateVerbatimTranscript || rawText,
            questionText,
            section,
            isTyped: false,
          });

          // Retain audio analysis metadata for AudioAssessmentPanel
          if (finalEvaluation) {
            finalEvaluation.audioTimestamps = audioResult.wordTimestamps;
            finalEvaluation.pauseData = audioResult.pauseData;
            finalEvaluation.audioQuality = gemini?.audioQuality;
          }
        }
      } catch (err) {
        console.warn('Audio assessment pipeline note:', err);
      }
    }

    if (sessionIdRef.current !== currentSessionId) return;

    if (!finalEvaluation) {
      if (baseResult && baseResult.hasTranscript && baseResult.assessmentStatus !== 'cannot_assess') {
        finalEvaluation = createUnifiedAssessment({
          mode: 'transcript_text',
          rawResult: baseResult,
          audioBlob: null,
          candidateTranscript: rawText,
          questionText,
          section,
          isTyped: false,
        });
      } else {
        finalEvaluation = createUnifiedAssessment({
          mode: 'transcript_text',
          rawResult: baseResult || {
            assessmentStatus: 'cannot_assess',
            rejectionReason: 'No usable speech transcript or audio was captured for assessment.',
          },
          audioBlob: null,
          candidateTranscript: rawText,
          questionText,
          section,
          isTyped: false,
        });
      }
    }

    await new Promise((r) => setTimeout(r, 400));

    if (sessionIdRef.current !== currentSessionId) return;

    setEvaluation(finalEvaluation);
    setIsEvaluating(false);

    if (finalEvaluation.overallBand && parseFloat(finalEvaluation.overallBand) >= 7.5) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } else if (finalEvaluation.provisionalBand && finalEvaluation.provisionalBand >= 7.5) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    }

    if (onSessionComplete) {
      onSessionComplete(finalEvaluation);
    }
    if (onRefreshEntitlements) {
      onRefreshEntitlements();
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const handleSaveUpgrade = (item, idx) => {
    if (onSaveNote) {
      onSaveNote({
        id: 'studio_up_' + Date.now() + '_' + idx,
        topic: `Speaking Upgrade: ${activePrompt?.category || 'Fluency'}`,
        type: item.category,
        text: item.fix,
        meaning: item.issue,
        example: `Used in response to: "${activePrompt?.title?.slice(0, 50)}..."`,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedNotes(prev => ({ ...prev, [idx]: true }));
    }
  };

  // ==============================================================
  // VIEW 1: HERO "CHOOSE RANDOM TOPIC" ONLY VIEW (or Roulette animation)
  // Shown when no topic is currently active
  // ==============================================================
  if (!activePrompt) {
    return (
      <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        
        {/* Studio Title Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-rose)', padding: '0.35rem 0.85rem' }}>
              <Mic size={14} />
              IELTS Speaking Studio
            </span>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)', padding: '0.35rem 0.85rem' }}>
              Band 7.5+ AI Examiner
            </span>
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
            Exam Speaking Studio
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem', maxWidth: '580px', margin: '0 auto', lineHeight: 1.6 }}>
            Practice spontaneous IELTS speaking under realistic exam conditions. Press the button below to randomly draw a topic from the 2026 forecast pool.
          </p>
        </div>

        {/* Central Random Topic Selection / Shuffling Card */}
        <div 
          className={`glass-panel ${isShuffling ? 'roulette-glow' : ''}`}
          style={{ 
            maxWidth: '680px', 
            margin: '0 auto', 
            padding: '2.5rem', 
            textAlign: 'center',
            border: isShuffling ? '2px solid var(--accent-cyan)' : '1.5px solid var(--accent-purple)',
            boxShadow: isShuffling ? '0 0 50px rgba(56, 189, 248, 0.4)' : '0 0 40px rgba(192, 132, 252, 0.18)',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.3s ease'
          }}
        >
          {/* Animated Glow in background */}
          <div style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: isShuffling 
              ? 'radial-gradient(circle at center, rgba(56, 189, 248, 0.18) 0%, transparent 60%)'
              : 'radial-gradient(circle at center, rgba(168, 85, 247, 0.08) 0%, transparent 60%)',
            pointerEvents: 'none'
          }} />

          {/* Icon: Spinning during roulette shuffle */}
          <div style={{
            width: '88px',
            height: '88px',
            borderRadius: '2rem',
            background: isShuffling 
              ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.35), rgba(192, 132, 252, 0.35))'
              : 'linear-gradient(135deg, rgba(192, 132, 252, 0.25), rgba(56, 189, 248, 0.25))',
            border: isShuffling ? '2px solid var(--accent-cyan)' : '2px solid rgba(192, 132, 252, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            boxShadow: isShuffling ? '0 0 35px rgba(56, 189, 248, 0.6)' : '0 8px 30px rgba(192, 132, 252, 0.3)'
          }}>
            <Dice5 size={46} color={isShuffling ? "var(--accent-cyan)" : "var(--accent-purple)"} className={isShuffling ? "spin-slow" : ""} />
          </div>

          {/* ACTIVE SHUFFLE / ROULETTE ANIMATION */}
          {isShuffling ? (
            <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-amber)', fontSize: '0.8rem', padding: '0.35rem 0.85rem', marginBottom: '0.75rem', display: 'inline-block' }}>
                âš¡ Scanning 2026 Forecast Pool: {shuffleCategory}
              </span>

              <h2 className="text-flicker" style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', minHeight: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 1rem' }}>
                "{shuffleDisplay}"
              </h2>

              <p style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 700, marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                ðŸŽ² Randomizing Examiner Card...
              </p>

              {/* Holographic Progress Bar */}
              <div style={{ width: '80%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', margin: '0 auto', overflow: 'hidden' }}>
                <div 
                  style={{ 
                    height: '100%', 
                    background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan), var(--accent-emerald))', 
                    width: `${shuffleProgress}%`,
                    transition: 'width 0.08s ease'
                  }} 
                />
              </div>
            </div>
          ) : (
            /* STATIC CHOOSE TOPIC SCREEN */
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>
                Draw a Random IELTS Topic
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '460px', margin: '0 auto 2rem', lineHeight: 1.5 }}>
                Real examiners ask spontaneous questions. Press below to draw an unexpected topic and start recording your response.
              </p>

              {/* Primary Big CTA Button */}
              <button
                onClick={() => handlePickRandomTopic('any')}
                className="glass-button"
                style={{
                  width: '100%',
                  padding: '1.15rem 1.75rem',
                  borderRadius: '1.25rem',
                  border: '2px solid var(--accent-purple)',
                  background: 'linear-gradient(135deg, rgba(192, 132, 252, 0.35), rgba(129, 140, 248, 0.35))',
                  color: '#fff',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  boxShadow: '0 8px 30px rgba(192, 132, 252, 0.4)',
                  cursor: 'pointer',
                  marginBottom: '1.5rem',
                  transition: 'all 0.25s ease'
                }}
              >
                <Shuffle size={22} color="#fff" />
                <span>ðŸŽ² Pick Random Topic (Any Section)</span>
              </button>

              {/* Section-Specific Quick Draws */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                <button
                  onClick={() => handlePickRandomTopic('part1')}
                  className="glass-button"
                  style={{ padding: '0.85rem 0.5rem', borderRadius: '0.85rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}
                >
                  <MessageSquare size={16} color="var(--accent-cyan)" />
                  <span style={{ fontWeight: 700 }}>Part 1 Topic</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Work, Study, Hobbies</span>
                </button>

                <button
                  onClick={() => handlePickRandomTopic('part2')}
                  className="glass-button"
                  style={{ padding: '0.85rem 0.5rem', borderRadius: '0.85rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}
                >
                  <BookOpen size={16} color="var(--accent-purple)" />
                  <span style={{ fontWeight: 700 }}>Part 2 Cue Card</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>2-Minute Story Drill</span>
                </button>

                <button
                  onClick={() => handlePickRandomTopic('part3')}
                  className="glass-button"
                  style={{ padding: '0.85rem 0.5rem', borderRadius: '0.85rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Zap size={16} color="var(--accent-emerald)" />
                  <span style={{ fontWeight: 700 }}>Part 3 Topic</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Abstract PEEL Debate</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    );
  }

  // ==============================================================
  // VIEW 2: TOPIC ACTIVE PRACTICE WORKSPACE
  // Shown only once a topic has been selected!
  // ==============================================================
  return (
    <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* Studio Banner with Switch Topic Button */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-rose)' }}>
                <Mic size={13} />
                Live Speaking Studio
              </span>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                {activePrompt?.section || 'IELTS Prompt'}
              </span>
              {remainingAnswers > 0 ? (
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                  <Sparkles size={11} /> {t('studio.quotaLeft', { count: remainingAnswers })}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenFeatureLock ? onOpenFeatureLock({
                    ...LOCKED_FEATURE_DETAILS['answers-quota'],
                    isExhausted: true,
                    remainingCount: 0,
                    allowanceUnit: 'assessments',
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
                  <Lock size={11} /> {t('lockModal.exhaustedAlert', { date: resetDateFormatted })}
                </button>
              )}
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>
              {activePrompt?.title}
            </h1>
          </div>

          {/* Random Topic Controls & Quick Mode Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {onOpenPersona && (
              <button
                onClick={onOpenPersona}
                className="glass-button"
                style={{ padding: '0.65rem 0.85rem', borderRadius: '0.85rem', fontSize: '0.8rem', color: 'var(--accent-purple)', borderColor: 'rgba(192, 132, 252, 0.4)' }}
                title="Select examiner persona"
              >
                <Users size={13} />
                <span>Examiner: {activePersona?.name || 'Dr. Evelyn Reed'}</span>
              </button>
            )}

            {onOpenSurvival && (
              <button
                onClick={onOpenSurvival}
                className="glass-button"
                style={{ padding: '0.65rem 0.85rem', borderRadius: '0.85rem', fontSize: '0.8rem', color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.4)' }}
                title="Enter 60s Fluency Survival Arcade"
              >
                <Flame size={13} />
                <span>60s Survival</span>
              </button>
            )}

            {onOpenConnectedSpeech && (
              <button
                onClick={onOpenConnectedSpeech}
                className="glass-button"
                style={{ padding: '0.65rem 0.85rem', borderRadius: '0.85rem', fontSize: '0.8rem', color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)' }}
                title="Open Connected Speech & Linking Gym"
              >
                <span>ðŸŒŠ Linking Gym</span>
              </button>
            )}

            <button
              onClick={() => handlePickRandomTopic('any')}
              disabled={isShuffling}
              className="glass-button"
              style={{
                padding: '0.65rem 1.15rem',
                borderRadius: '0.85rem',
                border: '1.5px solid var(--accent-purple)',
                background: 'rgba(192, 132, 252, 0.18)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.825rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer'
              }}
              title="Pick another random question"
            >
              <Shuffle size={14} color="var(--accent-purple)" className={isShuffling ? "spin-slow" : ""} />
              <span>{isShuffling ? "Randomizing..." : "ðŸ”€ Pick Random Topic"}</span>
            </button>

            <button
              onClick={() => {
                setActivePrompt(null);
                setAudioUrl(null);
                setEvaluation(null);
                setRecordingSeconds(0);
              }}
              className="glass-button"
              style={{ padding: '0.65rem 0.85rem', borderRadius: '0.85rem', fontSize: '0.825rem' }}
              title="Return to random topic selector"
            >
              Change Section
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1.65fr)', gap: '1.5rem' }} className="studio-grid">
        
        {/* Left Column: Active Prompt + Voice Recording Console */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          <div>
            {/* Prompt Card */}
            <div style={{
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid var(--glass-border-strong)',
              borderRadius: '1rem',
              padding: '1.25rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'gap', gap: '0.5rem' }}>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                  {activePrompt?.category || 'General Speaking'}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Step 1: Answer Aloud
                </span>
              </div>

              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', lineHeight: 1.35 }}>
                {activePrompt?.title}
              </h2>

              {activePrompt?.bullets && (
                <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                    Points to Cover in Your Answer:
                  </span>
                  <ul style={{ paddingLeft: '1.2rem', marginTop: '0.35rem', fontSize: '0.825rem', color: 'var(--text-sub)' }}>
                    {activePrompt.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick AI Vocab Transformer & Scratchpad triggers */}
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                {onOpenVocabTransformer && (
                  <button
                    onClick={() => onOpenVocabTransformer(activePrompt?.masterScript || activePrompt?.title)}
                    className="glass-button"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem', color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.35)' }}
                  >
                    <Wand2 size={13} />
                    <span>âœ¨ Upgrade Vocab (Band 8.5)</span>
                  </button>
                )}

                {onOpenScratchpad && activePrompt?.section === 'Part 2' && (
                  <button
                    onClick={() => onOpenScratchpad(activePrompt)}
                    className="glass-button"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem', color: 'var(--accent-purple)', borderColor: 'rgba(192, 132, 252, 0.35)' }}
                  >
                    <Clock size={13} />
                    <span>â±ï¸ 1-Min Spidergram Prep</span>
                  </button>
                )}
              </div>
            </div>

            {/* Timers (1-Min Prep & Speaking Time) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{
                background: 'rgba(0,0,0,0.25)',
                border: '1px solid var(--glass-border)',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  1-Min Prep Timer
                </span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isPrepping ? 'var(--accent-amber)' : '#fff', marginTop: '0.1rem' }}>
                  {prepSeconds}s
                </div>
                <button
                  onClick={() => {
                    setIsPrepping(!isPrepping);
                    if (!isPrepping && prepSeconds === 0) setPrepSeconds(60);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-cyan)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    marginTop: '0.2rem',
                    textDecoration: 'underline'
                  }}
                >
                  {isPrepping ? 'Pause Prep' : 'Start 1-Min Prep'}
                </button>
              </div>

              <div style={{
                background: 'rgba(0,0,0,0.25)',
                border: '1px solid var(--glass-border)',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Speaking Time
                </span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isRecording ? 'var(--accent-rose)' : '#fff', marginTop: '0.1rem' }}>
                  {formatTime(recordingSeconds)}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Aim for 1:45 - 2:00 mins
                </span>
              </div>
            </div>

            {/* Visual Acoustic Waveform Display */}
            <div style={{
              height: '110px',
              borderRadius: '1rem',
              background: 'linear-gradient(135deg, rgba(0,0,0,0.4), rgba(15,23,42,0.6))',
              border: isRecording ? '1.5px solid var(--accent-rose)' : '1px solid var(--glass-border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {isRecording ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {Array.from({ length: 16 }).map((_, i) => (
                      <span 
                        key={i} 
                        className="sound-wave-bar" 
                        style={{ 
                          animationDelay: `${(i % 6) * 0.15}s`,
                          height: `${12 + (i % 5) * 8}px`,
                          width: '4px'
                        }} 
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-rose)', marginTop: '0.75rem' }}>
                    â— Microphone Capturing Your Voice...
                  </span>
                </>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.825rem' }}>
                  <Activity size={24} style={{ margin: '0 auto 0.4rem', opacity: 0.5 }} />
                  <span>{audioUrl ? "âœ“ Answer recorded! Ready for evaluation on the right." : "Microphone on standby. Press start to answer aloud."}</span>
                </div>
              )}
            </div>

            {/* Real-Time Fluency & Filler Velocity Meter Panel */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: isRecording ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '0.85rem',
              padding: '0.85rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.35rem', textTransform: 'uppercase' }}>
                  <Gauge size={13} /> Live Fluency Velocity Radar
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '99px',
                  background: liveWpm >= 110 && liveWpm <= 150 ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  color: liveWpm >= 110 && liveWpm <= 150 ? 'var(--accent-emerald)' : 'var(--text-muted)',
                  fontWeight: 700
                }}>
                  {liveWpm === 0 ? 'Target: 120-145 WPM' : liveWpm >= 110 && liveWpm <= 150 ? 'âœ“ Optimal Native Cadence' : liveWpm < 110 ? 'Pacing: Slow' : 'Pacing: Fast'}
                </span>
              </div>

              {/* Grid: Live Pacing & Filler Word Counter */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.55rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Speedometer</span>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: liveWpm >= 110 && liveWpm <= 150 ? 'var(--accent-emerald)' : 'var(--accent-cyan)', marginTop: '0.1rem' }}>
                    {liveWpm} <span style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text-muted)' }}>WPM</span>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.55rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Filler Counter</span>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: totalFillerCount === 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '0.1rem' }}>
                    {totalFillerCount} <span style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text-muted)' }}>{totalFillerCount === 1 ? 'filler' : 'fillers'}</span>
                  </div>
                </div>
              </div>

              {/* Detected Fillers or Clean Indicator */}
              <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', marginBottom: '0.5rem' }}>
                {totalFillerCount > 0 ? (
                  <span style={{ color: 'var(--accent-rose)' }}>
                    âš ï¸ Detected: {detectedFillers.map(f => `"${f.word}" (Ã—${f.count})`).join(', ')}
                  </span>
                ) : (
                  <span style={{ color: 'var(--accent-emerald)' }}>
                    âœ“ Clean speech flow (0 crutch fillers).
                  </span>
                )}
              </div>

              {/* Native Stalling Fillers for Pauses */}
              <div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                  Native Band 8+ Thinking Fillers (Avoid saying "um/uh"):
                </span>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {NATIVE_STALLING_CHIPS.map((chip, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.68rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '0.4rem',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: 'var(--text-sub)',
                        fontStyle: 'italic'
                      }}
                    >
                      "{chip}"
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="glass-button glass-button-primary"
                  style={{
                    flex: 1,
                    padding: '0.95rem',
                    fontSize: '0.95rem',
                    borderRadius: '1rem',
                    background: 'linear-gradient(135deg, #f43f5e, #fb7185)'
                  }}
                >
                  <Mic size={18} />
                  <span>{audioUrl ? (language === 'uz' ? "Qaytadan yozish" : "Record Again Aloud") : (language === 'uz' ? "Ovoz yozishni boshlash" : "Start Answering Aloud")}</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="glass-button glass-button-danger"
                  style={{
                    flex: 1,
                    padding: '0.95rem',
                    fontSize: '0.95rem',
                    borderRadius: '1rem',
                    background: 'rgba(239, 68, 68, 0.25)',
                    borderColor: 'rgba(239, 68, 68, 0.6)'
                  }}
                >
                  <MicOff size={18} />
                  <span>{language === 'uz' ? "Gapirishni yakunlash" : "Finish Speaking"}</span>
                </button>
              )}

              <button
                onClick={() => {
                  setCapturedTranscript('');
                  transcriptAccumulatorRef.current = '';
                  setRecordingSeconds(0);
                  setEvaluation(null);
                  setAudioUrl(null);
                }}
                className="glass-button"
                style={{ padding: '0.95rem 1.15rem', borderRadius: '1rem' }}
                title="Reset drill"
              >
                <RotateCcw size={18} />
              </button>
            </div>

            {audioUrl && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <audio controls src={audioUrl} style={{ width: '100%', height: '36px' }} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: IELTS Examiner Feedback & Analytics (UNLOCKED AFTER RECORDING) */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Award size={18} color="var(--accent-cyan)" />
              <span>IELTS Examiner Diagnostic Report</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Official 4 Criteria Assessment
            </span>
          </div>

          {/* STATE A: NO RECORDING YET -> Clear step-by-step guidance card */}
          {!audioUrl && recordingSeconds < 3 && !evaluation && (
            <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '1rem', border: '1px dashed var(--glass-border)' }}>
              <Mic size={40} color="var(--accent-rose)" style={{ margin: '0 auto 1.25rem', opacity: 0.8 }} />
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem', color: '#fff' }}>
                Step 2: Record Your Speech Aloud
              </h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
                Answer the chosen topic on the left. Once you press <strong>"Start Answering Aloud"</strong> and <strong>"Finish Speaking"</strong>, the examiner diagnostic will analyze your speech cadence, grammar, and Band score.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: 600 }}>
                <span>Microphone waiting on the left</span>
                <ChevronRight size={14} />
              </div>
            </div>
          )}

          {/* STATE B2: ACTIVELY ANALYZING */}
          {isEvaluating && (
            <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', background: 'rgba(0,0,0,0.25)', borderRadius: '1rem', border: '1.5px solid var(--accent-cyan)' }}>
              <Sparkles size={36} color="var(--accent-cyan)" className="animate-spin" style={{ margin: '0 auto 1.25rem' }} />
              <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem', color: '#fff' }}>
                {t('studio.assessing')}
              </h4>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto', lineHeight: 1.6 }}>
                {language === 'uz' ? "Ravonlik, lug‘at boyligi, grammatik aniqlik va talaffuz baholanmoqda..." : "Evaluating fluency flow, lexical resource, grammatical accuracy, and acoustic pronunciation..."}
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: '1.25rem', color: 'var(--accent-cyan)', fontSize: '0.78rem' }}>
                <span className="sound-wave-bar" style={{ height: '10px', width: '3px' }} />
                <span className="sound-wave-bar" style={{ height: '16px', width: '3px', animationDelay: '0.2s' }} />
                <span className="sound-wave-bar" style={{ height: '12px', width: '3px', animationDelay: '0.4s' }} />
                <span style={{ marginLeft: '0.25rem' }}>{language === 'uz' ? "AI baholash jarayoni bormoqda" : "AI Examiner Diagnostic in progress"}</span>
              </div>
            </div>
          )}

          {/* STATE B: RECORDING FINISHED -> Ready to Evaluate */}
          {(audioUrl || recordingSeconds >= 3) && !evaluation && !isEvaluating && (
            <div style={{
              textAlign: 'center',
              padding: '2.5rem 1.5rem',
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '1rem',
              border: remainingAnswers > 0 ? '1.5px solid var(--accent-cyan)' : '1.5px solid rgba(245, 158, 11, 0.4)'
            }}>
              {remainingAnswers > 0 ? (
                <>
                  <Zap size={40} color="var(--accent-cyan)" style={{ margin: '0 auto 1rem', opacity: 0.9 }} />
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem', color: '#fff' }}>
                    {language === 'uz' ? "Ovoz yozildi — Baholashga tayyor" : "Voice Recorded — Ready for Analysis"}
                  </h4>
                  <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', maxWidth: '380px', margin: '0 auto 0.75rem', lineHeight: 1.5 }}>
                    {recordingSeconds}s captured · {capturedTranscript.split(/\s+/).filter(Boolean).length} words transcribed.
                    {language === 'uz' ? " Tizim javobingizni barcha 4 ta rasmiy IELTS mezoni bo‘yicha baholaydi." : " The engine will evaluate your performance against all 4 official IELTS criteria."}
                  </p>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                      <Sparkles size={12} /> {t('studio.quotaLeft', { count: remainingAnswers })}
                    </span>
                  </div>

                  <button
                    onClick={analyzePerformance}
                    className="glass-button glass-button-primary"
                    style={{
                      padding: '0.95rem 2rem',
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      boxShadow: '0 8px 30px rgba(56, 189, 248, 0.4)'
                    }}
                  >
                    <Award size={18} />
                    <span>{language === 'uz' ? "Tahlil qilish va ball olish" : "Analyze & Get Band Score"}</span>
                  </button>
                </>
              ) : (
                <>
                  <AlertTriangle size={38} color="var(--accent-amber)" style={{ margin: '0 auto 0.75rem' }} />
                  <div style={{ marginBottom: '0.65rem' }}>
                    <span className="glass-badge" style={{ color: 'var(--accent-amber)', borderColor: 'rgba(245, 158, 11, 0.45)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Lock size={12} /> {t('lockModal.exhaustedAlert', { date: resetDateFormatted })}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.4rem', color: '#fff' }}>
                    {t('lockModal.allowanceExhausted')}
                  </h4>
                  <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', maxWidth: '420px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                    You’ve used your {planId === 'free' ? '5 monthly' : planId === 'plus' ? '60 monthly' : '150 monthly'} AI individual answer assessments. Local recording and audio replay remain 100% accessible. Your next allowance starts on {resetDateFormatted}.
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {planId !== 'pro' ? (
                      <button
                        type="button"
                        onClick={() => onOpenFeatureLock ? onOpenFeatureLock({
                          ...LOCKED_FEATURE_DETAILS['answers-quota'],
                          isExhausted: true,
                          remainingCount: 0,
                          allowanceUnit: 'assessments',
                          resetDate: entitlements?.resetDate
                        }) : onOpenPlans?.(planId === 'free' ? 'plus' : 'pro')}
                        className="glass-button glass-button-primary"
                        style={{ padding: '0.85rem 1.6rem', fontSize: '0.85rem', fontWeight: 700 }}
                      >
                        <Sparkles size={15} />
                        <span>View Higher Tier Allowances</span>
                      </button>
                    ) : (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}>
                        All 150 monthly Pro assessments used for this billing cycle. Next allowance begins on {resetDateFormatted}.
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* STATE C: UNIFIED FINAL EVALUATION REPORT */}
          {evaluation && !isEvaluating && (
            <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
              <FeedbackReport
                result={evaluation}
                activePrompt={activePrompt}
                capturedTranscript={capturedTranscript}
                user={user}
                onOpenPlans={onOpenPlans}
                onRetry={() => { setEvaluation(null); setAudioAssessmentResult(null); }}
                onSaveAction={(action, i) => {
                  if (onSaveNote) {
                    onSaveNote({
                      id: 'studio_action_' + Date.now() + '_' + i,
                      topic: `Speaking Action: ${activePrompt?.category || 'Practice'}`,
                      type: action.criterion,
                      text: action.action,
                      meaning: action.title,
                      example: action.example || '',
                      savedAt: new Date().toLocaleDateString()
                    });
                  }
                }}
                onOpenVocabTransformer={onOpenVocabTransformer}
                capturedTranscript={capturedTranscript}
                activePrompt={activePrompt}
                evaluation={evaluation}
                isRoastMode={isRoastMode}
                setIsRoastMode={setIsRoastMode}
              />
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

