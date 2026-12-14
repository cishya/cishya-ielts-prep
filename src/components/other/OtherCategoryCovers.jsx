import React from 'react';

/**
 * Visual Cover Artwork for Games Box
 */
export function GamesHubCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '210px',
        overflow: 'hidden',
        borderRadius: '20px 20px 0 0',
        background: 'radial-gradient(circle at 50% 30%, #1e1b4b 0%, #090a16 100%)',
      }}
    >
      {/* Background SVG Gaming Scene */}
      <svg
        viewBox="0 0 400 210"
        style={{ width: '100%', height: '100%', display: 'block' }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="gameGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#818cf8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="cyberSphere" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.7" />
            <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
          </radialGradient>
          <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Cyber perspective grid */}
        <g stroke="rgba(56, 189, 248, 0.12)" strokeWidth="1">
          <line x1="0" y1="180" x2="400" y2="180" />
          <line x1="0" y1="195" x2="400" y2="195" />
          <line x1="200" y1="90" x2="0" y2="210" />
          <line x1="200" y1="90" x2="80" y2="210" />
          <line x1="200" y1="90" x2="160" y2="210" />
          <line x1="200" y1="90" x2="240" y2="210" />
          <line x1="200" y1="90" x2="320" y2="210" />
          <line x1="200" y1="90" x2="400" y2="210" />
        </g>

        {/* Ambient glow circle */}
        <circle cx="200" cy="95" r="85" fill="url(#cyberSphere)" />

        {/* Floating 3D Cubes */}
        <g transform="translate(60, 45) rotate(-15)">
          <polygon points="20,0 40,10 40,30 20,20" fill="#38bdf8" opacity="0.6" />
          <polygon points="20,0 0,10 0,30 20,20" fill="#0284c7" opacity="0.8" />
          <polygon points="20,20 40,30 20,40 0,30" fill="#0369a1" opacity="0.9" />
        </g>
        <g transform="translate(320, 60) rotate(20)">
          <polygon points="15,0 30,8 30,24 15,16" fill="#c084fc" opacity="0.6" />
          <polygon points="15,0 0,8 0,24 15,16" fill="#9333ea" opacity="0.8" />
          <polygon points="15,16 30,24 15,32 0,24" fill="#7e22ce" opacity="0.9" />
        </g>

        {/* Hero Gamepad Controller */}
        <g transform="translate(145, 50)" filter="url(#neonBlur)">
          {/* Main Controller Shell */}
          <path
            d="M 15,45 C 10,25 25,12 45,12 L 65,12 C 85,12 100,25 95,45 C 93,55 98,72 85,78 C 76,82 66,74 55,74 C 44,74 34,82 25,78 C 12,72 17,55 15,45 Z"
            fill="#0f172a"
            stroke="url(#gameGlow)"
            strokeWidth="2.5"
          />
          {/* D-Pad */}
          <g fill="#38bdf8">
            <rect x="28" y="32" width="6" height="18" rx="2" />
            <rect x="22" y="38" width="18" height="6" rx="2" />
          </g>
          {/* Action Buttons */}
          <circle cx="75" cy="35" r="4" fill="#f43f5e" />
          <circle cx="83" cy="43" r="4" fill="#38bdf8" />
          <circle cx="67" cy="43" r="4" fill="#10b981" />
          <circle cx="75" cy="51" r="4" fill="#f59e0b" />
          {/* Neon Energy Core */}
          <circle cx="55" cy="44" r="5" fill="#818cf8" opacity="0.8" />
        </g>

        {/* Floating Sparks & Starbursts */}
        <circle cx="120" cy="35" r="2" fill="#38bdf8" opacity="0.8" />
        <circle cx="280" cy="40" r="2.5" fill="#c084fc" opacity="0.9" />
        <circle cx="240" cy="25" r="1.5" fill="#f59e0b" opacity="0.7" />
        <circle cx="80" cy="120" r="2" fill="#34d399" opacity="0.6" />
        <circle cx="310" cy="130" r="2" fill="#38bdf8" opacity="0.7" />
      </svg>

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.05) 0%, rgba(15, 23, 42, 0.4) 55%, rgba(15, 23, 42, 0.98) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Holographic Pill Badges */}
      <div
        style={{
          position: 'absolute',
          top: '0.9rem',
          left: '0.9rem',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            padding: '0.25rem 0.65rem',
            background: 'rgba(56, 189, 248, 0.22)',
            borderColor: 'rgba(56, 189, 248, 0.6)',
            color: '#e0f2fe',
            backdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <span>🎮</span>
          <span>ARCADE DRILLS</span>
        </span>
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '0.25rem 0.6rem',
            background: 'rgba(129, 140, 248, 0.2)',
            borderColor: 'rgba(129, 140, 248, 0.45)',
            color: '#c7d2fe',
            backdropFilter: 'blur(16px)',
          }}
        >
          3D & 2D WEBGL
        </span>
      </div>

      {/* Glowing Bottom Line */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #38bdf8, #818cf8, transparent)',
        }}
      />
    </div>
  );
}

