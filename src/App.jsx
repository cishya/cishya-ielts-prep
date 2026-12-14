import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsBanner from './components/StatsBanner';
import HomeView from './components/HomeView';
import MockExamView from './components/MockExamView';
import AnalyticsView from './components/AnalyticsView';
import Part1View from './components/Part1View';
import MasterStoryView from './components/MasterStoryView';
import Part3View from './components/Part3View';
import SpeakingPartsView from './components/SpeakingPartsView';
import SpeakingStudio from './components/SpeakingStudio';
import ShadowingLab from './components/ShadowingLab';
import SpeakingView from './components/speaking/SpeakingView';
import ArcadeView from './components/arcade/ArcadeView';
import OtherHubView from './components/other/OtherHubView';
import NotesView from './components/NotesView';
import ReadingView from './components/reading/ReadingView';
import ListeningView from './components/listening/ListeningView';
import WritingView from './components/writing/WritingView';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import InstallAndroidModal from './components/InstallAndroidModal';
import AIPracticePartnerModal from './components/AIPracticePartnerModal';
import VocabularyTransformerModal from './components/VocabularyTransformerModal';
import Part2ScratchpadModal from './components/Part2ScratchpadModal';
import DiagnosticCertificateModal from './components/DiagnosticCertificateModal';
import ExaminerPersonaModal from './components/ExaminerPersonaModal';
import FluencySurvivalModal from './components/FluencySurvivalModal';
import ConnectedSpeechGymModal from './components/ConnectedSpeechGymModal';
import OnboardingModal from './components/OnboardingModal';
import GrammarCoachModal from './components/GrammarCoachModal';
import LandingPage from './components/LandingPage';
import PlanSelectionModal from './components/PlanSelectionModal';
import FeatureLockModal from './components/FeatureLockModal';
import SplashScreen from './components/SplashScreen';
import { LOCKED_FEATURE_DETAILS, FEATURE_AVAILABILITY } from './utils/planConfig';
import BottomNav from './components/BottomNav';
import { CishyaCompanionHost, CompanionWelcomeTour, focusLockManager } from './features/companion';
import { useDiagnostics } from './hooks/useDiagnostics';
import { useTranslation } from './context/LanguageContext';
import { useStreak } from './hooks/useStreak';
import { useDailyPlan } from './hooks/useDailyPlan';
import { detectWeakPointsFromMock, buildDiagnosticNote } from './utils/aiDiagnostics';
import { 
  saveUserProfileToFirestore, 
  saveUserProgressToFirestore, 
  getUserProgressFromFirestore,
  cleanLegacyStoredProfile,
  subscribeToAuthState,
  syncUserProfileFromFirestore,
  getUserEntitlement,
  logoutUser
} from './firebase';
import { EMPTY_PRACTICE_STATS, getStoredPracticeStats } from './utils/practiceStatsConstants';

const INITIAL_NOTES = [
  {
    id: 'init_1',
    topic: 'Master Story: Marcus (Person)',
    type: 'Collocation',
    text: 'left an indelible mark',
    meaning: 'Created an unforgettable positive influence or lasting impression.',
    example: 'His mentorship left an indelible mark on my personal development.',
    savedAt: '10/01/2026'
  },
  {
    id: 'init_2',
    topic: 'Part 2 Pivot Hook',
    type: 'Opening Hook',
    text: 'I would without a heartbeat mention...',
    meaning: 'Flawless native way to begin Part 2 without hesitation or robotic intro.',
    example: 'If I had to talk about someone who inspired me, I would without a heartbeat mention Marcus.',
    savedAt: '10/01/2026'
  },
  {
    id: 'init_3',
    topic: 'Part 3 Signposting',
    type: 'Signpost Marker',
    text: 'Broadly speaking, collective synergy invariably trumps isolated brilliance.',
    meaning: 'Sophisticated discourse marker for societal analysis and teamwork.',
    example: 'When asked about leadership vs individual brilliance in Part 3.',
    savedAt: '10/01/2026'
  }
];

export { EMPTY_PRACTICE_STATS, getStoredPracticeStats };

