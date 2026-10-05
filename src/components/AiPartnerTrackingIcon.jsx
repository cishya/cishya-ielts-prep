import React, { useState, useEffect, useRef } from 'react';

/**
 * AiPartnerTrackingIcon
 * A compact, animated robot icon that fits neatly inside the "AI Partner" button.
 * - Cute robot head matching the platform's blue robot icon
 * - Eyes with pupils that smoothly track mouse coordinates anywhere on the screen
 * - Periodic natural blinking and subtle antenna pulse
 * - Perfectly sized to fit inside buttons without breaking layout
 */
export default function AiPartnerTrackingIcon({
  size = 22,
  color = '#0284c7',
  glowColor = 'rgba(56, 189, 248, 0.75)',
  className = '',
  style = {}
}) {
  const containerRef = useRef(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Mouse tracking across the entire window
  useEffect(() => {
    let animationFrameId;

    const handleMouseMove = (e) => {
      if (!containerRef.current) return;

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const iconCenterX = rect.left + rect.width / 2;
        const iconCenterY = rect.top + rect.height / 2;

        const deltaX = e.clientX - iconCenterX;
        const deltaY = e.clientY - iconCenterY;
        const distance = Math.hypot(deltaX, deltaY);

        // Maximum pupil displacement in SVG viewBox units (staying strictly within eye sockets)
        const maxOffset = 1.65;
        // Dampen distance so gentle moves look natural
        const distanceFactor = Math.min(distance / 140, 1);
        const angle = Math.atan2(deltaY, deltaX);

        setPupilOffset({
          x: Math.cos(angle) * maxOffset * distanceFactor,
          y: Math.sin(angle) * maxOffset * distanceFactor
        });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Periodic natural blinking
  useEffect(() => {
    let blinkTimer;
    let unblinkTimer;

    const scheduleNextBlink = () => {
      const delay = 2600 + Math.random() * 3000; // blink every 2.6 - 5.6s
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        unblinkTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 150);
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
      className={`ai-partner-tracking-icon-wrap ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        position: 'relative',
        flexShrink: 0,
        userSelect: 'none',
        ...style
      }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={Math.round(size * 0.92)}
        viewBox="0.5 1.5 23 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          overflow: 'visible',
          filter: isHovered
            ? `drop-shadow(0 0 6px ${glowColor}) drop-shadow(0 0 10px rgba(56, 189, 248, 0.45))`
            : `drop-shadow(0 0 4px ${glowColor})`,
          transition: 'filter 0.25s ease'
        }}
      >
        {/* Antenna horizontal bar */}
        <path
          d="M9 3H15"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Antenna vertical stem */}
        <path
          d="M12 3V7"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Glowing antenna signal indicator */}
        <circle
          cx="12"
          cy="3"
          r="1.2"
          fill="#38bdf8"
          style={{
            transformOrigin: '12px 3px',
            animation: 'aiIconAntennaPulse 2.4s ease-in-out infinite'
          }}
        />

        {/* Side ears / tabs */}
        <path
          d="M2 14H4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M20 14H22"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Main Robot Head Squircle */}
        <rect
          x="4"
          y="7"
          width="16"
          height="13"
          rx="3.5"
          stroke={color}
          strokeWidth="2"
          fill={isHovered ? 'rgba(56, 189, 248, 0.16)' : 'rgba(56, 189, 248, 0.08)'}
          style={{ transition: 'fill 0.25s ease' }}
        />

        {/* Left Eye Socket Background (pill cutout) */}
        <rect
          x="7"
          y="11.5"
          width="3.5"
          height="4.5"
          rx="1.75"
          fill="rgba(14, 165, 233, 0.18)"
        />

        {/* Right Eye Socket Background (pill cutout) */}
        <rect
          x="13.5"
          y="11.5"
          width="3.5"
          height="4.5"
          rx="1.75"
          fill="rgba(14, 165, 233, 0.18)"
        />

        {/* Left Eye & Pupil with Mouse Tracking & Blink */}
        <g
          style={{
            transformOrigin: '8.75px 13.75px',
            transform: isBlinking ? 'scaleY(0.12)' : 'scaleY(1)',
            transition: isBlinking ? 'transform 0.08s ease-in' : 'transform 0.12s ease-out'
          }}
        >
          {/* Pupil */}
          <circle
            cx={8.75 + pupilOffset.x}
            cy={13.75 + pupilOffset.y}
            r="1.45"
            fill={color}
          />
          {/* Specular White Catchlight */}
          <circle
            cx={8.75 + pupilOffset.x - 0.45}
            cy={13.75 + pupilOffset.y - 0.45}
            r="0.5"
            fill="#ffffff"
          />
        </g>

        {/* Right Eye & Pupil with Mouse Tracking & Blink */}
        <g
          style={{
            transformOrigin: '15.25px 13.75px',
            transform: isBlinking ? 'scaleY(0.12)' : 'scaleY(1)',
            transition: isBlinking ? 'transform 0.08s ease-in' : 'transform 0.12s ease-out'
          }}
        >
          {/* Pupil */}
          <circle
            cx={15.25 + pupilOffset.x}
            cy={13.75 + pupilOffset.y}
            r="1.45"
            fill={color}
          />
          {/* Specular White Catchlight */}
          <circle
            cx={15.25 + pupilOffset.x - 0.45}
            cy={13.75 + pupilOffset.y - 0.45}
            r="0.5"
            fill="#ffffff"
          />
        </g>

        {/* Subtle cute mouth curve on hover */}
        {isHovered && (
          <path
            d="M10.2 17.5 Q12 18.7 13.8 17.5"
            stroke={color}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>

      <style>{`
        @keyframes aiIconAntennaPulse {
          0%, 100% {
            opacity: 0.4;
            transform: scale(0.9);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
            filter: drop-shadow(0 0 3px #38bdf8);
          }
        }
      `}</style>
    </span>
  );
}
