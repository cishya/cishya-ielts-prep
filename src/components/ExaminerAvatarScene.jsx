import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ExaminerAvatar } from '../examiner/avatar';
import { rocketConfig } from '../examiner/rocketbox';
import { findPersona } from '../examiner/personas';
import { appearanceConfig } from '../examiner/appearance';
import { Sparkles, Camera, Eye, AlertCircle, RefreshCw, Volume2, Mic, Pause } from 'lucide-react';

/**
 * ExaminerAvatarScene.jsx
 *
 * Integrates the IELTS Examiner 3D prototype (Dr. Evelyn Reed) and still portrait art references
 * (Marcus Vance, Chloe Jenkins, Alistair Campbell) into the React app.
 *
 * Guarantees:
 * - Proper Three.js WebGL lifecycle: unmount/StrictMode disposal, event cleanup, no memory leaks.
 * - Evelyn: Real rigged 3D avatar with Rocketbox facial controls & soft studio lighting.
 * - Marcus, Chloe, Alistair: High-fidelity still portrait art references with behavioral profiles.
 * - Graceful fallback: If WebGL fails, model fails, or user disables 3D, cleanly displays portrait.
 * - Connects to actual session events: speaking, listening, preparing, idle.
 */
export default function ExaminerAvatarScene({
  personaId = 'evelyn',
  state = 'idle', // 'idle' | 'speaking' | 'listening' | 'preparing'
  view = 'interview', // 'interview' | 'closeup'
  appearanceMode = 'enhanced', // 'enhanced' | 'baseline'
  reducedMotion = false,
  audioElement = null,
  visemeCues = null,
  force2DFallback = false,
  showControls = false,
  onViewChange = null,
  onAppearanceChange = null,
  aspectRatio = '16/9',
  maxHeight = '480px',
  customTitle = null,
  onStatusChange = null,
  onError = null,
  overlayFooter = null,
  children = null,
  isFullscreen = false,
  enableAnxietySimulator = true,
  onAnxietyCueChange = null,
}) {
  const containerRef = useRef(null);
  const avatarInstanceRef = useRef(null);
  const [loadStatus, setLoadStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error' | 'fallback'
  const [statusMessage, setStatusMessage] = useState('');
  const [internalView, setInternalView] = useState(view);
  const [internalAppearance, setInternalAppearance] = useState(appearanceMode);
  const [anxietyActive, setAnxietyActive] = useState(enableAnxietySimulator);
  const [currentAnxietyCue, setCurrentAnxietyCue] = useState(null);

  const persona = findPersona(personaId);
  const isEvelyn = persona?.id === 'evelyn';
  const shouldUse3D = isEvelyn && !force2DFallback;

  // Sync props to internal state
  useEffect(() => {
    setInternalView(view);
  }, [view]);

  useEffect(() => {
    setInternalAppearance(appearanceMode);
  }, [appearanceMode]);

  useEffect(() => {
    setAnxietyActive(enableAnxietySimulator);
  }, [enableAnxietySimulator]);

  useEffect(() => {
    if (avatarInstanceRef.current) {
      avatarInstanceRef.current.setAnxietySimulator(anxietyActive);
    }
  }, [anxietyActive]);

  const updateStatus = useCallback((msg) => {
    setStatusMessage(msg);
    if (onStatusChange) onStatusChange(msg);
  }, [onStatusChange]);

  // Handle 3D Avatar Lifecycle
  useEffect(() => {
    if (!shouldUse3D) {
      // Release any existing avatar when switching to 2D
      if (avatarInstanceRef.current) {
        avatarInstanceRef.current.dispose();
        avatarInstanceRef.current = null;
      }
      setLoadStatus('fallback');
      updateStatus(`${persona.name} · Still portrait art reference`);
      return;
    }

    const host = containerRef.current;
    if (!host) return;

    let isCancelled = false;
    setLoadStatus('loading');
    updateStatus('Loading 3D Evelyn prototype asset…');

    // Clean up previous avatar if any
    if (avatarInstanceRef.current) {
      avatarInstanceRef.current.dispose();
      avatarInstanceRef.current = null;
    }

    let avatar = null;
    try {
      avatar = new ExaminerAvatar(host, {
        persona,
        reducedMotion,
        enableAnxietySimulator: anxietyActive,
        onAnxietyCue: (cue) => {
          if (!isCancelled) {
            setCurrentAnxietyCue(cue);
            if (onAnxietyCueChange) onAnxietyCueChange(cue);
          }
        },
        onStatus: (statusText) => {
          if (!isCancelled) {
            updateStatus(statusText);
          }
        },
      });

      avatarInstanceRef.current = avatar;

      // Load 3D model
      avatar.load('rocketbox:prototype', rocketConfig)
        .then(() => {
          if (isCancelled || !avatarInstanceRef.current) {
            avatar?.dispose();
            return;
          }
          avatar.setAppearance(internalAppearance);
          avatar.setView(internalView === 'closeup');
          avatar.setState(state);
          setLoadStatus('ready');
          updateStatus('3D character loaded · Ready for practice');
        })
        .catch((err) => {
          console.warn('[ExaminerAvatarScene] 3D Model load error:', err);
          if (!isCancelled) {
            setLoadStatus('error');
            updateStatus(`Could not load 3D asset (${err.message}). Using portrait fallback.`);
            if (onError) onError(err);
          }
        });
    } catch (err) {
      console.warn('[ExaminerAvatarScene] WebGL initialization error:', err);
      setLoadStatus('error');
      updateStatus(`WebGL error: ${err.message}. Using portrait fallback.`);
      if (onError) onError(err);
    }

    return () => {
      isCancelled = true;
      if (avatarInstanceRef.current) {
        avatarInstanceRef.current.dispose();
        avatarInstanceRef.current = null;
      }
    };
  }, [shouldUse3D, persona.id]);

  // Update Avatar State on event change
  useEffect(() => {
    if (avatarInstanceRef.current && loadStatus === 'ready') {
      avatarInstanceRef.current.setState(state);
    }
  }, [state, loadStatus]);

  // Update Avatar Camera View
  useEffect(() => {
    if (avatarInstanceRef.current && loadStatus === 'ready') {
      avatarInstanceRef.current.setView(internalView === 'closeup');
    }
  }, [internalView, loadStatus]);

  // Update Avatar Face Appearance (Skin/Lights)
  useEffect(() => {
    if (avatarInstanceRef.current && loadStatus === 'ready') {
      avatarInstanceRef.current.setAppearance(internalAppearance);
    }
  }, [internalAppearance, loadStatus]);

  // Update Speech Audio & Cues
  useEffect(() => {
    if (avatarInstanceRef.current && loadStatus === 'ready') {
      if (audioElement && visemeCues) {
        avatarInstanceRef.current.setSpeech(audioElement, visemeCues);
      } else {
        avatarInstanceRef.current.clearSpeech();
      }
    }
  }, [audioElement, visemeCues, loadStatus]);

  // Handle Motion Preference
  useEffect(() => {
    if (avatarInstanceRef.current) {
      avatarInstanceRef.current.reducedMotion = reducedMotion;
    }
  }, [reducedMotion]);

  const handleToggleView = () => {
    const next = internalView === 'interview' ? 'closeup' : 'interview';
    setInternalView(next);
    if (onViewChange) onViewChange(next);
  };

  const handleToggleAppearance = () => {
    const next = internalAppearance === 'enhanced' ? 'baseline' : 'enhanced';
    setInternalAppearance(next);
    if (onAppearanceChange) onAppearanceChange(next);
  };

  const stateLabels = {
    idle: 'Ready',
    speaking: 'Examiner Speaking',
    listening: 'Candidate Answering',
    preparing: 'Part 2 Preparation',
  };

  const stateBadgeColor = {
    idle: 'rgba(255, 255, 255, 0.15)',
    speaking: 'var(--accent-cyan)',
    listening: 'var(--accent-emerald)',
    preparing: 'var(--accent-amber)',
  }[state] || 'rgba(255, 255, 255, 0.15)';

  const stateIcon = {
    idle: null,
    speaking: <Volume2 size={12} />,
    listening: <Mic size={12} />,
    preparing: <Pause size={12} />,
  }[state];

  // Base path for public assets
  const basePath = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const examinersPngUrl = `${basePath.endsWith('/') ? basePath : basePath + '/'}assets/examiners.png`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: isFullscreen ? '100%' : 'auto',
        flex: isFullscreen ? 1 : undefined,
        borderRadius: isFullscreen ? 0 : '1.25rem',
        overflow: 'hidden',
        background: '#10161d',
        border: isFullscreen ? 'none' : '1px solid var(--glass-border)',
        boxShadow: isFullscreen ? 'none' : '0 12px 40px rgba(0, 0, 0, 0.45)',
        display: isFullscreen ? 'flex' : 'block',
        flexDirection: isFullscreen ? 'column' : undefined,
      }}
    >
      {/* Visual Canvas Area */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: isFullscreen ? '100%' : 'auto',
          flex: isFullscreen ? 1 : undefined,
          aspectRatio: isFullscreen ? 'unset' : aspectRatio,
          maxHeight: isFullscreen ? 'none' : maxHeight,
          background: '#19222b',
          overflow: 'hidden',
        }}
      >
        {/* Still Portrait Art Reference (Fallback or for Marcus / Chloe / Alistair) */}
        {(!shouldUse3D || loadStatus === 'error' || loadStatus === 'fallback') && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url("${examinersPngUrl}")`,
              backgroundSize: '200% 200%',
              backgroundPosition: persona.portrait,
              backgroundRepeat: 'no-repeat',
              transition: 'background-position 0.4s ease',
            }}
            aria-label={`${persona.name}, seated at desk. Still concept portrait.`}
          />
        )}

        {/* 3D WebGL Host for Evelyn */}
        {shouldUse3D && loadStatus !== 'error' && (
          <div
            ref={containerRef}
            className="examiner-webgl-host"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'block',
              width: '100%',
              height: '100%',
            }}
          />
        )}

        {/* Loading Spinner for 3D model */}
        {shouldUse3D && loadStatus === 'loading' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(16, 22, 29, 0.85)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              zIndex: 3,
            }}
          >
            <div
              className="animate-spin"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '3px solid rgba(255, 255, 255, 0.1)',
                borderTopColor: 'var(--accent-purple)',
              }}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontWeight: 600 }}>
              Loading Evelyn 3D prototype & office…
            </span>
          </div>
        )}

        {/* Top Overlay Badges (Hidden when isFullscreen to keep clean immersive view) */}
        {!isFullscreen && (
          <div
            style={{
              position: 'absolute',
              top: '1rem',
              left: '1rem',
              right: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 4,
              pointerEvents: 'none',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span
                className="glass-badge"
                style={{
                  fontSize: '0.68rem',
                  padding: '0.3rem 0.65rem',
                  background: shouldUse3D && loadStatus === 'ready' ? 'rgba(182, 161, 237, 0.25)' : 'rgba(255, 255, 255, 0.12)',
                  borderColor: shouldUse3D && loadStatus === 'ready' ? 'rgba(182, 161, 237, 0.5)' : 'rgba(255, 255, 255, 0.2)',
                  color: shouldUse3D && loadStatus === 'ready' ? '#d8c7fc' : '#fff',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  pointerEvents: 'auto',
                }}
              >
                {shouldUse3D && loadStatus === 'ready' ? (
                  <>
                    <Sparkles size={11} style={{ marginRight: '4px' }} />
                    REAL 3D AVATAR
                  </>
                ) : shouldUse3D && loadStatus === 'loading' ? (
                  <>
                    <Sparkles size={11} style={{ marginRight: '4px' }} />
                    3D LOADING…
                  </>
                ) : (
                  'PORTRAIT ART REFERENCE'
                )}
              </span>

              {shouldUse3D && loadStatus === 'ready' && (
                <span
                  className="glass-badge"
                  style={{
                    fontSize: '0.65rem',
                    padding: '0.25rem 0.55rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {internalView === 'closeup' ? 'Close-up' : 'Interview View'}
                </span>
              )}

              {shouldUse3D && loadStatus === 'ready' && (
                <button
                  type="button"
                  onClick={() => setAnxietyActive(prev => !prev)}
                  className="glass-badge"
                  style={{
                    fontSize: '0.66rem',
                    padding: '0.25rem 0.6rem',
                    background: anxietyActive ? 'rgba(239, 68, 68, 0.22)' : 'rgba(255, 255, 255, 0.08)',
                    borderColor: anxietyActive ? 'rgba(239, 68, 68, 0.5)' : 'rgba(255, 255, 255, 0.2)',
                    color: anxietyActive ? '#fca5a5' : 'var(--text-sub)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    pointerEvents: 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                  title={anxietyActive ? 'Examiner Stress Simulator Active (marking notes, checking timer, scrutiny)' : 'Stress Simulator Off'}
                >
                  <span>🎭</span>
                  <span>Stress Sim: {anxietyActive ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>

            {/* State Pill */}
            <span
              className="glass-badge"
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '0.35rem 0.75rem',
                color: stateBadgeColor,
                borderColor: stateBadgeColor,
                background: 'rgba(0, 0, 0, 0.65)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              {stateIcon}
              <span>{stateLabels[state] || state}</span>
            </span>
          </div>
        )}

        {/* Dynamic Psychological Anxiety / Stress Cue Pill */}
        {anxietyActive && currentAnxietyCue && currentAnxietyCue.type !== 'receptive' && state === 'listening' && (
          <div
            style={{
              position: 'absolute',
              top: isFullscreen ? '4.5rem' : '3.6rem',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 15,
              pointerEvents: 'none',
              animation: 'popoverFadeIn 0.25s ease-out forwards',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 1.15rem',
                borderRadius: '999px',
                background: currentAnxietyCue.type === 'marking_notes'
                  ? 'rgba(245, 158, 11, 0.28)'
                  : currentAnxietyCue.type === 'checking_timer'
                  ? 'rgba(6, 182, 212, 0.28)'
                  : 'rgba(168, 85, 247, 0.28)',
                border: currentAnxietyCue.type === 'marking_notes'
                  ? '1.5px solid rgba(245, 158, 11, 0.65)'
                  : currentAnxietyCue.type === 'checking_timer'
                  ? '1.5px solid rgba(6, 182, 212, 0.65)'
                  : '1.5px solid rgba(168, 85, 247, 0.65)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.35)',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              <span style={{ fontSize: '1.1rem' }}>{currentAnxietyCue.icon}</span>
              <span>{currentAnxietyCue.label}</span>
            </div>
          </div>
        )}

        {/* Fullscreen Stress Simulator Toggle Floating Pill */}
        {isFullscreen && shouldUse3D && loadStatus === 'ready' && (
          <div
            style={{
              position: 'absolute',
              top: '1.25rem',
              left: '1.5rem',
              zIndex: 50,
              pointerEvents: 'auto',
            }}
          >
            <button
              type="button"
              onClick={() => setAnxietyActive(prev => !prev)}
              className="glass-button"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.8rem',
                background: anxietyActive ? 'rgba(239, 68, 68, 0.25)' : 'rgba(15, 23, 42, 0.85)',
                borderColor: anxietyActive ? 'rgba(239, 68, 68, 0.55)' : 'rgba(255, 255, 255, 0.2)',
                color: anxietyActive ? '#fca5a5' : 'var(--text-sub)',
                fontWeight: 700,
                borderRadius: '999px',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                cursor: 'pointer',
              }}
              title="Toggle Examiner Stress Simulator (simulates authentic test room pressure)"
            >
              <span>🎭</span>
              <span>Stress Sim: {anxietyActive ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}

        {/* Bottom Overlay: Custom Interactive HUD or Default Info Banner */}
        {overlayFooter ? (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 5,
              pointerEvents: 'auto',
            }}
          >
            {overlayFooter}
          </div>
        ) : children ? (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 5,
              pointerEvents: 'auto',
            }}
          >
            {children}
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '2rem 1.25rem 0.85rem',
              background: 'linear-gradient(transparent, rgba(16, 22, 29, 0.95))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              zIndex: 4,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: state === 'speaking' ? 'var(--accent-cyan)' : state === 'listening' ? 'var(--accent-emerald)' : '#bde2c5',
                    boxShadow: '0 0 10px currentColor',
                  }}
                />
                <strong style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 800 }}>
                  {customTitle || persona.name}
                </strong>
                <span style={{ fontSize: '0.75rem', color: persona.color, fontWeight: 600 }}>
                  ({persona.role})
                </span>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                {statusMessage || persona.description}
              </div>
            </div>

            {/* Quick Camera & Render View Controls (if Evelyn 3D and showControls) */}
            {shouldUse3D && loadStatus === 'ready' && showControls && (
              <div style={{ display: 'flex', gap: '0.4rem', pointerEvents: 'auto' }}>
                <button
                  type="button"
                  onClick={handleToggleView}
                  className="glass-button"
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.7rem' }}
                  title="Switch between Interview and Close-up camera"
                >
                  <Camera size={12} />
                  <span>{internalView === 'closeup' ? 'Normal' : 'Close-up'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleAppearance}
                  className="glass-button"
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.7rem' }}
                  title="Switch between Studio enhanced and Baseline rendering"
                >
                  <Eye size={12} />
                  <span>{internalAppearance === 'enhanced' ? 'Studio' : 'Baseline'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
