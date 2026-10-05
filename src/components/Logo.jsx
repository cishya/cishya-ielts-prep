import React from 'react';

export default function Logo({ size = "md", showSub = true, className = "" }) {
  let iconSize = 42;
  let textSize = "1.08rem";
  let subSize = "0.72rem";

  if (typeof size === 'number') {
    iconSize = size;
    textSize = `${Math.max(0.85, size * 0.026)}rem`;
    subSize = `${Math.max(0.62, size * 0.016)}rem`;
  } else if (size === "sm") {
    iconSize = 38;
    textSize = "0.98rem";
    subSize = "0.68rem";
  } else if (size === "header") {
    iconSize = 48; // Bigger logo that fits cleanly into navbar height
    textSize = "1.12rem";
    subSize = "0.74rem";
  } else if (size === "lg") {
    iconSize = 56;
    textSize = "1.32rem";
    subSize = "0.82rem";
  }

  return (
    <div 
      className={`inline-flex items-center select-none ${className}`} 
      style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '0.45rem', 
        flexShrink: 0,
        whiteSpace: 'nowrap'
      }}
    >
      {/* App Logo: User's Crystal Diamond C with glowing border */}
      <div 
        style={{
          width: iconSize,
          height: iconSize,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: iconSize >= 48 ? '14px' : '11px',
          background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)',
          boxShadow: '0 0 20px rgba(56, 189, 248, 0.4), 0 2px 6px rgba(0, 0, 0, 0.15)',
          border: '1.5px solid rgba(56, 189, 248, 0.8)',
          flexShrink: 0,
          overflow: 'hidden'
        }}
      >
        <img 
          src="/logo.jpg" 
          alt="cishya ielts prep logo" 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'contain',
            transform: 'scale(1.05)'
          }} 
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      </div>

      {/* Brand Text + Subtitle with White Border and subtle unnoticeable black glow */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flexShrink: 0, marginLeft: '-2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', lineHeight: 1.15 }}>
          <span style={{ 
            fontFamily: "'Outfit', sans-serif", 
            fontWeight: 900, 
            fontSize: textSize,
            letterSpacing: '0.04em',
            color: '#ffffff',
            WebkitTextStroke: '0.8px #ffffff',
            paintOrder: 'stroke fill',
            textShadow: '0 0 3px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.25)',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap'
          }}>
            CISHYA IELTS <span style={{ color: '#d946ef', WebkitTextStroke: '0.8px #ffffff', paintOrder: 'stroke fill' }}>PREP</span>
          </span>
        </div>

        {showSub && (
          <span 
            className="logo-subtitle"
            style={{
              fontSize: subSize,
              fontWeight: 800,
              color: '#ffffff',
              WebkitTextStroke: '0.5px #ffffff',
              paintOrder: 'stroke fill',
              textShadow: '0 0 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)',
              letterSpacing: '0.04em',
              marginTop: '0.12rem',
              whiteSpace: 'nowrap'
            }}
          >
            Speaking Studio
          </span>
        )}
      </div>
    </div>
  );
}
