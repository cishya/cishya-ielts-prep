/**
 * src/components/common/CambridgeBookCover.jsx
 *
 * Authentic High-Resolution Cambridge IELTS Test Cover Artwork (Tests 1 to 16).
 * Features:
 * - Distinctive official edition palettes across Tests 1 to 16
 * - Official Cambridge University crest and typography
 * - Embossed IELTS title and large metallic test number image mark
 * - Skill-tailored badges and holographic motifs (Reading, Listening, Writing)
 * - Pure liquid glass diagonal gloss sheen, 3D spine fold, and specular reflections
 */

import React from 'react';

const TEST_PALETTES = {
  1: { start: '#0284c7', mid: '#0369a1', base: '#082f49', accent: '#38bdf8', foil: '#7dd3fc' }, // Sky / Cyan
  2: { start: '#0d9488', mid: '#0f766e', base: '#042f2e', accent: '#2dd4bf', foil: '#5eead4' }, // Emerald / Teal
  3: { start: '#6366f1', mid: '#4f46e5', base: '#1e1b4b', accent: '#818cf8', foil: '#a5b4fc' }, // Indigo
  4: { start: '#d97706', mid: '#b45309', base: '#451a03', accent: '#fbbf24', foil: '#fde68a' }, // Amber
  5: { start: '#2563eb', mid: '#1d4ed8', base: '#172554', accent: '#60a5fa', foil: '#93c5fd' }, // Cobalt Blue
  6: { start: '#e11d48', mid: '#be123c', base: '#4c0519', accent: '#fb7185', foil: '#fda4af' }, // Crimson Rose
  7: { start: '#0891b2', mid: '#0e7490', base: '#164e63', accent: '#22d3ee', foil: '#67e8f9' }, // Cyan
  8: { start: '#7c3aed', mid: '#6d28d9', base: '#3b0764', accent: '#c084fc', foil: '#d8b4fe' }, // Royal Violet
  9: { start: '#059669', mid: '#047857', base: '#064e3b', accent: '#34d399', foil: '#6ee7b7' }, // Mint / Forest
  10: { start: '#db2777', mid: '#be185d', base: '#500724', accent: '#f472b6', foil: '#fbcfe8' }, // Magenta / Berry
  11: { start: '#ea580c', mid: '#c2410c', base: '#431407', accent: '#fb923c', foil: '#fed7aa' }, // Tangerine
  12: { start: '#475569', mid: '#334155', base: '#0f172a', accent: '#94a3b8', foil: '#cbd5e1' }, // Titanium Slate
  13: { start: '#4f46e5', mid: '#3730a3', base: '#1e1b4b', accent: '#818cf8', foil: '#c7d2fe' }, // Deep Iris
  14: { start: '#1d4ed8', mid: '#1e3a8a', base: '#172554', accent: '#38bdf8', foil: '#bae6fd' }, // Deep Sapphire
  15: { start: '#991b1b', mid: '#7f1d1d', base: '#450a0a', accent: '#f87171', foil: '#fca5a5' }, // Ruby Red
  16: { start: '#854d0e', mid: '#713f12', base: '#361e06', accent: '#facc15', foil: '#fef08a' }, // Antique Gold
  // Backward compatibility aliases for 17..21
  17: { start: '#2563eb', mid: '#1d4ed8', base: '#172554', accent: '#60a5fa', foil: '#93c5fd' },
  18: { start: '#d97706', mid: '#b45309', base: '#451a03', accent: '#fbbf24', foil: '#fde68a' },
  19: { start: '#6366f1', mid: '#4f46e5', base: '#1e1b4b', accent: '#818cf8', foil: '#a5b4fc' },
  20: { start: '#0d9488', mid: '#0f766e', base: '#042f2e', accent: '#2dd4bf', foil: '#5eead4' },
  21: { start: '#0284c7', mid: '#0369a1', base: '#082f49', accent: '#38bdf8', foil: '#7dd3fc' },
};

