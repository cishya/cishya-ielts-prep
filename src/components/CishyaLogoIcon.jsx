import React from 'react';

/**
 * CishyaLogoIcon.jsx
 * High-fidelity representation of the Cishya dynamic double-crescent "C" emblem,
 * cleanly centered and fitted within a frosted glass circular badge.
 */
export default function CishyaLogoIcon({
  size = 36,
  withBadge = true,
  animated = false,
  className = '',
  style = {},
}) {
  const badgeSize = size;

  return (
    <div
      className={`cishya-logo-wrapper ${className}`}
      style={{
        width: badgeSize,
        height: badgeSize,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
      aria-label="Cishya Logo"
    >
      {/* Badge Container or Floating Emblem */}
      <div
        className={withBadge ? 'cishya-logo-badge' : ''}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderRadius: withBadge ? '50%' : 'none',
        }}
      >
        {/* The Authentic High-Res Transparent Logo Mark */}
        <img
          src="/cishya-logo.png"
          alt="Cishya Emblem"
          className="cishya-logo-img"
        />
      </div>
    </div>
  );
}
