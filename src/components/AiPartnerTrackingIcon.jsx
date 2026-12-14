import React, { useState, useEffect, useRef } from 'react';

/**
 * AiPartnerTrackingIcon (Cishya AI Futuristic Cybernetic Companion)
 * A cutting-edge, luxury AI Sentinel with holographic optics:
 * - 3D Ceramic & Titanium chassis with beveled specular highlights
 * - Curved glossy obsidian visor with liquid reflections
 * - Cybernetic neon-cyan optical cores that track cursor coordinates across the screen
 * - Periodic digital blinks and holographic quantum beacon
 * - On Click: Triggers a high-tech energy pulse and morphs into sleek neon smiling visor arcs (^ ^)!
 */
export default function AiPartnerTrackingIcon({
  size = 24,
  glowColor = 'rgba(6, 182, 212, 0.85)',
  className = '',
  style = {},
  isSmiling: controlledSmiling
}) {
  const containerRef = useRef(null);
  const smileTimeoutRef = useRef(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [internalSmiling, setInternalSmiling] = useState(false);

  const isSmiling = controlledSmiling !== undefined ? controlledSmiling : internalSmiling;

  // Trigger smile & energy pulse on click
  const triggerSmile = () => {
    setInternalSmiling(true);
    if (smileTimeoutRef.current) clearTimeout(smileTimeoutRef.current);
    smileTimeoutRef.current = setTimeout(() => {
      setInternalSmiling(false);
    }, 2400);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const parentBtn = container.closest('button');
    const target = parentBtn || container;

    const handleClick = () => {
      triggerSmile();
    };

    target.addEventListener('click', handleClick);
    return () => {
      target.removeEventListener('click', handleClick);
      if (smileTimeoutRef.current) clearTimeout(smileTimeoutRef.current);
    };
  }, []);

  // Smooth pointer pupil tracking across the window
  useEffect(() => {
    let animationFrameId;

    const handlePointerMove = (e) => {
      if (!containerRef.current || isSmiling) return;

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const iconCenterX = rect.left + rect.width / 2;
        const iconCenterY = rect.top + rect.height / 2;

        const deltaX = e.clientX - iconCenterX;
        const deltaY = e.clientY - iconCenterY;
        const distance = Math.hypot(deltaX, deltaY);

        // Maximum pupil displacement within the cyber-visor
        const maxOffset = 1.5;
        const distanceFactor = Math.min(distance / 120, 1);
        const angle = Math.atan2(deltaY, deltaX);

        setPupilOffset({
          x: Math.cos(angle) * maxOffset * distanceFactor,
          y: Math.sin(angle) * maxOffset * distanceFactor
        });
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isSmiling]);

  // Periodic high-tech digital blink
  useEffect(() => {
    let blinkTimer;
    let unblinkTimer;

    const scheduleNextBlink = () => {
      const delay = 2800 + Math.random() * 3200; // blink every 2.8 - 6.0s
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        unblinkTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 130);
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(unblinkTimer);
    };
  }, []);

  return (
    <span
      ref={containerRef}
      className={`cishya-cyber-ai-wrap ${isSmiling ? 'active-smile' : ''} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={triggerSmile}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        position: 'relative',
        flexShrink: 0,
        userSelect: 'none',
        cursor: 'pointer',
        ...style
      }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          overflow: 'visible',
          filter: isSmiling
            ? `drop-shadow(0 0 8px #06b6d4) drop-shadow(0 0 16px rgba(56, 189, 248, 0.7))`
            : isHovered
            ? `drop-shadow(0 0 6px ${glowColor}) drop-shadow(0 2px 5px rgba(0, 0, 0, 0.2))`
            : `drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15))`,
          transition: 'filter 0.22s ease',
          animation: isSmiling ? 'cyberSmileEnergyPulse 0.6s ease' : 'none'
        }}
      >
        <defs>
          {/* Titanium Ceramic Chassis 3D Gradient */}
          <radialGradient id="cyberChassisGrad" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f8fafc" />
            <stop offset="85%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>

          {/* Glossy Dark Visor Gradient */}
          <linearGradient id="cyberVisorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="50%" stopColor="#020617" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>

          {/* Neon Glow Filter */}
          <filter id="cyberGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Radial Pulse Wave when Smiling */}
          <radialGradient id="cyberShockwaveGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Shockwave Energy Ripple on Click */}
        {isSmiling && (
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="url(#cyberShockwaveGrad)"
            style={{ animation: 'cyberShockwaveExpand 0.6s ease-out' }}
          />
        )}

        {/* 1. Top Quantum Fin / Antenna Signal Beacon */}
        <path
          d="M 16 3 L 20 3 L 19 6 L 17 6 Z"
          fill="#0284c7"
          stroke="#38bdf8"
          strokeWidth="0.6"
        />
        <circle
          cx="18"
          cy="3"
          r="1.4"
          fill="#38bdf8"
          style={{ animation: 'cyberBeaconFlash 1.8s ease-in-out infinite' }}
        />

        {/* 2. Side Audio / Neural Ear Pods */}
        <rect
          x="3.2"
          y="14"
          width="2.6"
          height="8"
          rx="1.3"
          fill="#0284c7"
          stroke="#38bdf8"
          strokeWidth="0.8"
        />
        <rect
          x="30.2"
          y="14"
          width="2.6"
          height="8"
          rx="1.3"
          fill="#0284c7"
          stroke="#38bdf8"
          strokeWidth="0.8"
        />

        {/* 3. Main Futuristic Chassis (Smooth Ceramic Squircle Capsule) */}
        <path
          d="M 18, 5 C 26.5, 5 30, 9 30, 18 C 30, 27 26.5, 31 18, 31 C 9.5, 31 6, 27 6, 18 C 6, 9 9.5, 5 18, 5 Z"
          fill="url(#cyberChassisGrad)"
          stroke="#ffffff"
          strokeWidth="1.4"
        />

        {/* Chassis Top Specular Arc */}
        <path
          d="M 12 7.5 Q 18 5.8 24 7.5"
          stroke="rgba(255, 255, 255, 0.95)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* 4. Curved Glossy OLED Visor Screen */}
        <path
          d="M 18, 9.5 C 24.5, 9.5 26.5, 12 26.5, 18 C 26.5, 24 24.5, 26.5 18, 26.5 C 11.5, 26.5 9.5, 24 9.5, 18 C 9.5, 12 11.5, 9.5 18, 9.5 Z"
          fill="url(#cyberVisorGrad)"
          stroke="#0284c7"
          strokeWidth="0.9"
        />

        {/* Visor Specular Glass Curved Sheen */}
        <path
          d="M 11.5 12 Q 18 10.5 24.5 12 Q 18 13.8 11.5 12 Z"
          fill="rgba(255, 255, 255, 0.28)"
        />

        {/* 5. Holographic Optics (Eyes) */}
        {!isSmiling ? (
          /* Normal State: Dual Cyber-Optics with Real-Time Parallax Tracking */
          <g
            style={{
              transformOrigin: '18px 17.5px',
              transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)',
              transition: isBlinking ? 'transform 0.06s ease-in' : 'transform 0.12s ease-out'
            }}
          >
            {/* Left Optical Reticle Socket */}
            <circle
              cx="14"
              cy="17.5"
              r="3.2"
              fill="rgba(6, 182, 212, 0.12)"
              stroke="rgba(6, 182, 212, 0.35)"
              strokeWidth="0.6"
            />
            {/* Left Eye Pupil with Cursor Coordinate Displacement */}
            <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
              <circle
                cx="14"
                cy="17.5"
                r="2.1"
                fill="#22d3ee"
                filter="url(#cyberGlowFilter)"
              />
              <circle
                cx="13.4"
                cy="16.8"
                r="0.8"
                fill="#ffffff"
              />
            </g>

            {/* Right Optical Reticle Socket */}
            <circle
              cx="22"
              cy="17.5"
              r="3.2"
              fill="rgba(6, 182, 212, 0.12)"
              stroke="rgba(6, 182, 212, 0.35)"
              strokeWidth="0.6"
            />
            {/* Right Eye Pupil with Cursor Coordinate Displacement */}
            <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
              <circle
                cx="22"
                cy="17.5"
                r="2.1"
                fill="#22d3ee"
                filter="url(#cyberGlowFilter)"
              />
              <circle
                cx="21.4"
                cy="16.8"
                r="0.8"
                fill="#ffffff"
              />
            </g>
          </g>
        ) : (
          /* Smiling State: Luminous Neon Curved Visor Smile (^ ^) */
          <g style={{ animation: 'cyberSmileFlares 0.25s ease' }}>
            {/* Left Neon Smile Arc */}
            <path
              d="M 11.2 19 C 11.8 14.5 16.2 14.5 16.8 19"
              stroke="#22d3ee"
              strokeWidth="2.2"
              strokeLinecap="round"
              filter="url(#cyberGlowFilter)"
              fill="none"
            />
            <path
              d="M 11.8 18.8 C 12.2 15.2 15.8 15.2 16.2 18.8"
              stroke="#ffffff"
              strokeWidth="0.9"
              strokeLinecap="round"
              fill="none"
            />

            {/* Right Neon Smile Arc */}
            <path
              d="M 19.2 19 C 19.8 14.5 24.2 14.5 24.8 19"
              stroke="#22d3ee"
              strokeWidth="2.2"
              strokeLinecap="round"
              filter="url(#cyberGlowFilter)"
              fill="none"
            />
            <path
              d="M 19.8 18.8 C 20.2 15.2 23.8 15.2 24.2 18.8"
              stroke="#ffffff"
              strokeWidth="0.9"
              strokeLinecap="round"
              fill="none"
            />

            {/* Cute Neon Lower Smile Arc on Visor */}
            <path
              d="M 15.5 22.8 Q 18 25.2 20.5 22.8"
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeLinecap="round"
              filter="url(#cyberGlowFilter)"
              fill="none"
            />
          </g>
        )}

        {/* 6. Subtle Lower Chin Accent Line */}
        <path
          d="M 15 28.5 H 21"
          stroke="rgba(255, 255, 255, 0.7)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>

      <style>{`
        @keyframes cyberBeaconFlash {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.9);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
            filter: drop-shadow(0 0 4px #38bdf8);
          }
        }

        @keyframes cyberSmileEnergyPulse {
          0% {
            transform: scale(1);
          }
          30% {
            transform: scale(1.18);
          }
          60% {
            transform: scale(0.95);
          }
          100% {
            transform: scale(1);
          }
        }

        @keyframes cyberShockwaveExpand {
          0% {
            transform: scale(0.2);
            opacity: 0.9;
          }
          100% {
            transform: scale(1.4);
            opacity: 0;
          }
        }

        @keyframes cyberSmileFlares {
          0% {
            opacity: 0.2;
            transform: scaleY(0.4);
          }
          100% {
            opacity: 1;
            transform: scaleY(1);
          }
        }
      `}</style>
    </span>
  );
}
