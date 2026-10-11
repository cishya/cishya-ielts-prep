/**
 * components/landing/LiquidCard3D.jsx
 * Reusable interactive 3D card wrapper with cursor tilt, liquid sheen spotlight,
 * and 3D scroll-driven opening entrance animations.
 */

import React, { useRef, useState, useEffect } from 'react';

export default function LiquidCard3D({
  children,
  className = '',
  style = {},
  tiltFactor = 10,
  glare = true,
  slideDirection = 'up', // 'up' | 'left' | 'right' | 'flip' | 'none'
  delay = 0,
}) {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState('');
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50, opacity: 0 });
  const [isVisible, setIsVisible] = useState(false);

  // 3D Scroll Intersection Observer to trigger opening perspective
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    // Accessibility check
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.06, rootMargin: '60px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation (-tiltFactor to +tiltFactor deg)
    const rotateX = ((centerY - y) / centerY) * tiltFactor;
    const rotateY = ((x - centerX) / centerX) * tiltFactor;

    setTransformStyle(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px) scale3d(1.012, 1.012, 1.012)`
    );

    if (glare) {
      setGlarePosition({
        x: (x / rect.width) * 100,
        y: (y / rect.height) * 100,
        opacity: 0.28,
      });
    }
  };

  const handleMouseLeave = () => {
    setTransformStyle('');
    setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`liquid-3d-card ${className} ${isVisible ? 'is-slide-visible' : 'is-slide-hidden'}`}
      data-slide={slideDirection}
      style={{
        transform: transformStyle || undefined,
        transition: transformStyle
          ? 'transform 0.15s ease-out'
          : `all 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${!isVisible ? '0ms' : `${delay}ms`}`,
        transformStyle: 'preserve-3d',
        position: 'relative',
        ...style,
      }}
    >
      {children}

      {/* Dynamic Chromatic Liquid Glass Optical Glare Follower */}
      {glare && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            overflow: 'hidden',
            pointerEvents: 'none',
            background: `radial-gradient(circle 380px at ${glarePosition.x}% ${glarePosition.y}%, 
              rgba(255, 255, 255, ${glarePosition.opacity * 1.35}) 0%, 
              rgba(56, 189, 248, ${glarePosition.opacity * 0.7}) 22%, 
              rgba(192, 132, 252, ${glarePosition.opacity * 0.45}) 42%, 
              rgba(52, 211, 153, ${glarePosition.opacity * 0.25}) 58%, 
              transparent 76%
            )`,
            transition: 'opacity 0.22s ease',
            zIndex: 10,
            mixBlendMode: 'overlay',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