/**
 * Visual Cover Artwork for Movies Box
 */
export function MoviesHubCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '210px',
        overflow: 'hidden',
        borderRadius: '20px 20px 0 0',
        background: 'radial-gradient(circle at 50% 30%, #451a03 0%, #0a0604 100%)',
      }}
    >
      {/* Background SVG Cinema Scene */}
      <svg
        viewBox="0 0 400 210"
        style={{ width: '100%', height: '100%', display: 'block' }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="movieGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#b45309" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="spotlightGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#451a03" stopOpacity="0" />
          </linearGradient>
          <filter id="cinemaGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Cinema Projector Spotlight Beams */}
        <polygon points="200,0 120,210 280,210" fill="url(#spotlightGlow)" />
        <polygon points="50,0 0,180 140,210" fill="url(#spotlightGlow)" opacity="0.3" />
        <polygon points="350,0 260,210 400,180" fill="url(#spotlightGlow)" opacity="0.3" />

        {/* Film Strip Border along the top-ish */}
        <g fill="#1f140e" stroke="#f59e0b" strokeWidth="0.8" opacity="0.45">
          <rect x="-10" y="20" width="420" height="26" />
          {/* Film Sprocket Holes */}
          {[10, 35, 60, 85, 110, 135, 160, 185, 210, 235, 260, 285, 310, 335, 360, 385].map((x) => (
            <rect key={x} x={x} y="24" width="12" height="6" rx="1.5" fill="#fef3c7" opacity="0.7" />
          ))}
          {[10, 35, 60, 85, 110, 135, 160, 185, 210, 235, 260, 285, 310, 335, 360, 385].map((x) => (
            <rect key={`b_${x}`} x={x} y="36" width="12" height="6" rx="1.5" fill="#fef3c7" opacity="0.7" />
          ))}
        </g>

        {/* Director's Clapperboard */}
        <g transform="translate(135, 48) rotate(-6)" filter="url(#cinemaGlow)">
          {/* Base Board */}
          <rect x="0" y="24" width="125" height="78" rx="8" fill="#18181b" stroke="#f59e0b" strokeWidth="2" />
          
          {/* Slate lines & title info */}
          <line x1="12" y1="52" x2="113" y2="52" stroke="#fbbf24" strokeWidth="1" opacity="0.4" />
          <line x1="12" y1="74" x2="113" y2="74" stroke="#fbbf24" strokeWidth="1" opacity="0.4" />
          <line x1="58" y1="52" x2="58" y2="96" stroke="#fbbf24" strokeWidth="1" opacity="0.4" />
          
          {/* White chalk labels */}
          <text x="18" y="44" fill="#fef3c7" fontSize="9" fontWeight="800" fontFamily="sans-serif">SCENE 8.5</text>
          <text x="75" y="44" fill="#fbbf24" fontSize="9" fontWeight="800" fontFamily="sans-serif">TAKE 1</text>
          <text x="18" y="67" fill="#cbd5e1" fontSize="8" fontWeight="600" fontFamily="sans-serif">PROD: CISHYA</text>
          <text x="65" y="67" fill="#cbd5e1" fontSize="8" fontWeight="600" fontFamily="sans-serif">BAND 9</text>
          <text x="18" y="89" fill="#94a3b8" fontSize="8" fontWeight="600" fontFamily="sans-serif">IELTS CINEMA</text>

          {/* Clapper Top Stick (Open) */}
          <g transform="translate(0, 0) rotate(-16)">
            <rect x="0" y="0" width="125" height="22" rx="4" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            {/* Diagonal Stripes */}
            <polygon points="12,0 26,0 14,22 0,22" fill="#fbbf24" />
            <polygon points="38,0 52,0 40,22 26,22" fill="#fbbf24" />
            <polygon points="64,0 78,0 66,22 52,22" fill="#fbbf24" />
            <polygon points="90,0 104,0 92,22 78,22" fill="#fbbf24" />
            <polygon points="116,0 125,0 118,22 104,22" fill="#fbbf24" />
          </g>
        </g>

        {/* Ambient Movie Camera Silhouette */}
        <g transform="translate(45, 95)" opacity="0.3">
          <circle cx="20" cy="20" r="16" fill="none" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="45" cy="14" r="12" fill="none" stroke="#f59e0b" strokeWidth="2" />
          <rect x="15" y="28" width="45" height="30" rx="4" fill="#f59e0b" opacity="0.6" />
          <polygon points="60,35 80,25 80,50 60,42" fill="#f59e0b" />
        </g>

        {/* Golden Floating Stars */}
        <polygon points="330,45 333,52 340,53 335,58 336,65 330,61 324,65 325,58 320,53 327,52" fill="#fbbf24" opacity="0.85" />
        <polygon points="70,40 72,45 78,46 73,50 74,55 70,52 66,55 67,50 62,46 68,45" fill="#f59e0b" opacity="0.75" />
      </svg>

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(24, 15, 10, 0.05) 0%, rgba(24, 15, 10, 0.4) 55%, rgba(15, 23, 42, 0.98) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Holographic Pill Badges */}
      <div
        style={{
          position: 'absolute',
          top: '0.9rem',
          left: '0.9rem',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            padding: '0.25rem 0.65rem',
            background: 'rgba(245, 158, 11, 0.22)',
            borderColor: 'rgba(245, 158, 11, 0.65)',
            color: '#fef3c7',
            backdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <span>🎬</span>
          <span>CINEMA LAB</span>
        </span>
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '0.25rem 0.6rem',
            background: 'rgba(239, 68, 68, 0.2)',
            borderColor: 'rgba(239, 68, 68, 0.45)',
            color: '#fecaca',
            backdropFilter: 'blur(16px)',
          }}
        >
          SCENE SHADOWING
        </span>
      </div>

      {/* Glowing Bottom Line */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #fbbf24, #f59e0b, transparent)',
        }}
      />
    </div>
  );
}

