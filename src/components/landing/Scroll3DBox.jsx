/**
 * components/landing/Scroll3DBox.jsx
 * Cinematic 3D Scroll-Driven Opening Animation Container.
 *
 * As the visitor scrolls down the homepage, each wrapped box or content
 * element unfolds and swings open in 3D perspective with physical depth,
 * spring-like deceleration, and a luminous liquid glass shimmer wave.
 *
 * Modes:
 * - 'up': Unfolds open from bottom hinge with 28deg 3D tilt and elevation.
 * - 'left': Swings open like a 3D portal door from the left edge (-32deg Y rotation).
 * - 'right': Swings open like a 3D portal door from the right edge (+32deg Y rotation).
 * - 'header': Gentle floating 3D perspective elevation designed for section headers.
 * - 'flip': Dynamic 3D flip-open with Z-depth translation.
 */

import React, { useRef, useState, useEffect } from 'react';

export default function Scroll3DBox({
  children,
  className = '',
  style = {},
  direction = 'up', // 'up' | 'left' | 'right' | 'header' | 'flip'
  delay = 0,
}) {
  const boxRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    // Accessibility: instant open for users who prefer reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsOpen(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOpen(entry.isIntersecting);
      },
      { threshold: 0.06, rootMargin: '60px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={`scroll-3d-open ${className} ${isOpen ? 'is-3d-opened' : 'is-3d-closed'}`}
      data-3d-open={direction}
      style={{
        transitionDelay: isOpen ? `${delay}ms` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
