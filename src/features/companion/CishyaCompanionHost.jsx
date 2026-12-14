/**
 * src/features/companion/CishyaCompanionHost.jsx
 * Movable character host for Cishya Companion.
 * 
 * Implements:
 * - Pointer capture drag with 6px mouse threshold & 250ms touch hold.
 * - Soft edge snapping and persistent viewport-safe coordinate storage.
 * - Restrained grounding shadow, gentle breathing idle loop.
 * - Proactive bubbles with deterministic daily limits & dismiss suppression.
 * - Edge-tab retraction during focused practice & strict mock exams.
 * - Technical help modal integration during focus mode.
 * - Full accessibility: keyboard triggers, reduced motion support, screen-reader semantics.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { COMPANION_CONFIG, FEATURE_CISHYA_COMPANION } from './companionConfig';
import { COMPANION_POSES, STATE_POSE_MAP, preloadCompanionAssets } from './companionAssets';
import { useFocusPolicy } from './focusLock';
import { useTranslation } from '../../context/LanguageContext';
import CishyaCompanionPanel from './CishyaCompanionPanel';
import TechnicalHelpModal from './TechnicalHelpModal';
import Cishya3DCharacter from './Cishya3DCharacter';
import { Shield, HelpCircle, X } from 'lucide-react';

const CHATTER_KEYS = [
  'companion.chatter1',
  'companion.chatter2',
  'companion.chatter3',
  'companion.chatter4',
  'companion.chatter5'
];

export default function CishyaCompanionHost({ onNavigateTab }) {
  const { t, language } = useTranslation();
  const focusPolicy = useFocusPolicy(); // 'normal' | 'focusedPractice' | 'strictMock' | 'blockedByCriticalOverlay'

  // Preferences & Persisted States
  const [sizePreference, setSizePreference] = useState(() => {
    try {
      return localStorage.getItem(COMPANION_CONFIG.storageKeys.size) || 'normal';
    } catch (e) {
      return 'normal';
    }
  });

  const [isMotionPaused, setIsMotionPaused] = useState(() => {
    try {
      return localStorage.getItem(COMPANION_CONFIG.storageKeys.pausedMotion) === 'true';
    } catch (e) {
      return false;
    }
  });

  const [isProactiveAllowed, setIsProactiveAllowed] = useState(() => {
    try {
      return localStorage.getItem(COMPANION_CONFIG.storageKeys.proactiveAllowed) !== 'false';
    } catch (e) {
      return true;
    }
  });

  const [isHiddenByUser, setIsHiddenByUser] = useState(() => {
    try {
      return localStorage.getItem(COMPANION_CONFIG.storageKeys.hiddenByUser) === 'true';
    } catch (e) {
      return false;
    }
  });

  // UI & Interaction States
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [panelInitialTab, setPanelInitialTab] = useState('welcome');
  const [isTechHelpOpen, setIsTechHelpOpen] = useState(false);
  const [currentPoseKey, setCurrentPoseKey] = useState('excited');
  const [isHovered, setIsHovered] = useState(false);
  const [pointerCoords, setPointerCoords] = useState({ x: 0, y: 0 });
  const [isClickCelebrating, setIsClickCelebrating] = useState(false);
  const [justClosedPanel, setJustClosedPanel] = useState(false);
  const prevPanelOpenRef = useRef(false);
  const [cycleIndex, setCycleIndex] = useState(0);

  // Track panel close transition to trigger bouncy reappear animation
  useEffect(() => {
    if (prevPanelOpenRef.current && !isPanelOpen) {
      setJustClosedPanel(true);
      const timer = setTimeout(() => {
        setJustClosedPanel(false);
      }, 500);
      return () => clearTimeout(timer);
    }
    prevPanelOpenRef.current = isPanelOpen;
  }, [isPanelOpen]);

  // Proactive Bubble & 1-3 Minute Chatter States
  const [bubbleText, setBubbleText] = useState(null);
  const [currentChatterKey, setCurrentChatterKey] = useState(null);
  const bubbleTimerRef = useRef(null);
  const chatterTimerRef = useRef(null);
  const chatterIndexRef = useRef(0);

  // Dynamic 1-3 minute interval generator (60,000ms to 180,000ms)
  const getRandomChatterDelay = useCallback(() => {
    const min = COMPANION_CONFIG.chatter?.minIntervalMs || 60000;
    const max = COMPANION_CONFIG.chatter?.maxIntervalMs || 180000;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }, []);

  // Viewport & Mobile Detection
  const [isMobile, setIsMobile] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  });

  // Position State (Coordinates from top-left)
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const positionInitializedRef = useRef(false);

  // Drag Gesture Ref Storage
  const dragRef = useRef({
    isDragging: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    initialPosX: 0,
    initialPosY: 0,
    hasMovedPastThreshold: false,
    touchHoldTimer: null,
    touchModeEngaged: false
  });

  const hostRef = useRef(null);

  // 1. Check Feature Flag
  if (!FEATURE_CISHYA_COMPANION || isHiddenByUser) {
    return null;
  }

  // 2. Preload Poses
  useEffect(() => {
    preloadCompanionAssets();
  }, []);

  // 3. Size Constants Resolution
  const scaleMultiplier = COMPANION_CONFIG.scales[sizePreference] || 1.0;
  const cfg = isMobile ? COMPANION_CONFIG.mobile : COMPANION_CONFIG.desktop;
  const footWidth = Math.round(cfg.footprintWidth * scaleMultiplier);
  const footHeight = Math.round(cfg.footprintHeight * scaleMultiplier);
  const charHeight = Math.round(cfg.characterHeight * scaleMultiplier);
  const charRenderSize = Math.max(charHeight, footWidth - 8);

  // 4. Viewport Clamping Utility
  const clampCoordinates = useCallback((x, y, w, h) => {
    if (typeof window === 'undefined') return { x, y };

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bottomNavPad = isMobile ? cfg.bottomNavOffset : 0;
    const margin = cfg.defaultMargin;

    const minX = margin;
    const maxX = Math.max(margin, vw - w - margin);
    const minY = 64; // clearance below fixed top navbar
    const maxY = Math.max(minY, vh - h - margin - bottomNavPad);

    return {
      x: Math.round(Math.max(minX, Math.min(maxX, x))),
      y: Math.round(Math.max(minY, Math.min(maxY, y)))
    };
  }, [isMobile, cfg]);

  // 5. Initial Position Recovery
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      // Re-clamp position
      setPosition(prev => {
        const currentCfg = mobile ? COMPANION_CONFIG.mobile : COMPANION_CONFIG.desktop;
        const currentScale = COMPANION_CONFIG.scales[sizePreference] || 1.0;
        const w = Math.round(currentCfg.footprintWidth * currentScale);
        const h = Math.round(currentCfg.footprintHeight * currentScale);
        return clampCoordinates(prev.x, prev.y, w, h);
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Load saved position
    const storageKey = isMobile ? COMPANION_CONFIG.storageKeys.positionMobile : COMPANION_CONFIG.storageKeys.positionDesktop;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const clamped = clampCoordinates(parsed.x, parsed.y, footWidth, footHeight);
        setPosition(clamped);
        positionInitializedRef.current = true;
      }
    } catch (e) {}

    // Fallback default bottom-right placement
    if (!positionInitializedRef.current) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bottomNavPad = isMobile ? cfg.bottomNavOffset : 0;
      const defaultX = vw - footWidth - cfg.defaultMargin;
      const defaultY = vh - footHeight - cfg.defaultMargin - bottomNavPad;
      const clamped = clampCoordinates(defaultX, defaultY, footWidth, footHeight);
      setPosition(clamped);
      positionInitializedRef.current = true;
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isMobile, sizePreference, clampCoordinates, cfg, footWidth, footHeight]);

  // 6. Persist Position on Change
  const persistPosition = useCallback((pos) => {
    const storageKey = isMobile ? COMPANION_CONFIG.storageKeys.positionMobile : COMPANION_CONFIG.storageKeys.positionDesktop;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pos));
    } catch (e) {}
  }, [isMobile]);

  // 15-second behavior animation rotation cycle
  useEffect(() => {
    if (isMotionPaused || isPanelOpen) return;

    const timer = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % (COMPANION_CONFIG.idle.behaviours.length || 1));
    }, COMPANION_CONFIG.idle.cycleIntervalMs || 15000);

    return () => clearInterval(timer);
  }, [isMotionPaused, isPanelOpen]);

  // Global pointer move listener for realistic 3D eye and gaze tracking
  useEffect(() => {
    const handleWindowPointerMove = (e) => {
      setPointerCoords({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
    };
  }, []);

  // 7. Dynamic 1-3 Minute Companion Chatter Scheduling (Bilingual: EN / UZ)
  useEffect(() => {
    if (!isProactiveAllowed || focusPolicy !== 'normal' || isPanelOpen) {
      setBubbleText(null);
      setCurrentChatterKey(null);
      if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      return;
    }

    const showChatterBubble = () => {
      // Guard check before displaying bubble
      if (
        typeof document !== 'undefined' &&
        (document.visibilityState !== 'visible' ||
          focusPolicy !== 'normal' ||
          isPanelOpen ||
          !isProactiveAllowed)
      ) {
        // Retry when user is back on active normal tab
        const retryDelay = COMPANION_CONFIG.chatter?.minIntervalMs || 60000;
        if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);
        chatterTimerRef.current = setTimeout(showChatterBubble, retryDelay);
        return;
      }

      // Rotate through phrases
      const nextKey = CHATTER_KEYS[chatterIndexRef.current % CHATTER_KEYS.length];
      chatterIndexRef.current = (chatterIndexRef.current + 1) % CHATTER_KEYS.length;

      setCurrentChatterKey(nextKey);
      const fallbackText = language === 'uz' ? 'Heyy... qalesiz? Yordam kerakmi?' : 'Heeey... how are you? Need help?';
      setBubbleText(t(nextKey) || fallbackText);
      setCurrentPoseKey('excited');

      // Auto-dismiss bubble after bubbleDurationMs (7s)
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = setTimeout(() => {
        setBubbleText(null);
        setCurrentChatterKey(null);
        setCurrentPoseKey('excited');

        // Schedule next sentence in 1-3 minutes
        const nextDelay = getRandomChatterDelay();
        if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);
        chatterTimerRef.current = setTimeout(showChatterBubble, nextDelay);
      }, COMPANION_CONFIG.chatter?.bubbleDurationMs || 7000);
    };

    // First greeting: initialDelayMs (15s), then 1-3 minutes thereafter
    const initialDelay = COMPANION_CONFIG.chatter?.initialDelayMs || 15000;
    if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);
    chatterTimerRef.current = setTimeout(showChatterBubble, initialDelay);

    return () => {
      if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, [isProactiveAllowed, focusPolicy, isPanelOpen, t, language, getRandomChatterDelay]);

  // Synchronize bubble text immediately if the user toggles interface language while bubble is active
  useEffect(() => {
    if (currentChatterKey) {
      const fallbackText = language === 'uz' ? 'Heyy... qalesiz? Yordam kerakmi?' : 'Heeey... how are you? Need help?';
      setBubbleText(t(currentChatterKey) || fallbackText);
    }
  }, [language, currentChatterKey, t]);

  // 8. Handle Bubble Dismissal (Schedules next prompt in 1-3 minutes)
  const handleDismissBubble = (e) => {
    e?.stopPropagation();
    setBubbleText(null);
    setCurrentChatterKey(null);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    if (chatterTimerRef.current) clearTimeout(chatterTimerRef.current);

    // Schedule next sentence in 1-3 minutes
    const nextDelay = getRandomChatterDelay();
    chatterTimerRef.current = setTimeout(() => {
      if (
        typeof document !== 'undefined' &&
        (document.visibilityState !== 'visible' ||
          focusPolicy !== 'normal' ||
          isPanelOpen ||
          !isProactiveAllowed)
      ) return;

      const nextKey = CHATTER_KEYS[chatterIndexRef.current % CHATTER_KEYS.length];
      chatterIndexRef.current = (chatterIndexRef.current + 1) % CHATTER_KEYS.length;
      setCurrentChatterKey(nextKey);
      const fallbackText = language === 'uz' ? 'Heyy... qalesiz? Yordam kerakmi?' : 'Heeey... how are you? Need help?';
      setBubbleText(t(nextKey) || fallbackText);
      setCurrentPoseKey('excited');

      bubbleTimerRef.current = setTimeout(() => {
        setBubbleText(null);
        setCurrentChatterKey(null);
      }, COMPANION_CONFIG.chatter?.bubbleDurationMs || 7000);
    }, nextDelay);
  };

  // 9. Pointer Capture Drag Handling
  const handlePointerDown = (e) => {
    // Only primary button
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const drag = dragRef.current;
    drag.pointerId = e.pointerId;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.initialPosX = position.x;
    drag.initialPosY = position.y;
    drag.hasMovedPastThreshold = false;
    drag.isDragging = false;

    if (e.pointerType === 'touch') {
      // Touch requires 250ms hold to activate move mode
      drag.touchModeEngaged = false;
      drag.touchHoldTimer = setTimeout(() => {
        drag.touchModeEngaged = true;
        drag.isDragging = true;
        try {
          e.target.setPointerCapture(e.pointerId);
        } catch (err) {}
      }, COMPANION_CONFIG.drag.touchHoldDurationMs);
    } else {
      // Mouse starts tracking immediately
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Cancel touch hold timer if moved early
    if (e.pointerType === 'touch' && !drag.touchModeEngaged) {
      if (dist > 8) {
        if (drag.touchHoldTimer) clearTimeout(drag.touchHoldTimer);
      }
      return;
    }

    // Check threshold
    if (!drag.isDragging && dist > COMPANION_CONFIG.drag.mouseMoveThreshold) {
      drag.isDragging = true;
      drag.hasMovedPastThreshold = true;
    }

    if (drag.isDragging) {
      const newX = drag.initialPosX + dx;
      const newY = drag.initialPosY + dy;
      const clamped = clampCoordinates(newX, newY, footWidth, footHeight);
      setPosition(clamped);
    }
  };

  const handlePointerUp = (e) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;

    if (drag.touchHoldTimer) clearTimeout(drag.touchHoldTimer);

    try {
      e.target.releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (drag.isDragging && drag.hasMovedPastThreshold) {
      // Completed drag: soft edge snap if within 24px of screen edges
      const vw = window.innerWidth;
      let finalX = position.x;
      if (finalX < COMPANION_CONFIG.drag.edgeSnapThreshold) {
        finalX = cfg.defaultMargin;
      } else if (vw - (finalX + footWidth) < COMPANION_CONFIG.drag.edgeSnapThreshold) {
        finalX = vw - footWidth - cfg.defaultMargin;
      }

      const finalPos = clampCoordinates(finalX, position.y, footWidth, footHeight);
      setPosition(finalPos);
      persistPosition(finalPos);
    } else {
      // Short tap / click: OPEN PANEL (never triggers after a drag)
      handleOpenPanel();
    }

    drag.isDragging = false;
    drag.hasMovedPastThreshold = false;
    drag.pointerId = null;
    drag.touchModeEngaged = false;
  };

  const handlePointerCancel = (e) => {
    const drag = dragRef.current;
    if (drag.touchHoldTimer) clearTimeout(drag.touchHoldTimer);
    try {
      e.target.releasePointerCapture(e.pointerId);
    } catch (err) {}
    drag.isDragging = false;
    drag.hasMovedPastThreshold = false;
    drag.pointerId = null;
    drag.touchModeEngaged = false;
  };

  // 10. Open Main Panel with Joyful 3D Reaction
  const handleOpenPanel = (tab = 'welcome') => {
    setIsClickCelebrating(true);
    setTimeout(() => {
      setPanelInitialTab(tab);
      setIsPanelOpen(true);
      setBubbleText(null);
      setCurrentChatterKey(null);
      setIsClickCelebrating(false);
    }, 280);
  };

  // 11. Settings Actions
  const handleUpdateSize = (newSize) => {
    setSizePreference(newSize);
    try {
      localStorage.setItem(COMPANION_CONFIG.storageKeys.size, newSize);
    } catch (e) {}
  };

  const handleToggleMotion = () => {
    setIsMotionPaused(prev => {
      const next = !prev;
      try {
        localStorage.setItem(COMPANION_CONFIG.storageKeys.pausedMotion, String(next));
      } catch (e) {}
      return next;
    });
  };

  const handleToggleProactive = () => {
    setIsProactiveAllowed(prev => {
      const next = !prev;
      try {
        localStorage.setItem(COMPANION_CONFIG.storageKeys.proactiveAllowed, String(next));
      } catch (e) {}
      return next;
    });
  };

  const handleResetPosition = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bottomNavPad = isMobile ? cfg.bottomNavOffset : 0;
    const defaultX = vw - footWidth - cfg.defaultMargin;
    const defaultY = vh - footHeight - cfg.defaultMargin - bottomNavPad;
    const clamped = clampCoordinates(defaultX, defaultY, footWidth, footHeight);
    setPosition(clamped);
    persistPosition(clamped);
  };

  const handleMoveToCorner = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bottomNavPad = isMobile ? cfg.bottomNavOffset : 0;
    // Snap to closest corner
    const toRight = position.x > vw / 2;
    const toBottom = position.y > vh / 2;
    const targetX = toRight ? vw - footWidth - cfg.defaultMargin : cfg.defaultMargin;
    const targetY = toBottom ? vh - footHeight - cfg.defaultMargin - bottomNavPad : 68;
    const clamped = clampCoordinates(targetX, targetY, footWidth, footHeight);
    setPosition(clamped);
    persistPosition(clamped);
  };

  const handleHideCompanion = () => {
    setIsHiddenByUser(true);
    setIsPanelOpen(false);
    try {
      localStorage.setItem(COMPANION_CONFIG.storageKeys.hiddenByUser, 'true');
    } catch (e) {}
  };

  // 12. FOCUS MODE RETRACTION (Section 7)
  if (focusPolicy === 'blockedByCriticalOverlay') {
    return null;
  }

  // When in focusedPractice or strictMock: companion retracts to nearest edge as a quiet 44x48px tab
  const isFocusMode = focusPolicy === 'focusedPractice' || focusPolicy === 'strictMock';

  if (isFocusMode) {
    const isDockedOnRight = position.x > (typeof window !== 'undefined' ? window.innerWidth / 2 : 500);

    return (
      <>
        {/* Retracted edge tab */}
        <div
          role="button"
          tabIndex={0}
          aria-label={t('companion.technicalHelp') || 'Technical Help'}
          onClick={() => setIsTechHelpOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsTechHelpOpen(true); }}
          style={{
            position: 'fixed',
            top: `${Math.max(80, Math.min(position.y, (typeof window !== 'undefined' ? window.innerHeight : 600) - 100))}px`,
            [isDockedOnRight ? 'right' : 'left']: 0,
            zIndex: 9000,
            width: '46px',
            height: '50px',
            borderTopLeftRadius: isDockedOnRight ? '12px' : 0,
            borderBottomLeftRadius: isDockedOnRight ? '12px' : 0,
            borderTopRightRadius: isDockedOnRight ? 0 : '12px',
            borderBottomRightRadius: isDockedOnRight ? 0 : '12px',
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderRight: isDockedOnRight ? 'none' : '1px solid rgba(56, 189, 248, 0.35)',
            borderLeft: isDockedOnRight ? '1px solid rgba(56, 189, 248, 0.35)' : 'none',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: '2px',
            userSelect: 'none',
            backdropFilter: 'blur(8px)',
            transition: 'transform 0.15s ease'
          }}
          title={t('companion.technicalHelp') || 'Technical Help'}
        >
          <img
            src={COMPANION_POSES.excited}
            alt="Cishya"
            style={{ width: '28px', height: '28px', objectFit: 'contain' }}
          />
          <span style={{ fontSize: '0.58rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
            HELP
          </span>
        </div>

        {/* Minimal text-only Technical Help Modal */}
        <TechnicalHelpModal
          isOpen={isTechHelpOpen}
          onClose={() => setIsTechHelpOpen(false)}
          policy={focusPolicy}
        />
      </>
    );
  }

  // 13. NORMAL MODE: MOVABLE CHARACTER WIDGET
  const activePoseSrc = COMPANION_POSES[currentPoseKey] || COMPANION_POSES.excited;

  // Determine active 3D character expression/state for MascotController (cycles every 15s)
  const idleBehaviours = COMPANION_CONFIG.idle.behaviours || ['Idle'];
  const cyclingBehaviour = idleBehaviours[cycleIndex % idleBehaviours.length] || 'Idle';
  let character3DState = cyclingBehaviour;

  if (dragRef.current.isDragging) {
    character3DState = 'walking';
  } else if (isClickCelebrating) {
    character3DState = 'jump';
  } else if (isHovered) {
    character3DState = 'curious';
  }

  // Determine bubble flip (top vs bottom, left vs right)
  const isNearTop = position.y < 160;
  const isNearRight = position.x > (typeof window !== 'undefined' ? window.innerWidth - 300 : 700);

  return (
    <>
      {/* Floating companion animations */}
      <style>{`
        @keyframes companionPressRipple {
          0% {
            transform: scale(0.3);
            opacity: 1;
            box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.95), 0 0 22px rgba(56, 189, 248, 0.85);
          }
          100% {
            transform: scale(2.3);
            opacity: 0;
            box-shadow: 0 0 0 8px rgba(56, 189, 248, 0), 0 0 45px rgba(56, 189, 248, 0);
          }
        }

        @keyframes companionReappearBounce {
          0% {
            opacity: 0;
            transform: scale(0.35) translateY(24px);
            filter: blur(8px);
          }
          60% {
            opacity: 1;
            transform: scale(1.12) translateY(-6px);
            filter: blur(0px);
          }
          82% {
            transform: scale(0.96) translateY(2px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>

      {/* Floating character is hidden while the main panel is open (character shown in panel header) */}
      {!isPanelOpen && (
        <div
          ref={hostRef}
          role="button"
          tabIndex={0}
          aria-label="Cishya Platform Companion"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onMouseEnter={() => {
            setIsHovered(true);
            setCurrentPoseKey('curious');
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setCurrentPoseKey('excited');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleOpenPanel();
            }
          }}
          style={{
            position: 'fixed',
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: `${footWidth}px`,
            height: `${footHeight}px`,
            zIndex: 9000,
            touchAction: 'none',
            userSelect: 'none',
            cursor: dragRef.current.isDragging ? 'grabbing' : 'grab',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            outline: 'none',
            transition: dragRef.current.isDragging ? 'none' : 'box-shadow 0.2s ease',
            animation: justClosedPanel ? 'companionReappearBounce 0.45s cubic-bezier(0.34, 1.45, 0.64, 1) forwards' : 'none'
          }}
        >
          {/* Proactive Speech Bubble */}
          {bubbleText && (
            <div
              style={{
                position: 'absolute',
                [isNearTop ? 'top' : 'bottom']: `${footHeight - 8}px`,
                [isNearRight ? 'right' : 'left']: '50%',
                transform: isNearRight ? 'translateX(20%)' : 'translateX(-50%)',
                maxWidth: `${COMPANION_CONFIG.proactive.bubbleMaxWidth}px`,
                width: 'max-content',
                padding: '0.6rem 0.85rem',
                borderRadius: '1rem',
                background: 'rgba(15, 23, 42, 0.96)',
                border: '1.5px solid var(--accent-cyan)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.6), 0 0 15px rgba(56, 189, 248, 0.35)',
                color: '#fff',
                fontSize: '0.78rem',
                fontWeight: 600,
                lineHeight: 1.4,
                zIndex: 9002,
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                pointerEvents: 'auto',
                animation: 'fadeIn 0.2s ease-out'
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenPanel();
              }}
            >
              <span>{bubbleText}</span>
              <button
                type="button"
                onClick={handleDismissBubble}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '0.15rem',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title={t('common.close') || 'Dismiss'}
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Real-Time 3D Animated Character with MascotController Locomotion & Behaviors */}
          <div
            style={{
              position: 'relative',
              width: `${charRenderSize}px`,
              height: `${charRenderSize}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: isClickCelebrating
                ? 'drop-shadow(0 0 24px rgba(56, 189, 248, 0.85))'
                : isHovered
                ? 'drop-shadow(0 0 16px rgba(56, 189, 248, 0.45))'
                : 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.2))',
              transition: 'filter 0.2s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform: isClickCelebrating
                ? 'scale(1.18) translateY(-10px)'
                : isHovered
                ? 'scale(1.04)'
                : 'scale(1.0)'
            }}
          >
            {/* Click Ripple Energy Burst */}
            {isClickCelebrating && (
              <div
                style={{
                  position: 'absolute',
                  inset: '-12px',
                  borderRadius: '50%',
                  border: '2.5px solid rgba(56, 189, 248, 0.95)',
                  boxShadow: '0 0 25px rgba(56, 189, 248, 0.85), inset 0 0 15px rgba(56, 189, 248, 0.55)',
                  animation: 'companionPressRipple 0.32s ease-out forwards',
                  pointerEvents: 'none'
                }}
              />
            )}
            <Cishya3DCharacter
              width={charRenderSize}
              height={charRenderSize}
              state={character3DState}
              isDragging={dragRef.current.isDragging}
              isMotionPaused={isMotionPaused}
              pointerCoords={pointerCoords}
            />
          </div>
        </div>
      )}

      {/* Main Sliding Panel / Bottom Sheet */}
      <CishyaCompanionPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        initialTab={panelInitialTab}
        anchorPosition={position}
        isMobile={isMobile}
        companionSize={sizePreference}
        onUpdateSize={handleUpdateSize}
        isMotionPaused={isMotionPaused}
        onToggleMotion={handleToggleMotion}
        isProactiveAllowed={isProactiveAllowed}
        onToggleProactive={handleToggleProactive}
        onResetPosition={handleResetPosition}
        onMoveToCorner={handleMoveToCorner}
        onHideCompanion={handleHideCompanion}
        onNavigateTab={onNavigateTab}
      />
    </>
  );
}