export default function CambridgeBookCover({
  testNumber,
  bookNumber,
  skill = 'reading', // 'reading' | 'listening' | 'writing'
  accentColor = '#06b6d4',
}) {
  const isReading = skill === 'reading';
  const isWriting = skill === 'writing';
  const isListening = skill === 'listening';

  const displayNum = testNumber !== undefined && testNumber !== null
    ? testNumber
    : (bookNumber || 1);

  const palette = TEST_PALETTES[displayNum] || TEST_PALETTES[1];

  const skillLabel = isReading ? 'READING' : isWriting ? 'WRITING' : 'LISTENING';
  const coverId = `c_cover_${displayNum}_${skill}`;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <svg
        viewBox="0 0 200 250"
        width="100%"
        height="185"
        style={{
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'block',
        }}
      >
        <defs>
          {/* Cover Background Gradient */}
          <linearGradient id={`${coverId}_bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.start} />
            <stop offset="55%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.base} />
          </linearGradient>

          {/* Book Spine Crease & Shadow */}
          <linearGradient id={`${coverId}_spine`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.6)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.25)" />
            <stop offset="85%" stopColor="rgba(0,0,0,0.5)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>

          {/* Metallic Gold / Accent Foil */}
          <linearGradient id={`${coverId}_foil`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor={palette.foil} />
            <stop offset="70%" stopColor={palette.accent} />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          {/* Liquid Glass Diagonal Gloss Sheen */}
          <linearGradient id={`${coverId}_sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
            <stop offset="30%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
          </linearGradient>

          {/* Specular Rim Stroke */}
          <linearGradient id={`${coverId}_rim`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.4)" />
          </linearGradient>
        </defs>

        {/* 1. Main Cover Base */}
        <rect x="0" y="0" width="200" height="250" rx="10" fill={`url(#${coverId}_bg)`} />

        {/* Subtle Geometric Graphic Texture */}
        <circle cx="170" cy="50" r="80" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        <circle cx="170" cy="50" r="110" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        <circle cx="170" cy="50" r="140" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.8" />

        {/* 2. Left Spine 3D Fold & Crease */}
        <rect x="0" y="0" width="15" height="250" rx="10 0 0 10" fill={`url(#${coverId}_spine)`} />
        <line x1="15" y1="0" x2="15" y2="250" stroke="rgba(255,255,255,0.22)" strokeWidth="0.75" />

        {/* 4. Giant Embossed "IELTS" and Metallic Test Number Image Mark */}
        <g transform="translate(24, 76)">
          {/* Crisp Vector Shadow (Zero GPU Filter Cost) */}
          <text
            x="1"
            y="1.5"
            fontFamily="'Outfit', sans-serif"
            fontSize="32"
            fontWeight="900"
            fill="rgba(0,0,0,0.45)"
            letterSpacing="-0.5"
          >
            IELTS
          </text>
          <text
            x={displayNum >= 10 ? "89" : "95"}
            y="1.5"
            fontFamily="'Outfit', sans-serif"
            fontSize="36"
            fontWeight="900"
            fill="rgba(0,0,0,0.5)"
            letterSpacing="-1"
          >
            {displayNum}
          </text>

          {/* Foreground Lettering */}
          <text
            x="0"
            y="0"
            fontFamily="'Outfit', sans-serif"
            fontSize="32"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="-0.5"
          >
            IELTS
          </text>
          <text
            x={displayNum >= 10 ? "88" : "94"}
            y="0"
            fontFamily="'Outfit', sans-serif"
            fontSize="36"
            fontWeight="900"
            fill={`url(#${coverId}_foil)`}
            letterSpacing="-1"
          >
            {displayNum}
          </text>
        </g>

        {/* 5. Skill Holographic Badge Strip with Test Number */}
        <g transform="translate(24, 94)">
          <rect
            x="0"
            y="0"
            width="152"
            height="22"
            rx="6"
            fill="rgba(0, 0, 0, 0.42)"
            stroke={`url(#${coverId}_foil)`}
            strokeWidth="1"
          />

          {/* Skill-Specific Mini Emblem */}
          {isReading && (
            <g transform="translate(8, 5)" stroke="#ffffff" fill="none" strokeWidth="1.2">
              <path d="M1 2 h4 a3 3 0 0 1 3 3 v6 a3 3 0 0 0 -3 -3 h-4 z" />
              <path d="M15 2 h-4 a3 3 0 0 0 -3 3 v6 a3 3 0 0 1 3 -3 h4 z" />
            </g>
          )}
          {isListening && (
            <g transform="translate(8, 5)" stroke="#ffffff" fill="none" strokeWidth="1.2">
              <path d="M2 8 a6 6 0 0 1 12 0 v3 a2 2 0 0 1 -2 2 h-1 v-4 h3" />
              <path d="M2 11 h3 v-4 h-1 a2 2 0 0 0 -2 2 z" fill="#ffffff" />
            </g>
          )}
          {isWriting && (
            <g transform="translate(8, 5)" stroke="#ffffff" fill="none" strokeWidth="1.2">
              <path d="M12 2 l2 2 -9 9 -3 1 1 -3 z" />
              <path d="M10 4 l2 2" />
            </g>
          )}

          <text
            x="26"
            y="15"
            fontFamily="'Outfit', sans-serif"
            fontSize="8"
            fontWeight="800"
            fill="#ffffff"
            letterSpacing="1.0"
          >
            ACADEMIC {skillLabel} · TEST {displayNum}
          </text>
        </g>

        {/* 6. Authentic Subtitles */}
        <text
          x="24"
          y="136"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="7.5"
          fontWeight="700"
          fill="rgba(255,255,255,0.92)"
          letterSpacing="0.6"
        >
          WITH ANSWERS
        </text>
        <text
          x="24"
          y="148"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="6"
          fontWeight="500"
          fill="rgba(255,255,255,0.65)"
          letterSpacing="0.4"
        >
          AUTHENTIC PRACTICE TESTS
        </text>

        {/* 7. Skill-Tailored Holographic Graphical Illustration */}
        {isReading && (
          <g transform="translate(24, 166)">
            <rect x="0" y="0" width="152" height="46" rx="6" fill="rgba(255,255,255,0.06)" />
            <line x1="12" y1="12" x2="140" y2="12" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="12" y1="20" x2="125" y2="20" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="12" y1="28" x2="135" y2="28" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="12" y1="36" x2="90" y2="36" stroke={palette.accent} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {isListening && (
          <g transform="translate(24, 166)">
            <rect x="0" y="0" width="152" height="46" rx="6" fill="rgba(255,255,255,0.06)" />
            <g transform="translate(14, 23)" stroke={palette.accent} strokeWidth="1.8" strokeLinecap="round">
              <line x1="0" y1="-5" x2="0" y2="5" />
              <line x1="8" y1="-12" x2="8" y2="12" />
              <line x1="16" y1="-8" x2="16" y2="8" />
              <line x1="24" y1="-16" x2="24" y2="16" stroke="#ffffff" />
              <line x1="32" y1="-10" x2="32" y2="10" />
              <line x1="40" y1="-14" x2="40" y2="14" />
              <line x1="48" y1="-6" x2="48" y2="6" />
              <line x1="56" y1="-15" x2="56" y2="15" stroke="#ffffff" />
              <line x1="64" y1="-9" x2="64" y2="9" />
              <line x1="72" y1="-13" x2="72" y2="13" />
              <line x1="80" y1="-7" x2="80" y2="7" />
              <line x1="88" y1="-14" x2="88" y2="14" stroke="#ffffff" />
              <line x1="96" y1="-10" x2="96" y2="10" />
              <line x1="104" y1="-16" x2="104" y2="16" />
              <line x1="112" y1="-6" x2="112" y2="6" />
              <line x1="120" y1="-11" x2="120" y2="11" />
            </g>
          </g>
        )}

        {isWriting && (
          <g transform="translate(24, 166)">
            <rect x="0" y="0" width="152" height="46" rx="6" fill="rgba(255,255,255,0.06)" />
            <g transform="translate(14, 10)">
              <rect x="0" y="16" width="10" height="14" rx="2" fill="rgba(255,255,255,0.3)" />
              <rect x="14" y="8" width="10" height="22" rx="2" fill="rgba(255,255,255,0.5)" />
              <rect x="28" y="2" width="10" height="28" rx="2" fill={palette.accent} />
              <rect x="42" y="10" width="10" height="20" rx="2" fill="rgba(255,255,255,0.4)" />
              <line x1="0" y1="31" x2="56" y2="31" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            </g>
            <g transform="translate(80, 14)">
              <line x1="0" y1="0" x2="58" y2="0" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="0" y1="8" x2="52" y2="8" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="0" y1="16" x2="44" y2="16" stroke={palette.accent} strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* 8. Bottom Authentic Cambridge Footer Pill */}
        <g transform="translate(24, 222)">
          <rect x="0" y="0" width="152" height="16" rx="4" fill="rgba(0,0,0,0.35)" />
          <text
            x="8"
            y="11"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontSize="6"
            fontWeight="700"
            fill="rgba(255,255,255,0.85)"
            letterSpacing="0.4"
          >
            CAMBRIDGE ASSESSMENT
          </text>
          <circle cx="142" cy="8" r="2.5" fill="#34d399" />
        </g>

        {/* 9. Diagonal Liquid Glass Gloss Reflection Overlay */}
        <path
          d="M0,0 L125,0 L35,250 L0,250 Z"
          fill={`url(#${coverId}_sheen)`}
          style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}
        />

        {/* 10. Outer Specular Glass Meniscus Border */}
        <rect
          x="0.5"
          y="0.5"
          width="199"
          height="249"
          rx="10"
          fill="none"
          stroke={`url(#${coverId}_rim)`}
          strokeWidth="1"
          style={{ pointerEvents: 'none' }}
        />
      </svg>
    </div>
  );
}
