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
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PART1_TOPICS } from '../data/part1Data';
import { MASTER_STORIES } from '../data/masterStories';
import { PART3_TOPICS } from '../data/part3Data';
import { analyzeIELTSSpeech } from '../utils/ieltsFeedbackEngine';
import FeedbackReport from './FeedbackReport';
import AudioAssessmentPanel, { AudioAssessmentLoading } from './AudioAssessmentPanel';
import { runFullAudioPipeline, BACKEND_SETUP_INSTRUCTIONS } from '../utils/audioAssessmentClient';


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
  activePersona
}) {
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
        const cat = PART1_TOPICS[Math.floor(Math.random() * PART1_TOPICS.length)];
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
        const story = MASTER_STORIES[Math.floor(Math.random() * MASTER_STORIES.length)];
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
        const theme = PART3_TOPICS[Math.floor(Math.random() * PART3_TOPICS.length)];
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
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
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
    const rawText = transcriptAccumulatorRef.current || capturedTranscript || '';
    if (!rawText.trim() && recordingSeconds < 5) {
      alert('Please record your voice answering the question first. Speak for at least 10 seconds so the engine has enough transcript to analyze.');
      return;
    }

    setIsEvaluating(true);
    setEvaluation(null);
    setAudioAssessmentResult(null);

    const section = activePrompt?.section || 'Part 1';
    const topicTitle = activePrompt?.category || activePrompt?.title || 'Speaking practice';
    const questionText = activePrompt?.prompt || activePrompt?.question || activePrompt?.title || '';

    // 1. Base calibrated text analysis with strict topic relevance check
    const baseResult = analyzeIELTSSpeech(rawText, recordingSeconds, section, topicTitle, questionText);

    if (!baseResult.hasTranscript || baseResult.assessmentStatus === 'cannot_assess') {
      setEvaluation(baseResult);
      setIsEvaluating(false);
      return;
    }

    let finalEvaluation = { ...baseResult };

    // 2. Multimodal Audio Analysis (Gemini 3.8 Flash + Silero VAD + faster-whisper)
    if (audioBlobRef.current && audioBlobRef.current.size > 1000) {
      try {
        // Run audio assessment with adequate timeout (25s) for full acoustic processing
        const audioPromise = runFullAudioPipeline(audioBlobRef.current, topicTitle, section, rawText);
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 25000));
        const audioResult = await Promise.race([audioPromise, timeoutPromise]);

        if (audioResult) {
          setAudioAssessmentResult(audioResult);
          const gemini = audioResult?.geminiAssessment?.assessment || audioResult?.geminiAssessment;

          // Critical Language & Audio Quality Gate from Gemini
          const geminiAQ = gemini?.audioQuality;
          const isNonEnglish = geminiAQ?.isEnglish === false ||
            (geminiAQ?.languageDetected && geminiAQ.languageDetected.toLowerCase() !== 'english' && geminiAQ.languageDetected.toLowerCase() !== 'unclear');
          const isGeminiRejected =
            geminiAQ?.status === 'cannot_assess' ||
            geminiAQ?.status === 'rejected' ||
            isNonEnglish;

          const allGeminiBandsNull = gemini?.criteria &&
            gemini.criteria.fc?.band == null &&
            gemini.criteria.lr?.band == null &&
            gemini.criteria.gra?.band == null &&
            gemini.criteria.pr?.band == null;

          if (isGeminiRejected || (gemini && allGeminiBandsNull)) {
            const detectedLang = geminiAQ?.languageDetected || 'Non-English';
            const reason = geminiAQ?.rejectionReason ||
              geminiAQ?.observations?.[0] ||
              (isNonEnglish ? `Non-English speech detected (${detectedLang}). IELTS Speaking is evaluated exclusively in English. Please record your response in English.` : 'Cannot assess: insufficient or unassessable speech recorded.');

            finalEvaluation = {
              assessmentStatus: 'cannot_assess',
              isEnglish: !isNonEnglish,
              languageDetected: detectedLang,
              rejectionReason: reason,
              insufficientDataReason: reason,
              overallBand: null,
              provisionalBand: null,
              scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
              criterionFeedback: { fc: null, lr: null, gra: null, pr: null },
              confirmedCorrections: [],
              goodPoints: [],
              mistakesAndUpgrades: [],
              priorityActions: gemini?.priorityActions?.length ? gemini.priorityActions : [
                {
                  criterion: 'FC',
                  title: isNonEnglish ? 'Speak in English' : 'Record Clear Speech',
                  action: isNonEnglish ? 'IELTS Speaking evaluates your spoken English. Please record your response in English.' : 'Please record at least 15-20 seconds of clear spoken English.',
                  example: 'Start with: "Well, to answer your question...", "In my opinion..."',
                }
              ],
              audioQuality: geminiAQ || { status: 'cannot_assess', isEnglish: false, languageDetected: detectedLang },
              topicRelevance: gemini?.topicRelevance || null,
              candidateVerbatimTranscript: gemini?.candidateVerbatimTranscript || null,
            };
          } else if (gemini && gemini.criteria) {
            const geminiFC = typeof gemini.criteria.fc?.band === 'number' ? gemini.criteria.fc.band : null;
            const geminiLR = typeof gemini.criteria.lr?.band === 'number' ? gemini.criteria.lr.band : null;
            const geminiGRA = typeof gemini.criteria.gra?.band === 'number' ? gemini.criteria.gra.band : null;
            const geminiPR = typeof gemini.criteria.pr?.band === 'number' ? gemini.criteria.pr.band : null;

            const baseFC = baseResult.scores?.fc && baseResult.scores.fc !== '—' ? parseFloat(baseResult.scores.fc) : null;
            const baseLR = baseResult.scores?.lr && baseResult.scores.lr !== '—' ? parseFloat(baseResult.scores.lr) : null;
            const baseGRA = baseResult.scores?.gra && baseResult.scores.gra !== '—' ? parseFloat(baseResult.scores.gra) : null;
            const basePR = baseResult.scores?.pr && baseResult.scores.pr !== '—' ? parseFloat(baseResult.scores.pr) : null;

            // Prioritize Gemini direct audio evaluation; fallback to baseResult only if criterion was omitted
            const fcBand = geminiFC != null ? geminiFC : baseFC;
            const lrBand = geminiLR != null ? geminiLR : baseLR;
            const graBand = geminiGRA != null ? geminiGRA : baseGRA;
            const prBand = geminiPR != null ? geminiPR : basePR;

            const validBands = [fcBand, lrBand, graBand, prBand].filter((b) => b != null && !isNaN(b));
            if (validBands.length === 0) {
              finalEvaluation = {
                ...baseResult,
                assessmentStatus: 'cannot_assess',
                overallBand: null,
                provisionalBand: null,
                scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
              };
            } else {
              const overall = validBands.reduce((a, b) => a + b, 0) / validBands.length;
              const roundedOverall = Math.round(overall * 2) / 2;

              finalEvaluation = {
                ...baseResult,
                assessmentStatus: gemini.audioQuality?.status || baseResult.assessmentStatus,
                overallBand: roundedOverall.toFixed(1),
                provisionalBand: roundedOverall,
                scores: {
                  fc: fcBand != null ? fcBand.toFixed(1) : '—',
                  lr: lrBand != null ? lrBand.toFixed(1) : '—',
                  gra: graBand != null ? graBand.toFixed(1) : '—',
                  pr: prBand != null ? prBand.toFixed(1) : '—',
                },
              criterionFeedback: {
                ...baseResult.criterionFeedback,
                fc: {
                  ...baseResult.criterionFeedback.fc,
                  score: fcBand.toFixed(1),
                  summary: gemini.criteria.fc?.rubricMatch || baseResult.criterionFeedback.fc.summary,
                  positives: gemini.criteria.fc?.strengths?.length ? gemini.criteria.fc.strengths : baseResult.criterionFeedback.fc.positives,
                  negatives: gemini.criteria.fc?.limitations?.length ? gemini.criteria.fc.limitations : baseResult.criterionFeedback.fc.negatives,
                },
                lr: {
                  ...baseResult.criterionFeedback.lr,
                  score: lrBand.toFixed(1),
                  summary: gemini.criteria.lr?.rubricMatch || baseResult.criterionFeedback.lr.summary,
                  positives: gemini.criteria.lr?.strengths?.length ? gemini.criteria.lr.strengths : baseResult.criterionFeedback.lr.positives,
                  negatives: gemini.criteria.lr?.limitations?.length ? gemini.criteria.lr.limitations : baseResult.criterionFeedback.lr.negatives,
                },
                gra: {
                  ...baseResult.criterionFeedback.gra,
                  score: graBand.toFixed(1),
                  summary: gemini.criteria.gra?.rubricMatch || baseResult.criterionFeedback.gra.summary,
                  positives: gemini.criteria.gra?.strengths?.length ? gemini.criteria.gra.strengths : baseResult.criterionFeedback.gra.positives,
                  negatives: gemini.criteria.gra?.limitations?.length ? gemini.criteria.gra.limitations : baseResult.criterionFeedback.gra.negatives,
                },
                pr: {
                  score: prBand.toFixed(1),
                  label: 'Pronunciation',
                  color: prBand >= 7.5 ? 'var(--accent-emerald)' : prBand >= 6.5 ? 'var(--accent-cyan)' : prBand >= 5.0 ? 'var(--accent-purple)' : 'var(--accent-rose)',
                  bandLabel: prBand >= 8.5 ? 'Expert User (Band 8.5 - 9.0)'
                    : prBand >= 7.5 ? 'Very Good User (Band 7.5 - 8.0)'
                    : prBand >= 6.5 ? 'Competent / Good User (Band 6.5 - 7.0)'
                    : prBand >= 5.5 ? 'Modest User (Band 5.5 - 6.0)'
                    : prBand >= 4.5 ? 'Borderline / Limited (Band 4.5 - 5.0)'
                    : 'Limited / Extremely Limited',
                  summary: gemini.criteria.pr?.rubricMatch || gemini.criteria.pr?.intelligibility || baseResult.criterionFeedback.pr.summary,
                  positives: [
                    gemini.criteria.pr?.intelligibility ? `Intelligibility: ${gemini.criteria.pr.intelligibility}` : null,
                    gemini.criteria.pr?.stressAndRhythm ? `Stress & Rhythm: ${gemini.criteria.pr.stressAndRhythm}` : null,
                    gemini.criteria.pr?.intonation ? `Intonation: ${gemini.criteria.pr.intonation}` : null,
                    ...(gemini.criteria.pr?.strengthsAndLimitations || []),
                    ...(baseResult.criterionFeedback.pr.positives || []),
                  ].filter(Boolean),
                  negatives: [
                    ...(gemini.pronunciationObservations?.map((o) => `${o.type}: ${o.observation}`) || []),
                    ...(baseResult.criterionFeedback.pr.negatives || []),
                  ],
                  whatPreventsHigher: gemini.criteria.pr?.whatPreventsHigher || baseResult.criterionFeedback.pr.whatPreventsHigher,
                },
              },
              confirmedCorrections: gemini.confirmedCorrections?.length ? gemini.confirmedCorrections : baseResult.confirmedCorrections,
              priorityActions: gemini.priorityActions?.length ? gemini.priorityActions : baseResult.priorityActions,
              audioQuality: gemini.audioQuality,
              topicRelevance: gemini.topicRelevance || null,
              candidateVerbatimTranscript: gemini.candidateVerbatimTranscript || null,
              audioTimestamps: audioResult.wordTimestamps,
              pauseData: audioResult.pauseData,
              hasAudioPR: true,
            };
          }
        }
      }
    } catch (err) {
        console.warn('Audio assessment fallback:', err);
      }
    }

    // Smooth UI transition: at least 1s for the analyzing animation
    await new Promise((r) => setTimeout(r, 600));

    setEvaluation(finalEvaluation);
    setIsEvaluating(false);

    if (finalEvaluation.provisionalBand >= 7.5) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    if (onSessionComplete) {
      onSessionComplete(finalEvaluation);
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
                  <span>{audioUrl ? "Record Again Aloud" : "Start Answering Aloud"}</span>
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
                  <span>Finish Speaking</span>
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
                Analyzing Speech & Pronunciation...
              </h4>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto', lineHeight: 1.6 }}>
                Evaluating fluency flow, lexical resource, grammatical accuracy, and acoustic pronunciation...
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: '1.25rem', color: 'var(--accent-cyan)', fontSize: '0.78rem' }}>
                <span className="sound-wave-bar" style={{ height: '10px', width: '3px' }} />
                <span className="sound-wave-bar" style={{ height: '16px', width: '3px', animationDelay: '0.2s' }} />
                <span className="sound-wave-bar" style={{ height: '12px', width: '3px', animationDelay: '0.4s' }} />
                <span style={{ marginLeft: '0.25rem' }}>AI Examiner Diagnostic in progress</span>
              </div>
            </div>
          )}

          {/* STATE B: RECORDING FINISHED -> Ready to Evaluate */}
          {(audioUrl || recordingSeconds >= 3) && !evaluation && !isEvaluating && (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '1rem', border: '1.5px solid var(--accent-cyan)' }}>
              <Zap size={40} color="var(--accent-cyan)" style={{ margin: '0 auto 1rem', opacity: 0.9 }} />
              <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem', color: '#fff' }}>
                Voice Recorded — Ready for Analysis
              </h4>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', maxWidth: '380px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                {recordingSeconds}s captured · {capturedTranscript.split(/\s+/).filter(Boolean).length} words transcribed.
                The engine will evaluate your performance against all 4 official IELTS criteria.
              </p>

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
                <span>Analyze & Get Band Score</span>
              </button>
            </div>
          )}

          {/* STATE C: UNIFIED FINAL EVALUATION REPORT */}
          {evaluation && !isEvaluating && (
            <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
              <FeedbackReport
                result={evaluation}
                activePrompt={activePrompt}
                capturedTranscript={capturedTranscript}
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

