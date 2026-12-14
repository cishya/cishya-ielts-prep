import React from 'react';

/**
 * Visual Cover Artwork for Interactive Games Category
 * Features: High-resolution custom generated 3D crystal puzzle artwork with glowing runes & speed chips.
 */
export function InteractiveCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '190px',
        overflow: 'hidden',
        borderRadius: '18px 18px 0 0',
        background: '#090e1d',
      }}
    >
      <img
        src="/assets/arcade/interactive-puzzle.jpg"
        alt="Interactive Puzzle & Brain Games"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="arcade-cover-img"
      />

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(8, 14, 30, 0.1) 0%, rgba(8, 14, 30, 0.35) 55%, rgba(15, 23, 42, 0.95) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating Holographic Badge (Top-Left) */}
      <div
        style={{
          position: 'absolute',
          top: '0.85rem',
          left: '0.85rem',
          display: 'flex',
          gap: '0.45rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 800,
            padding: '0.22rem 0.6rem',
            background: 'rgba(6, 182, 212, 0.28)',
            borderColor: 'rgba(56, 189, 248, 0.55)',
            color: '#e0f2fe',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            letterSpacing: '0.03em',
          }}
        >
          <span>🧩</span>
          <span>PUZZLE DRILLS</span>
        </span>

        <span
          className="glass-badge"
          style={{
            fontSize: '0.66rem',
            fontWeight: 700,
            padding: '0.22rem 0.55rem',
            background: 'rgba(15, 23, 42, 0.65)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            color: '#38bdf8',
            backdropFilter: 'blur(16px)',
          }}
        >
          ⚡ 45s SPEED
        </span>
      </div>

      {/* Specular bottom border */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #06b6d4, #818cf8, transparent)',
        }}
      />
    </div>
  );
}

/**
 * Visual Cover Artwork for 3D Games Category
 * Features: High-fidelity cinematic anime landscape with walled fortress and colossal tree (Image 2).
 */
export function ThreeDCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '190px',
        overflow: 'hidden',
        borderRadius: '18px 18px 0 0',
        background: '#04161a',
      }}
    >
      <img
        src="/assets/arcade/3d-game-cover.jpg"
        alt="3D Spatial Engine & Landscape World"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="arcade-cover-img"
      />

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6, 34, 43, 0.1) 0%, rgba(6, 34, 43, 0.35) 55%, rgba(15, 23, 42, 0.95) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating Holographic Badge (Top-Left) */}
      <div
        style={{
          position: 'absolute',
          top: '0.85rem',
          left: '0.85rem',
          display: 'flex',
          gap: '0.45rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 800,
            padding: '0.22rem 0.6rem',
            background: 'rgba(16, 185, 129, 0.28)',
            borderColor: 'rgba(52, 211, 153, 0.55)',
            color: '#ecfdf5',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            letterSpacing: '0.03em',
          }}
        >
          <span>🎮</span>
          <span>3D SPATIAL</span>
        </span>

        <span
          className="glass-badge"
          style={{
            fontSize: '0.66rem',
            fontWeight: 700,
            padding: '0.22rem 0.55rem',
            background: 'rgba(15, 23, 42, 0.65)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            color: '#34d399',
            backdropFilter: 'blur(16px)',
          }}
        >
          WEBGL 3D
        </span>
      </div>

      {/* Specular bottom border */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #10b981, #06b6d4, transparent)',
        }}
      />
    </div>
  );
}

/**
 * Visual Cover Artwork for 2D Games Category
 * Features: Authentic 2D adventure puzzle illustration with gears, cliffside ladders, and ancient runes (Image 1).
 */
export function TwoDCoverArt() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '190px',
        overflow: 'hidden',
        borderRadius: '18px 18px 0 0',
        background: '#190a23',
      }}
    >
      <img
        src="/assets/arcade/2d-game-cover.jpg"
        alt="2D Adventure & Retro Puzzle"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="arcade-cover-img"
      />

      {/* Atmospheric depth & bottom blend gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(37, 9, 48, 0.1) 0%, rgba(37, 9, 48, 0.35) 55%, rgba(15, 23, 42, 0.95) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating Holographic Badge (Top-Left) */}
      <div
        style={{
          position: 'absolute',
          top: '0.85rem',
          left: '0.85rem',
          display: 'flex',
          gap: '0.45rem',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <span
          className="glass-badge"
          style={{
            fontSize: '0.68rem',
            fontWeight: 800,
            padding: '0.22rem 0.6rem',
            background: 'rgba(236, 72, 153, 0.28)',
            borderColor: 'rgba(244, 114, 182, 0.55)',
            color: '#fdf2f8',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            letterSpacing: '0.03em',
          }}
        >
          <span>🕹️</span>
          <span>2D ADVENTURE</span>
        </span>

        <span
          className="glass-badge"
          style={{
            fontSize: '0.66rem',
            fontWeight: 700,
            padding: '0.22rem 0.55rem',
            background: 'rgba(15, 23, 42, 0.65)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            color: '#f472b6',
            backdropFilter: 'blur(16px)',
          }}
        >
          8-BIT RETRO
        </span>
      </div>

      {/* Specular bottom border */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #ec4899, #a855f7, transparent)',
        }}
      />
    </div>
  );
}