/**
 * Visual Cover Artwork for Podcasts & Audio Stories Box
 */
export function PodcastsHubCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '210px',
        overflow: 'hidden',
        borderRadius: '20px 20px 0 0',
        background: 'radial-gradient(circle at 50% 30%, #064e3b 0%, #031510 100%)',
      }}
    >
      {/* Background SVG Podcast Audio Scene */}
      <svg
        viewBox="0 0 400 210"
        style={{ width: '100%', height: '100%', display: 'block' }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="audioGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="micSphere" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#047857" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#022c22" stopOpacity="0" />
          </radialGradient>
          <filter id="micGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient sound glow */}
        <circle cx="200" cy="95" r="90" fill="url(#micSphere)" />

        {/* Audio Frequency Equalizer Waves (Left and Right of Mic) */}
        <g fill="#10b981" opacity="0.75">
          {/* Left Side Bars */}
          <rect x="50" y="88" width="4" height="24" rx="2" />
          <rect x="62" y="78" width="4" height="44" rx="2" />
          <rect x="74" y="65" width="4" height="70" rx="2" fill="#34d399" />
          <rect x="86" y="80" width="4" height="40" rx="2" />
          <rect x="98" y="70" width="4" height="60" rx="2" />
          <rect x="110" y="85" width="4" height="30" rx="2" fill="#34d399" />
          <rect x="122" y="60" width="4" height="80" rx="2" />
          <rect x="134" y="75" width="4" height="50" rx="2" fill="#6ee7b7" />

          {/* Right Side Bars */}
          <rect x="262" y="75" width="4" height="50" rx="2" fill="#6ee7b7" />
          <rect x="274" y="60" width="4" height="80" rx="2" />
          <rect x="286" y="85" width="4" height="30" rx="2" fill="#34d399" />
          <rect x="298" y="70" width="4" height="60" rx="2" />
          <rect x="310" y="80" width="4" height="40" rx="2" />
          <rect x="322" y="65" width="4" height="70" rx="2" fill="#34d399" />
          <rect x="334" y="78" width="4" height="44" rx="2" />
          <rect x="346" y="88" width="4" height="24" rx="2" />
        </g>

        {/* Dynamic Sound Waves Curves */}
        <path
          d="M 30,100 Q 110,40 200,100 T 370,100"
          fill="none"
          stroke="rgba(52, 211, 153, 0.25)"
          strokeWidth="2"
        />
        <path
          d="M 40,100 Q 120,150 200,100 T 360,100"
          fill="none"
          stroke="rgba(16, 185, 129, 0.25)"
          strokeWidth="2"
        />

        {/* Vintage Studio Broadcast Microphone */}
        <g transform="translate(178, 40)" filter="url(#micGlow)">
          {/* Mic Grille & Capsule */}
          <rect x="12" y="10" width="20" height="42" rx="10" fill="#0f172a" stroke="url(#audioGreen)" strokeWidth="2.5" />
          {/* Grille Mesh Texture */}
          <line x1="12" y1="20" x2="32" y2="20" stroke="#34d399" strokeWidth="1" opacity="0.6" />
          <line x1="12" y1="27" x2="32" y2="27" stroke="#34d399" strokeWidth="1" opacity="0.6" />
          <line x1="12" y1="34" x2="32" y2="34" stroke="#34d399" strokeWidth="1" opacity="0.6" />
          <line x1="12" y1="41" x2="32" y2="41" stroke="#34d399" strokeWidth="1" opacity="0.6" />
          <line x1="22" y1="10" x2="22" y2="52" stroke="#34d399" strokeWidth="1" opacity="0.6" />

          {/* Shock Mount U-Ring */}
          <path d="M 4,32 C 4,55 40,55 40,32" fill="none" stroke="#6ee7b7" strokeWidth="2" />
          {/* Center Connector Stem */}
          <line x1="22" y1="52" x2="22" y2="68" stroke="#34d399" strokeWidth="2.5" />
          {/* Desktop Base */}
          <ellipse cx="22" cy="72" rx="16" ry="5" fill="#022c22" stroke="#34d399" strokeWidth="2" />

          {/* On-Air Neon Indicator Light */}
          <circle cx="22" cy="24" r="2.5" fill="#ef4444" />
        </g>

        {/* Floating Headphone Rings */}
        <g transform="translate(162, 28)" stroke="#6ee7b7" strokeWidth="1.5" fill="none" opacity="0.5">
          <path d="M 0,40 A 38,38 0 0,1 76,40" />
        </g>
      </svg>

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(4, 30, 20, 0.05) 0%, rgba(4, 30, 20, 0.4) 55%, rgba(15, 23, 42, 0.98) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Holographic Pill Badges */}
      <div
        style={{
          position: 'absolute',
          top: '0.9rem',
          left: '0.9rem',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            padding: '0.25rem 0.65rem',
            background: 'rgba(16, 185, 129, 0.22)',
            borderColor: 'rgba(16, 185, 129, 0.65)',
            color: '#d1fae5',
            backdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <span>🎙️</span>
          <span>PODCASTS & STORIES</span>
        </span>
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '0.25rem 0.6rem',
            background: 'rgba(139, 92, 246, 0.2)',
            borderColor: 'rgba(139, 92, 246, 0.45)',
            color: '#ede9fe',
            backdropFilter: 'blur(16px)',
          }}
        >
          SYNCED TRANSCRIPT
        </span>
      </div>

      {/* Glowing Bottom Line */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #34d399, #10b981, transparent)',
        }}
      />
    </div>
  );
}
