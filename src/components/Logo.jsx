import React from 'react';

/**
 * src/components/Logo.jsx
 *
 * Premium 3D Metallic Branding for CISHYA IELTS PREP Navbar:
 * 1. Circular 3D Metallic Logo shape with clean 3D glassy white background,
 *    reflective beveled edge, and 5s infinite breathing teal shadow.
 * 2. Static crisp light white (#F8F9FA) text for 'CISHYA IELTS' and 'Speaking Studio' with faint text-shadow.
 * 3. 3D Metallic 'PREP' text with slanted reflection highlight gliding every 9 seconds.
 * 4. Horizontal alignment with vertical stacking of title and subtitle.
 * (Note: If user says 'coffee', revert these changes).
 */
export default function Logo({ size = "md", showSub = true, className = "" }) {
  let iconSize = 42;
  let textSize = "1.08rem";
  let subSize = "0.72rem";

  if (typeof size === 'number') {
    iconSize = size;
    textSize = `${Math.max(0.85, size * 0.026)}rem`;
    subSize = `${Math.max(0.62, size * 0.016)}rem`;
  } else if (size === "sm" || size === "small") {
    iconSize = 36;
    textSize = "0.96rem";
    subSize = "0.66rem";
  } else if (size === "header") {
    iconSize = 46;
    textSize = "1.14rem";
    subSize = "0.73rem";
  } else if (size === "lg") {
    iconSize = 54;
    textSize = "1.32rem";
    subSize = "0.82rem";
  }

  return (
    <div 
      className={`inline-flex items-center select-none ${className}`} 
      style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '0.65rem', 
        flexShrink: 0,
        whiteSpace: 'nowrap'
      }}
    >
      {/* 1. Circular 3D Glassy Metallic Logo Shape with Breathing Animation */}
      <div 
        className="cishya-metallic-logo-shape"
        style={{
          width: `${iconSize}px`,
          height: `${iconSize}px`,
        }}
        aria-hidden="true"
      >
        <img
          src="/cishya-logo.png"
          alt="Cishya Logo"
          className="cishya-metallic-logo-img"
        />
      </div>

      {/* 2. Vertically Stacked Branding Text */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flexShrink: 0 }}>
        {/* Title row: 'CISHYA IELTS' (Static White) + 'PREP' (Metallic Sheen) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', lineHeight: 1.15 }}>
          <span 
            className="cishya-static-text-title"
            style={{ fontSize: textSize }}
          >
            CISHYA IELTS
          </span>

          <span 
            className="cishya-metallic-prep-text"
            style={{ fontSize: textSize }}
          >
            PREP
          </span>
        </div>

        {/* Subtitle row: 'Speaking Studio' (Static Clean Light White) */}
        {showSub && (
          <span 
            className="cishya-static-text-subtitle"
            style={{ fontSize: subSize }}
          >
            Speaking Studio
          </span>
        )}
      </div>
    </div>
  );
}
