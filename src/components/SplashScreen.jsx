/**
 * src/components/SplashScreen.jsx
 *
 * Cinematic One-Time Video Intro Splash Screen for CISHYA IELTS Prep.
 * 
 * Requirements:
 * 1. Fixed positioning taking 100vw and 100vh with high z-index (999999).
 * 2. On mount, checks sessionStorage.getItem('hasSeenIntro'). If 'true', bypasses splash screen.
 * 3. HTML5 <video> with autoPlay, playsInline.
 * 4. Ref attached to <video> with useEffect setting volume = 0.4 (40% volume).
 * 5. onEnded triggers smooth CSS fade-out (opacity 1 -> 0 over 700ms).
 * 6. Sets sessionStorage.setItem('hasSeenIntro', 'true') and unmounts component once fade-out finishes.
 * 7. Accessible 'Skip Intro' button in the top right corner triggers instant pause + fade-out.
 */

import React, { useState, useEffect, useRef } from 'react';
import { FastForward } from 'lucide-react';

export default function SplashScreen({ isOpen, onComplete }) {
  // If isOpen is explicitly passed, use it; otherwise fallback to sessionStorage
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof isOpen === 'boolean') return isOpen;
    try {
      return sessionStorage.getItem('hasSeenIntro') !== 'true';
    } catch {
      return false;
    }
  });

  const [isFadingOut, setIsFadingOut] = useState(false);
  const videoRef = useRef(null);
  const fadeTimerRef = useRef(null);

  // Sync state when isOpen prop changes (e.g. user clicks Log in with Guest)
  useEffect(() => {
    if (isOpen === true) {
      setIsVisible(true);
      setIsFadingOut(false);
      if (videoRef.current) {
        try {
          videoRef.current.currentTime = 0;
          videoRef.current.volume = 0.4;
          const p = videoRef.current.play();
          if (p !== undefined) {
            p.catch((err) => {
              console.warn('Autoplay with audio blocked by browser; trying muted fallback:', err);
              if (videoRef.current) {
                videoRef.current.muted = true;
                videoRef.current.play().catch(() => {});
              }
            });
          }
        } catch {}
      }
    } else if (isOpen === false) {
      setIsVisible(false);
      setIsFadingOut(false);
    }
  }, [isOpen]);

  // Programmatic volume control set to 0.4 (40% volume) & autoplay trigger on initial mount
  useEffect(() => {
    if (!isVisible) return;

    if (videoRef.current) {
      // 40% volume as requested
      videoRef.current.volume = 0.4;

      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Autoplay with audio blocked by browser policy; trying muted fallback:', err);
          if (videoRef.current) {
            videoRef.current.muted = true;
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }

    // Keyboard shortcut: pressing Escape skips intro
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleTriggerFadeOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
      }
    };
  }, [isVisible]);

  // Triggers smooth fade-out and unmounts after 700ms transition
  const handleTriggerFadeOut = () => {
    if (isFadingOut) return;
    setIsFadingOut(true);

    try {
      sessionStorage.setItem('hasSeenIntro', 'true');
    } catch (e) {
      console.warn('Unable to persist hasSeenIntro to sessionStorage:', e);
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {}
    }

    // 700ms CSS fade-out transition duration
    fadeTimerRef.current = setTimeout(() => {
      setIsVisible(false);
      if (onComplete) onComplete();
    }, 700);
  };

  // If already seen in this session or unmounted, render nothing
  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`cishya-splash-screen ${isFadingOut ? 'splash-fading' : ''}`}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000000',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transition: 'opacity 700ms cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: isFadingOut ? 0 : 1,
        pointerEvents: isFadingOut ? 'none' : 'auto',
      }}
      role="region"
      aria-label="Application Intro Video"
    >
      {/* Accessible 'Skip Intro' button in top-right corner */}
      <button
        onClick={handleTriggerFadeOut}
        type="button"
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          zIndex: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 18px',
          borderRadius: '999px',
          background: 'rgba(255, 255, 255, 0.14)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1.5px solid rgba(255, 255, 255, 0.28)',
          color: '#ffffff',
          fontSize: '0.86rem',
          fontWeight: 700,
          letterSpacing: '0.02em',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          outline: 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.55)';
          e.currentTarget.style.transform = 'scale(1.04)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.28)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        aria-label="Skip Intro Video"
        title="Skip intro video (or press Esc)"
      >
        <span>Skip Intro</span>
        <FastForward size={15} />
      </button>

      {/* HTML5 Video element */}
      <video
        ref={videoRef}
        src="/video/starteer.mp4"
        autoPlay
        playsInline
        onEnded={handleTriggerFadeOut}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </div>
  );
}
