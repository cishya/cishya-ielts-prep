/**
 * src/components/SpeakingPartsView.jsx
 *
 * Unified Speaking Parts Hub for Cishya IELTS Prep:
 * - Consolidates Part 1, Part 2, and Part 3 under a single navigation hub
 * - Sub-navigation switcher positioned in the header area with 2-box design per part
 * - Liquid-glass optical active pill indicator matching the main navbar
 * - Seamlessly renders Part1View, MasterStoryView (Part 2), or Part3View
 */

import React, { useState, useRef, useCallback, useLayoutEffect, useEffect } from 'react';
import { MessageSquare, BookOpen, Brain, Sparkles } from 'lucide-react';
import Part1View from './Part1View';
import MasterStoryView from './MasterStoryView';
import Part3View from './Part3View';
import { useTranslation } from '../context/LanguageContext';

export default function SpeakingPartsView({
  activePart = 'part1',
  onSelectPart = null,
  onSaveNote,
  onLaunchSpeakingStudio,
  practiceStats,
  onIncrementTopicPractice,
  onOpenScratchpad,
  user,
  entitlements,
  onRefreshEntitlements,
  onOpenPlans,
  onOpenFeatureLock,
}) {
  const { t, language } = useTranslation();
  const [currentPart, setCurrentPart] = useState(activePart || 'part1');

  // Synchronize if parent explicitly updates activePart
  useEffect(() => {
    if (activePart && activePart !== currentPart) {
      setCurrentPart(activePart);
    }
  }, [activePart]);

  const handleSwitchPart = (partId) => {
    setCurrentPart(partId);
    if (onSelectPart) {
      onSelectPart(partId);
    }
  };

  const PARTS = [
    {
      id: 'part1',
      number: 'Part 1',
      title: 'Topic Vault',
      countBadge: '57 Topics',
      icon: MessageSquare,
      accentColor: '#0284c7',
      bgGlow: 'rgba(56, 189, 248, 0.35)',
    },
    {
      id: 'part2',
      number: 'Part 2',
      title: 'Master Stories',
      countBadge: '35+ Cards',
      icon: BookOpen,
      accentColor: '#059669',
      bgGlow: 'rgba(16, 185, 129, 0.35)',
    },
    {
      id: 'part3',
      number: 'Part 3',
      title: 'Deep Discussion',
      countBadge: '15 Themes',
      icon: Brain,
      accentColor: '#7c3aed',
      bgGlow: 'rgba(168, 85, 247, 0.35)',
    },
  ];

  // Sliding active pill indicator state and refs
  const [sliderStyle, setSliderStyle] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });
  const tabRefs = useRef({});
  const pillsBarRef = useRef(null);

  const updateSlider = useCallback(() => {
    const activeEl = tabRefs.current[currentPart];
    const barEl = pillsBarRef.current;
    if (activeEl && barEl) {
      const activeRect = activeEl.getBoundingClientRect();
      const barRect = barEl.getBoundingClientRect();
      const borderLeft = barEl.clientLeft || 0;
      setSliderStyle((prev) => ({
        left: Math.round(activeRect.left - barRect.left - borderLeft),
        width: Math.round(activeRect.width),
        height: Math.round(activeRect.height),
        ready: prev.width > 0,
      }));
    }
  }, [currentPart, language]);

  useLayoutEffect(() => {
    updateSlider();
  }, [updateSlider]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      updateSlider();
      setSliderStyle((prev) => ({ ...prev, ready: true }));
    });
    window.addEventListener('resize', updateSlider);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateSlider);
    };
  }, [updateSlider]);

  return (
    <div style={{ width: '100%', minHeight: '100vh' }}>
      {/* Sub-navigation Switcher Header Area */}
      <div
        style={{
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          paddingTop: '1.25rem',
          paddingLeft: '1rem',
          paddingRight: '1rem',
          display: 'flex',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 20,
        }}
      >
        <div
          ref={pillsBarRef}
          className="speaking-parts-switcher-bar"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.5rem',
            borderRadius: '9999px',
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.3) 100%)',
            border: '1.8px solid #ffffff',
            boxShadow: 'inset 0 1.5px 2px #ffffff, inset 0 -1.5px 2px rgba(255, 255, 255, 0.45), 0 4px 20px rgba(0, 0, 0, 0.06), 0 0 18px rgba(255, 255, 255, 0.5)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            position: 'relative',
            maxWidth: '100%',
            overflowX: 'auto',
          }}
        >
          {/* Smooth Sliding Active Pill Indicator */}
          {sliderStyle.width > 0 && (
            <div
              className="parts-active-slider"
              style={{
                position: 'absolute',
                left: `${sliderStyle.left}px`,
                top: '50%',
                transform: 'translateY(-50%)',
                width: `${sliderStyle.width}px`,
                height: `${sliderStyle.height}px`,
                borderRadius: '9999px',
                pointerEvents: 'none',
                zIndex: 1,
                opacity: sliderStyle.width > 0 ? 1 : 0,
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(224, 242, 254, 0.95) 100%)',
                border: '1.5px solid #ffffff',
                boxShadow: '0 4px 18px rgba(56, 189, 248, 0.38), inset 0 1.5px 2px #ffffff',
                transition: sliderStyle.ready
                  ? 'left 0.4s cubic-bezier(0.22, 1, 0.36, 1), width 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
                boxSizing: 'border-box',
              }}
            />
          )}

          {/* Part Switcher Boxes (2 boxes design: Part Badge Box + Category Label Box) */}
          {PARTS.map((part) => {
            const Icon = part.icon;
            const isActive = currentPart === part.id;

            return (
              <button
                key={part.id}
                ref={(el) => {
                  tabRefs.current[part.id] = el;
                }}
                onClick={() => handleSwitchPart(part.id)}
                type="button"
                className={`part-switch-btn ${isActive ? 'active' : ''}`}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.45rem 0.9rem',
                  minHeight: '42px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  whiteSpace: 'nowrap',
                  color: isActive ? part.accentColor : 'var(--text-main, #334155)',
                }}
              >
                {/* Box 1: Part Number & Icon Badge */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    background: isActive ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.3)',
                    border: isActive ? `1px solid ${part.accentColor}33` : '1px solid rgba(255, 255, 255, 0.6)',
                    boxShadow: isActive ? `0 2px 8px ${part.bgGlow}` : 'none',
                    fontWeight: 800,
                    fontSize: '0.78rem',
                    letterSpacing: '0.02em',
                  }}
                >
                  <Icon
                    size={14}
                    color={isActive ? part.accentColor : 'currentColor'}
                    style={{
                      filter: isActive ? `drop-shadow(0 0 6px ${part.bgGlow})` : 'none',
                    }}
                  />
                  <span>{part.number}</span>
                </div>

                {/* Box 2: Category Title & Count Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: isActive ? 800 : 700,
                    }}
                  >
                    {part.title}
                  </span>
                  <span
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      padding: '0.12rem 0.45rem',
                      borderRadius: '99px',
                      background: isActive ? `${part.accentColor}18` : 'rgba(0, 0, 0, 0.05)',
                      color: isActive ? part.accentColor : 'var(--text-muted, #64748b)',
                      border: isActive ? `1px solid ${part.accentColor}33` : '1px solid transparent',
                    }}
                  >
                    {part.countBadge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Active Part View */}
      <div style={{ animation: 'fadeIn 0.28s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {currentPart === 'part1' && (
          <Part1View
            onSaveNote={onSaveNote}
            onLaunchSpeakingStudio={onLaunchSpeakingStudio}
            practiceStats={practiceStats}
            onIncrementTopicPractice={onIncrementTopicPractice}
            user={user}
            onOpenPlans={onOpenPlans}
            onOpenFeatureLock={onOpenFeatureLock}
          />
        )}

        {currentPart === 'part2' && (
          <MasterStoryView
            onSaveNote={onSaveNote}
            onLaunchSpeakingStudio={onLaunchSpeakingStudio}
            practiceStats={practiceStats}
            onIncrementTopicPractice={onIncrementTopicPractice}
            onOpenScratchpad={onOpenScratchpad}
            user={user}
            entitlements={entitlements}
            onRefreshEntitlements={onRefreshEntitlements}
            onOpenPlans={onOpenPlans}
            onOpenFeatureLock={onOpenFeatureLock}
          />
        )}

        {currentPart === 'part3' && (
          <Part3View
            onSaveNote={onSaveNote}
            onLaunchSpeakingStudio={onLaunchSpeakingStudio}
            practiceStats={practiceStats}
            onIncrementTopicPractice={onIncrementTopicPractice}
            user={user}
            onOpenPlans={onOpenPlans}
            onOpenFeatureLock={onOpenFeatureLock}
          />
        )}
      </div>

      <style>{`
        html:not([data-theme='liquid-glass']) .speaking-parts-switcher-bar {
          background: rgba(15, 23, 42, 0.75) !important;
          border-color: rgba(255, 255, 255, 0.12) !important;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4) !important;
        }
        html:not([data-theme='liquid-glass']) .parts-active-slider {
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.35) 0%, rgba(129, 140, 248, 0.35) 100%) !important;
          border-color: rgba(56, 189, 248, 0.85) !important;
          box-shadow: 0 0 18px rgba(56, 189, 248, 0.45) !important;
        }
        @media (max-width: 768px) {
          .part-switch-btn {
            padding: 0.35rem 0.6rem !important;
            gap: 0.3rem !important;
          }
        }
      `}</style>
    </div>
  );
}