export default function App() {
  const { language, setLanguage, syncRemoteLanguage, t } = useTranslation();

  // Authentication & Persistent User State (untrusted cached preferences; identity source is Firebase)
  const [user, setUser] = useState(() => {
    return cleanLegacyStoredProfile();
  });

  const [authModalOpen, setAuthModalOpen] = useState(!user);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [aiPartnerModalOpen, setAiPartnerModalOpen] = useState(false);
  const [vocabTransformerOpen, setVocabTransformerOpen] = useState(false);
  const [vocabTransformerInitialText, setVocabTransformerInitialText] = useState('');
  const [scratchpadModalOpen, setScratchpadModalOpen] = useState(false);
  const [scratchpadCueCard, setScratchpadCueCard] = useState(null);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [certificateMockScore, setCertificateMockScore] = useState(null);
  const [personaModalOpen, setPersonaModalOpen] = useState(false);
  const [survivalModalOpen, setSurvivalModalOpen] = useState(false);
  const [connectedSpeechModalOpen, setConnectedSpeechModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [grammarCoachOpen, setGrammarCoachOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [activePersona, setActivePersona] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_active_persona');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // AI Diagnostics, streak, and daily plan systems
  const { diagnostics, updateFromMockScore } = useDiagnostics();
  const { streak, markMockDoneThisWeek } = useStreak();
  const { dailyPlan, markTaskDone, regeneratePlan, completedCount, totalCount, progressPct } = useDailyPlan(user, diagnostics);

  // Website vs App Platform view toggle ('landing' | 'app')
  const [viewMode, setViewMode] = useState(() => {
    // If user has not chosen to go straight into app, showcase landing page is the main entrance
    return localStorage.getItem('cishya_view_mode') || 'landing';
  });

  // Plan Selection & Feature Lock Modal State
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planGateTrigger, setPlanGateTrigger] = useState(null);
  const [highlightPlanId, setHighlightPlanId] = useState(null);
  const [featureLockModalOpen, setFeatureLockModalOpen] = useState(false);
  const [activeLockFeature, setActiveLockFeature] = useState(null);
  const [entitlements, setEntitlements] = useState(null);
  const [isEntitlementsLoading, setIsEntitlementsLoading] = useState(false);
  const [entitlementsError, setEntitlementsError] = useState(null);

  const handleOpenPlans = (trigger = null, targetPlanId = null) => {
    setPlanGateTrigger(trigger);
    setHighlightPlanId(targetPlanId);
    setPlanModalOpen(true);
  };

  const handleOpenFeatureLock = (featureOrKey) => {
    if (typeof featureOrKey === 'string') {
      const details = LOCKED_FEATURE_DETAILS[featureOrKey];
      setActiveLockFeature(details || { id: featureOrKey, name: featureOrKey, minPlan: 'plus' });
    } else {
      setActiveLockFeature(featureOrKey);
    }
    setFeatureLockModalOpen(true);
  };

  const handleOpenAIPartner = () => {
    setActiveTab('ai-partner');
    setAiPartnerModalOpen(true);
  };

  const fetchEntitlements = async (uid) => {
    if (!uid || uid.startsWith('guest_')) {
      setEntitlements(null);
      setEntitlementsError(null);
      return;
    }
    setIsEntitlementsLoading(true);
    setEntitlementsError(null);
    try {
      const ent = await getUserEntitlement(uid);
      setEntitlements(ent);
      if (ent?.plan) {
        setUser(prev => (prev && prev.plan !== ent.plan) ? { ...prev, plan: ent.plan } : prev);
      }
    } catch (e) {
      console.warn('Entitlements fetch error:', e);
      setEntitlementsError(e.message || 'Unable to verify plan permissions');
    } finally {
      setIsEntitlementsLoading(false);
    }
  };

  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  const handleOpenVocabTransformer = (text = '') => {
    setVocabTransformerInitialText(text || '');
    setVocabTransformerOpen(true);
  };

  const handleOpenScratchpad = (cueCard = null) => {
    setScratchpadCueCard(cueCard);
    setScratchpadModalOpen(true);
  };

  const handleOpenCertificate = (mockScore = null) => {
    setCertificateMockScore(mockScore);
    setCertificateModalOpen(true);
  };

  const handleOpenPersona = () => {
    setPersonaModalOpen(true);
  };

  const handleOpenSurvival = () => {
    setSurvivalModalOpen(true);
  };

  const handleOpenConnectedSpeech = () => {
    setConnectedSpeechModalOpen(true);
  };

  // Capture Android PWA beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Synchronize authenticated identity from Firebase Auth (authoritative identity source)
  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await syncUserProfileFromFirestore(fbUser);
          let userPlan = profile.plan || 'free';
          try {
            const entitlement = await getUserEntitlement(fbUser.uid);
            setEntitlements(entitlement);
            setEntitlementsError(null);
            if (entitlement?.plan) userPlan = entitlement.plan;
          } catch (entErr) {
            console.warn('Entitlements initial fetch error:', entErr);
            setEntitlementsError('Unable to verify plan permissions');
          }
          const verifiedUser = {
            id: fbUser.uid,
            uid: fbUser.uid,
            name: profile.name || fbUser.displayName || 'Candidate',
            nickname: profile.nickname || 'Candidate',
            email: fbUser.email || '',
            avatar: profile.avatar || fbUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            plan: userPlan,
            authMethod: fbUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
            isGuest: false,
            examDate: profile.examDate || null,
            targetScore: profile.targetScore || '7.5',
            weakPoints: profile.weakPoints || ['fluency'],
            onboardingDone: true,
            language: profile.language || undefined,
          };
          setUser(verifiedUser);
          localStorage.setItem('cishya_auth_user', JSON.stringify(verifiedUser));
          if (profile.language) {
            syncRemoteLanguage(profile.language);
          }

          const remoteProgress = await getUserProgressFromFirestore(fbUser.uid);
          if (remoteProgress && typeof remoteProgress.totalPracticed === 'number' && remoteProgress.totalPracticed > 0) {
            setPracticeStats({
              totalPracticed: remoteProgress.totalPracticed,
              latestBand: remoteProgress.latestBand ?? null,
              topicCounts: remoteProgress.topicCounts || {},
              history: Array.isArray(remoteProgress.history) ? remoteProgress.history : [],
              criteriaScores: remoteProgress.criteriaScores || { fc: null, lr: null, gra: null, pr: null }
            });
          } else {
            setPracticeStats(getStoredPracticeStats(fbUser.uid));
          }
        } catch (e) {
          console.warn('Auth state sync notice:', e);
        }
      } else {
        setEntitlements(null);
        setEntitlementsError(null);
        const cached = cleanLegacyStoredProfile();
        if (cached?.isGuest) {
          setUser(cached);
        } else {
          setUser(null);
          localStorage.removeItem('cishya_auth_user');
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Theme Management
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('cishya_app_theme') || 'liquid-glass';
  });

  useEffect(() => {
    // When on the landing page (main showcase page), use the dedicated midnight theme
    // When inside the platform, use the platform theme (liquid-glass)
    const activeTheme = viewMode === 'landing' ? 'midnight' : theme;
    document.documentElement.setAttribute('data-theme', activeTheme);
    localStorage.setItem('cishya_app_theme', theme);
  }, [theme, viewMode]);

  // Tab Navigation with directional swap animations
  const PLATFORM_TABS = [
    'home',
    'reading',
    'listening',
    'speaking',
    'writing',
    'mock-exam',
    'analytics',
    'parts',
    'part1',
    'master-stories',
    'part3',
    'speaking-studio',
    'shadowing',
    'notes',
    'arcade',
    'other',
    'games',
    'movies',
    'podcasts',
    'ai-partner'
  ];

  const [activeTab, setActiveTabState] = useState('home');
  const [activeSpeakingPart, setActiveSpeakingPart] = useState('part1');
  const [tabDirection, setTabDirection] = useState('right'); // 'right' | 'left'
  const [tabTransitionKey, setTabTransitionKey] = useState(0);

  const setActiveTab = (nextTab) => {
    if (nextTab === activeTab) return;
    if (nextTab === 'part1') setActiveSpeakingPart('part1');
    else if (nextTab === 'master-stories') setActiveSpeakingPart('part2');
    else if (nextTab === 'part3') setActiveSpeakingPart('part3');

    const currIdx = PLATFORM_TABS.indexOf(activeTab);
    const nextIdx = PLATFORM_TABS.indexOf(nextTab);
    const direction = (nextIdx !== -1 && currIdx !== -1 && nextIdx < currIdx) ? 'left' : 'right';
    setTabDirection(direction);
    setActiveTabState(nextTab);
    setTabTransitionKey(k => k + 1);
  };

  // Coordinate focus locks with companion for exam and practice drill isolation
  useEffect(() => {
    let release = null;
    if (activeTab === 'mock-exam') {
      release = focusLockManager.acquire('mock_exam', 'strictMock');
    } else if (activeTab === 'speaking-studio') {
      release = focusLockManager.acquire('speaking_studio', 'focusedPractice');
    } else if (survivalModalOpen) {
      release = focusLockManager.acquire('fluency_survival', 'focusedPractice');
    } else if (connectedSpeechModalOpen) {
      release = focusLockManager.acquire('connected_speech', 'focusedPractice');
    } else if (grammarCoachOpen) {
      release = focusLockManager.acquire('grammar_coach', 'focusedPractice');
    }
    return () => {
      if (release) release();
    };
  }, [activeTab, survivalModalOpen, connectedSpeechModalOpen, grammarCoachOpen]);

  // Speaking Studio Prompt State (null by default so user starts at Random Topic selector)
  const [currentPrompt, setCurrentPrompt] = useState(null);

  // Practice Statistics & Counters (persisted per authenticated user or guest)
  const [practiceStats, setPracticeStats] = useState(() => {
    const cachedUser = cleanLegacyStoredProfile();
    return getStoredPracticeStats(cachedUser?.uid);
  });

  useEffect(() => {
    const key = `cishya_practice_stats_${user?.uid || 'guest'}`;
    localStorage.setItem(key, JSON.stringify(practiceStats));
  }, [practiceStats, user?.uid]);

  // Notes Management (persisted)
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_saved_notes');
      return saved ? JSON.parse(saved) : INITIAL_NOTES;
    } catch (e) {
      return INITIAL_NOTES;
    }
  });

  useEffect(() => {
    localStorage.setItem('cishya_saved_notes', JSON.stringify(notes));
  }, [notes]);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2500);
  };

  // Sync to Firestore whenever stats or notes change
  useEffect(() => {
    if (user?.uid) {
      saveUserProgressToFirestore(user.uid, practiceStats, notes);
    }
  }, [practiceStats, notes, user?.uid]);

  // Auth & Funnel Handlers
  const handleLoginSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);
    setAuthModalOpen(false);

    // If logging in as guest, trigger video splash screen!
    if (authenticatedUser?.isGuest) {
      setShowSplash(true);
    }

    // If user has saved progress in Cloud Firestore, retrieve and merge it
    if (authenticatedUser?.uid) {
      fetchEntitlements(authenticatedUser.uid);
      const remoteProgress = await getUserProgressFromFirestore(authenticatedUser.uid);
      if (remoteProgress && typeof remoteProgress.totalPracticed === 'number' && remoteProgress.totalPracticed > 0) {
        setPracticeStats({
          totalPracticed: remoteProgress.totalPracticed,
          latestBand: remoteProgress.latestBand ?? null,
          topicCounts: remoteProgress.topicCounts || {},
          history: Array.isArray(remoteProgress.history) ? remoteProgress.history : [],
          criteriaScores: remoteProgress.criteriaScores || { fc: null, lr: null, gra: null, pr: null }
        });
      } else {
        setPracticeStats(getStoredPracticeStats(authenticatedUser.uid));
      }
    }

    if (authenticatedUser?.language) {
      syncRemoteLanguage(authenticatedUser.language);
    }

    showToast(`Welcome, ${authenticatedUser.nickname || authenticatedUser.name}!`);

    // Next step in funnel: if user has no chosen plan yet, immediately prompt to Choose Plan!
    if (!authenticatedUser?.plan) {
      setPlanGateTrigger(null);
      setPlanModalOpen(true);
    } else if (!authenticatedUser?.onboardingDone) {
      // Has plan but hasn't gone through onboarding (target score + exam date + diagnostic)
      setViewMode('app');
      localStorage.setItem('cishya_view_mode', 'app');
      setOnboardingOpen(true);
    } else {
      // Fully onboarded — take directly to platform
      setViewMode('app');
      localStorage.setItem('cishya_view_mode', 'app');
      // If first time logging into platform with created account, drop down the welcome screen!
      const tourKey = `cishya_welcome_tour_completed_${authenticatedUser.uid}`;
      if (localStorage.getItem(tourKey) !== 'true') {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('cishya-restart-welcome-tour'));
        }, 250);
      }
    }
  };

  const handleSelectPlan = (chosenPlanId) => {
    const validPlan = ['free', 'plus', 'pro'].includes(chosenPlanId) ? chosenPlanId : 'free';
    const updatedUser = {
      ...(user || {
        id: 'usr_' + Date.now(),
        name: 'Candidate',
        nickname: 'Candidate',
        email: '',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }),
      plan: validPlan
    };

    setUser(updatedUser);
    localStorage.setItem('cishya_auth_user', JSON.stringify(updatedUser));
    if (updatedUser.uid && !updatedUser.isGuest) {
      saveUserProfileToFirestore(updatedUser.uid, updatedUser);
    }

    // Refresh server-side entitlements for this candidate
    if (updatedUser.uid) {
      fetchEntitlements(updatedUser.uid);
    }

    // Advance into the platform
    setViewMode('app');
    localStorage.setItem('cishya_view_mode', 'app');

    if (!updatedUser.onboardingDone) {
      setTimeout(() => setOnboardingOpen(true), 350);
    }
  };

  const handleToggleViewMode = () => {
    const nextMode = viewMode === 'landing' ? 'app' : 'landing';
    setViewMode(nextMode);
    localStorage.setItem('cishya_view_mode', nextMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGetStartedFromLanding = () => {
    if (!user) {
      setAuthModalOpen(true);
    } else if (!user.plan) {
      setPlanModalOpen(true);
    } else {
      setViewMode('app');
      localStorage.setItem('cishya_view_mode', 'app');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateUser = (updatedUser) => {
    const { password: _p, ...cleanUser } = updatedUser;
    setUser(cleanUser);
    localStorage.setItem('cishya_auth_user', JSON.stringify(cleanUser));
    if (cleanUser?.language) {
      setLanguage(cleanUser.language);
    }
    if (cleanUser?.uid && !cleanUser.isGuest) {
      saveUserProfileToFirestore(cleanUser.uid, cleanUser);
    }
    showToast(cleanUser?.language === 'uz' ? 'Profil va sozlamalar muvaffaqiyatli saqlandi!' : 'Profile and preferences updated!');
  };

  const handleOnboardingComplete = (onboardingData) => {
    const { password: _p, ...cleanBase } = user || {};
    const updatedUser = { ...cleanBase, ...onboardingData };
    setUser(updatedUser);
    localStorage.setItem('cishya_auth_user', JSON.stringify(updatedUser));
    if (updatedUser?.uid && !updatedUser.isGuest) saveUserProfileToFirestore(updatedUser.uid, updatedUser);
    setOnboardingOpen(false);
    if (!onboardingData.skipDiagnostic) {
      setActiveTab('mock-exam');
    } else {
      setActiveTab('home');
    }
    setTimeout(() => regeneratePlan(), 100);
    const tourKey = `cishya_welcome_tour_completed_${updatedUser?.uid || 'guest'}`;
    if (localStorage.getItem(tourKey) !== 'true') {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('cishya-restart-welcome-tour'));
      }, 250);
    }
    showToast('Your personalized daily plan is ready!');
  };

  const handleLogout = async () => {
    const confirmMsg = language === 'uz' 
      ? 'Cishya IELTS platformasidan chiqishni xohlaysizmi?' 
      : 'Are you sure you want to log out of cishya ielts prep?';
    if (window.confirm(confirmMsg)) {
      try {
        await logoutUser();
      } catch (err) {
        console.warn('Logout notice:', err);
      }
      localStorage.removeItem('cishya_auth_user');
      setUser(null);
      setEntitlements(null);
      setProfileModalOpen(false);
      setViewMode('landing');
      localStorage.setItem('cishya_view_mode', 'landing');

      // Clear previous user's private notes and practice stats so they are never exposed across sessions
      setPracticeStats(EMPTY_PRACTICE_STATS);
      setNotes(INITIAL_NOTES);
      showToast(language === 'uz' ? 'Tizimdan muvaffaqiyatli chiqildi.' : 'Logged out successfully.');
    }
  };

  // Practice Handlers
  const handleIncrementTopicPractice = (topicId) => {
    setPracticeStats(prev => ({
      ...prev,
      totalPracticed: (prev.totalPracticed || 0) + 1,
      topicCounts: {
        ...prev.topicCounts,
        [topicId]: (prev.topicCounts?.[topicId] || 0) + 1
      }
    }));
    // Mark relevant daily plan tasks as done
    if (topicId === 'shadowing') markTaskDone('shadowing');
  };

  const handleSaveNote = (newNote) => {
    setNotes(prev => [newNote, ...prev]);
    showToast(`Saved to Golden Notes: "${newNote.text.slice(0, 24)}..."`);
  };

  const handleDeleteNote = (noteId) => {
    setNotes(prev => prev.filter(n => n.id !== noteId));
    showToast('Note removed.');
  };

  const handleLaunchSpeakingStudio = (promptData) => {
    setCurrentPrompt(promptData);
    setActiveTab('speaking-studio');
  };

  const handleSessionComplete = (evalResult) => {
    if (!evalResult) return;
    try {
      const rawBand = evalResult.overallBand ?? evalResult.provisionalBand ?? evalResult.band ?? null;
      const bandStr = rawBand != null ? String(rawBand) : null;
      const sessionHistoryEntry = {
        date: new Date().toISOString(),
        section: evalResult.section || evalResult.part || 'Speaking Practice',
        band: bandStr,
        wpm: evalResult.stats?.wpm || evalResult.stats?.speechRate || evalResult.wpm || null,
        criteria: evalResult.criteria ? {
          fc: evalResult.criteria.fc?.band ?? evalResult.criteria.fc?.score ?? evalResult.criteria.fc ?? null,
          lr: evalResult.criteria.lr?.band ?? evalResult.criteria.lr?.score ?? evalResult.criteria.lr ?? null,
          gra: evalResult.criteria.gra?.band ?? evalResult.criteria.gra?.score ?? evalResult.criteria.gra ?? null,
          pr: evalResult.criteria.pr?.band ?? evalResult.criteria.pr?.score ?? evalResult.criteria.pr ?? null,
        } : null
      };

      setPracticeStats(prev => {
        const nextHistory = [sessionHistoryEntry, ...(prev.history || [])].slice(0, 30);
        const nextCriteria = evalResult.criteria ? {
          fc: evalResult.criteria.fc?.band ?? evalResult.criteria.fc?.score ?? evalResult.criteria.fc ?? prev.criteriaScores?.fc ?? null,
          lr: evalResult.criteria.lr?.band ?? evalResult.criteria.lr?.score ?? evalResult.criteria.lr ?? prev.criteriaScores?.lr ?? null,
          gra: evalResult.criteria.gra?.band ?? evalResult.criteria.gra?.score ?? evalResult.criteria.gra ?? prev.criteriaScores?.gra ?? null,
          pr: evalResult.criteria.pr?.band ?? evalResult.criteria.pr?.score ?? evalResult.criteria.pr ?? prev.criteriaScores?.pr ?? null,
        } : (prev.criteriaScores || { fc: null, lr: null, gra: null, pr: null });

        return {
          ...prev,
          totalPracticed: (prev.totalPracticed || 0) + 1,
          latestBand: bandStr || prev.latestBand,
          criteriaScores: nextCriteria,
          history: nextHistory
        };
      });
      showToast(`Speaking evaluated! Estimated Score: Band ${bandStr != null ? bandStr : '—'}`);

      // AI Diagnostics — detect weak points and update plan only on assessable attempts
      if (evalResult.assessmentStatus !== 'cannot_assess' && evalResult.criteria) {
        updateFromMockScore(evalResult.criteria, user?.targetScore || '7.5');
        const weakPoints = detectWeakPointsFromMock(evalResult.criteria, user?.targetScore || '7.5');
        if (weakPoints.length > 0) {
          const diagNote = buildDiagnosticNote(evalResult, weakPoints);
          setNotes(prev => [diagNote, ...prev]);
        }
        if (evalResult.section?.toLowerCase().includes('mock') || evalResult.isMock) {
          markTaskDone('mock-exam');
          markMockDoneThisWeek();
        }
      }
      if (user?.uid) {
        fetchEntitlements(user.uid);
      }
      setTimeout(() => regeneratePlan(), 150);
    } catch (err) {
      console.warn('[App] Error in handleSessionComplete:', err);
    }
  };


  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', margin: 0, padding: 0 }}>
      {/* One-time Cinematic Video Splash Screen */}
      <SplashScreen 
        isOpen={showSplash} 
        onComplete={() => {
          setShowSplash(false);
          // For guests, after the intro video completes, drop down the welcome screen!
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('cishya-restart-welcome-tour'));
          }, 150);
        }} 
      />
      
      {/* Top Platform Navbar (Only rendered when inside the practice platform) */}
      {viewMode === 'app' && (
        <Navbar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabDirection={tabDirection}
          user={user}
          onOpenProfile={() => setProfileModalOpen(true)}
          practiceStats={practiceStats}
          notesCount={notes.length}
          onOpenInstallModal={() => setInstallModalOpen(true)}
          onOpenAIPartner={handleOpenAIPartner}
          onToggleLanding={handleToggleViewMode}
          onOpenPlans={() => {
            setPlanGateTrigger(null);
            setPlanModalOpen(true);
          }}
        />
      )}

      {/* Access Check Failed / Retry Banner */}
      {entitlementsError && (
        <div 
          role="alert"
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            borderBottom: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fca5a5',
            padding: '0.65rem 1rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            position: 'sticky',
            top: 0,
            zIndex: 999,
            backdropFilter: 'blur(10px)'
          }}
        >
          <span>⚠️ Plan access check failed. We could not verify your active subscription.</span>
          <button
            onClick={() => fetchEntitlements(user?.uid)}
            style={{
              background: 'rgba(239, 68, 68, 0.25)',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              color: '#fff',
              borderRadius: '0.35rem',
              padding: '0.2rem 0.65rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 2000,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid var(--accent-cyan)',
          borderRadius: '0.85rem',
          padding: '0.75rem 1.25rem',
          color: '#fff',
          fontSize: '0.85rem',
          fontWeight: 600,
          boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 20px var(--glow-color)',
          backdropFilter: 'blur(16px)',
          animation: 'fadeIn 0.25s ease-out'
        }}>
          ✨ {toastMessage}
        </div>
      )}

      {/* If viewMode is 'landing', showcase the full speaking feature website */}
      {viewMode === 'landing' ? (
        <LandingPage 
          user={user}
          onGetStarted={handleGetStartedFromLanding}
          onSelectPlan={(planId) => {
            if (!user) {
              setAuthModalOpen(true);
            } else {
              handleSelectPlan(planId);
            }
          }}
          onEnterPlatform={() => {
            setViewMode('app');
            localStorage.setItem('cishya_view_mode', 'app');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onLoginClick={() => setAuthModalOpen(true)}
        />
      ) : (
        <>
          {/* Main View Router with Kinetic Left/Right Swapping Animation */}
          <main style={{ flex: 1, overflowX: 'clip' }}>
            <div
              key={`${activeTab}_${tabTransitionKey}`}
              className={tabDirection === 'left' ? 'layout-swap-from-left' : 'layout-swap-from-right'}
              style={{ width: '100%', minHeight: '100%' }}
            >
              {activeTab === 'home' && (
              <HomeView 
                setActiveTab={setActiveTab}
                onOpenAIPartner={handleOpenAIPartner}
                onOpenVocabTransformer={() => handleOpenVocabTransformer()}
                onOpenScratchpad={() => handleOpenScratchpad()}
                onOpenCertificate={() => handleOpenCertificate()}
                onOpenPersona={() => handleOpenPersona()}
                onOpenSurvival={() => handleOpenSurvival()}
                onOpenConnectedSpeech={() => handleOpenConnectedSpeech()}
                onOpenGrammarCoach={() => setGrammarCoachOpen(true)}
                user={user}
                practiceStats={practiceStats}
                notesCount={notes.length}
                onShowToast={showToast}
                dailyPlan={dailyPlan}
                streak={streak}
                completedCount={completedCount}
                totalCount={totalCount}
                progressPct={progressPct}
                onMarkTaskDone={markTaskDone}
                onOpenFeatureLock={handleOpenFeatureLock}
              />
            )}

            {activeTab === 'reading' && (
              <ReadingView 
                user={user}
                onOpenPlans={handleOpenPlans}
                onOpenFeatureLock={handleOpenFeatureLock}
              />
            )}

            {activeTab === 'listening' && (
              <ListeningView 
                user={user}
                onOpenPlans={handleOpenPlans}
                onOpenFeatureLock={handleOpenFeatureLock}
              />
            )}

            {activeTab === 'writing' && (
              <WritingView 
                user={user}
                onOpenPlans={handleOpenPlans}
                onOpenFeatureLock={handleOpenFeatureLock}
              />
            )}

            {activeTab === 'mock-exam' && (
              <MockExamView 
                onSaveNote={handleSaveNote}
                user={user}
                onSessionComplete={handleSessionComplete}
                onOpenCertificate={handleOpenCertificate}
                onOpenPersona={() => handleOpenPersona()}
                activePersona={activePersona}
                onOpenPlans={() => handleOpenPlans('Full Mock Exam')}
                onOpenFeatureLock={handleOpenFeatureLock}
                entitlements={entitlements}
                onRefreshEntitlements={() => fetchEntitlements(user?.uid)}
              />
            )}

            {activeTab === 'analytics' && (
              <div>
                <StatsBanner 
                  user={user}
                  practiceStats={practiceStats}
                  onQuickLaunchStudio={() => setActiveTab('mock-exam')}
                  onOpenProfile={() => setProfileModalOpen(true)}
                  onOpenAIPartner={handleOpenAIPartner}
                />
                <AnalyticsView 
                  user={user}
                  practiceStats={practiceStats}
                  onLaunchMockExam={() => setActiveTab('mock-exam')}
                  onLaunchStudio={() => setActiveTab('speaking-studio')}
                  onOpenCertificate={() => handleOpenCertificate()}
                  onOpenPlans={handleOpenPlans}
                  onOpenFeatureLock={handleOpenFeatureLock}
                  onNavigateSkill={(tab) => setActiveTab(tab)}
                />
              </div>
            )}

            {['speaking', 'parts', 'part1', 'master-stories', 'part3', 'speaking-studio', 'shadowing'].includes(activeTab) && (
              <SpeakingView 
                initialSubTab={activeTab === 'speaking-studio' ? 'studio' : activeTab === 'shadowing' ? 'shadow' : 'parts'}
                activeSpeakingPart={activeSpeakingPart}
                onSelectPart={(p) => {
                  setActiveSpeakingPart(p);
                }}
                onSaveNote={handleSaveNote}
                onSessionComplete={handleSessionComplete}
                user={user}
                practiceStats={practiceStats}
                onIncrementTopicPractice={handleIncrementTopicPractice}
                onOpenScratchpad={handleOpenScratchpad}
                onOpenVocabTransformer={handleOpenVocabTransformer}
                onOpenSurvival={() => handleOpenSurvival()}
                onOpenConnectedSpeech={() => handleOpenConnectedSpeech()}
                onOpenPersona={() => handleOpenPersona()}
                activePersona={activePersona}
                entitlements={entitlements}
                onRefreshEntitlements={() => fetchEntitlements(user?.uid)}
                onOpenPlans={handleOpenPlans}
                onOpenFeatureLock={handleOpenFeatureLock}
                currentPrompt={currentPrompt}
                onLaunchSpeakingStudio={handleLaunchSpeakingStudio}
              />
            )}

            {activeTab === 'notes' && (
              <NotesView 
                notes={notes}
                onAddNote={handleSaveNote}
                onDeleteNote={handleDeleteNote}
                onOpenSurvival={handleOpenSurvival}
              />
            )}

            {(activeTab === 'other' || activeTab === 'arcade' || activeTab === 'games' || activeTab === 'movies' || activeTab === 'podcasts') && (
              <OtherHubView 
                initialCategory={activeTab === 'arcade' || activeTab === 'games' ? 'games' : activeTab === 'movies' ? 'movies' : activeTab === 'podcasts' ? 'podcasts' : null}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'ai-partner' && (
              <ArcadeView />
            )}
            </div>
          </main>
        </>
      )}

      {/* Footer (Only rendered when inside the practice platform; LandingPage has its own seamless footer) */}
      {viewMode === 'app' && (
        <footer style={{
          padding: '2rem 1rem',
          borderTop: '1px solid var(--glass-border)',
          background: 'rgba(5, 8, 16, 0.6)',
          backdropFilter: 'blur(16px)',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            <div style={{ fontWeight: 700, color: 'var(--text-sub)', marginBottom: '0.35rem', textTransform: 'lowercase' }}>
              cishya ielts prep · band 7.5+ speaking accelerator
            </div>
            <p>
              Full Mock Exam Room · Performance Analytics · 25 Part 1 Topics · 35+ Part 2 Cue Cards · 15 Part 3 Themes · Video Shadowing
            </p>
          </div>
        </footer>
      )}

      {/* Persistent Auth Modal */}
      <AuthModal 
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Feature Lock & Quota Explanation Modal */}
      <FeatureLockModal
        isOpen={featureLockModalOpen}
        onClose={() => setFeatureLockModalOpen(false)}
        feature={activeLockFeature}
        userPlan={user?.plan}
        entitlements={entitlements}
        onOpenPlans={(targetPlanId) => handleOpenPlans(null, targetPlanId)}
      />

      {/* Choose Plan Modal (Free, Plus, Pro) */}
      <PlanSelectionModal 
        isOpen={planModalOpen}
        onClose={() => {
          setPlanModalOpen(false);
          setHighlightPlanId(null);
        }}
        currentPlan={user?.plan || 'free'}
        user={user}
        onSelectPlan={handleSelectPlan}
        onShowToast={showToast}
        featureGateTrigger={planGateTrigger}
        highlightPlanId={highlightPlanId}
        entitlements={entitlements}
        onRefreshEntitlements={() => fetchEntitlements(user?.uid)}
      />

      {/* Profile & Settings Modal */}
      <ProfileModal 
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        onUpdateUser={handleUpdateUser}
        currentTheme={theme}
        onThemeChange={(newTheme) => setTheme(newTheme)}
        onLogout={handleLogout}
        onOpenPlans={() => {
          setPlanGateTrigger(null);
          setPlanModalOpen(true);
        }}
        onOpenAuth={() => {
          setProfileModalOpen(false);
          setAuthModalOpen(true);
        }}
      />

      {/* Android Install Modal */}
      <InstallAndroidModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        installPromptEvent={installPromptEvent}
      />

      {/* IELTS AI Practice Partner Modal (Up to 30 mins Live Dialogue) */}
      <AIPracticePartnerModal
        isOpen={aiPartnerModalOpen}
        onClose={() => {
          setAiPartnerModalOpen(false);
          if (activeTab === 'ai-partner') {
            setActiveTab('home');
          }
        }}
        onSaveNote={handleSaveNote}
        user={user}
        onSessionComplete={handleSessionComplete}
      />

      {/* Band 6.5 -> 8.5 Vocabulary Transformer Modal */}
      <VocabularyTransformerModal
        isOpen={vocabTransformerOpen}
        onClose={() => setVocabTransformerOpen(false)}
        initialText={vocabTransformerInitialText}
        onSaveNote={handleSaveNote}
        onShowToast={showToast}
      />

      {/* 1-Minute Part 2 Scratchpad & Spidergram Simulator */}
      <Part2ScratchpadModal
        isOpen={scratchpadModalOpen}
        onClose={() => setScratchpadModalOpen(false)}
        cueCard={scratchpadCueCard}
        onLaunchSpeakingStudio={handleLaunchSpeakingStudio}
        onSaveNote={handleSaveNote}
        onShowToast={showToast}
      />

      {/* Official IELTS Examiner Diagnostic Certificate / PDF Modal */}
      <DiagnosticCertificateModal
        isOpen={certificateModalOpen}
        onClose={() => setCertificateModalOpen(false)}
        user={user}
        mockScore={certificateMockScore}
        practiceStats={practiceStats}
        onShowToast={showToast}
        onOpenPlans={handleOpenPlans}
        onOpenFeatureLock={handleOpenFeatureLock}
      />

      {/* Examiner Persona Gauntlet Modal */}
      <ExaminerPersonaModal
        isOpen={personaModalOpen}
        onClose={() => setPersonaModalOpen(false)}
        activePersonaId={activePersona?.id || 'evelyn'}
        onSelectPersona={(p) => setActivePersona(p)}
        onShowToast={showToast}
        user={user}
        onOpenPlans={handleOpenPlans}
        onOpenFeatureLock={handleOpenFeatureLock}
      />

      {/* Sudden Death: 60-Second Fluency Survival Arcade Modal */}
      <FluencySurvivalModal
        isOpen={survivalModalOpen}
        onClose={() => setSurvivalModalOpen(false)}
        onSaveNote={handleSaveNote}
        onShowToast={showToast}
      />

      {/* Connected Speech & Native Linking Gym Modal */}
      <ConnectedSpeechGymModal
        isOpen={connectedSpeechModalOpen}
        onClose={() => setConnectedSpeechModalOpen(false)}
        onSaveNote={handleSaveNote}
        onShowToast={showToast}
      />

      {/* Onboarding Modal — target band + exam date + diagnostic prompt */}
      <OnboardingModal
        isOpen={onboardingOpen}
        onComplete={handleOnboardingComplete}
      />

      {/* Grammar Coach Modal — AI-powered grammar trainer */}
      <GrammarCoachModal
        isOpen={grammarCoachOpen}
        onClose={() => setGrammarCoachOpen(false)}
        onSaveNote={handleSaveNote}
        onShowToast={showToast}
        diagnostics={diagnostics}
      />

      {/* Companion First Welcome Introduction & Navigation Tour */}
      {viewMode === 'app' && (
        <CompanionWelcomeTour 
          onNavigateTab={(tab) => setActiveTab(tab)} 
          user={user}
          isSplashActive={showSplash}
        />
      )}

      {/* Cishya Companion Mascot & Assistant */}
      {viewMode === 'app' && (
        <CishyaCompanionHost onNavigateTab={(tab) => setActiveTab(tab)} />
      )}

      {/* Native Mobile Bottom Navigation Bar (Telegram / Android Style) */}
      {viewMode === 'app' && (
        <BottomNav 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenProfile={() => setProfileModalOpen(true)}
          user={user}
        />
      )}

    </div>
  );
}
