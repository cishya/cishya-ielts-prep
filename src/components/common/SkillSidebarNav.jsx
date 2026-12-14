/**
 * src/components/common/SkillSidebarNav.jsx
 *
 * Dedicated fixed-position luxury liquid-glass sidebar navigation component for IELTS skill modules:
 * Reading, Listening, and Writing.
 *
 * Features:
 * - High-contrast black typography: Labels, titles, subtitles, and badges are styled in black
 *   for crystal-clear readability against the liquid-glass background.
 * - Truly fixed positioning: Stays permanently pinned on the left side of the screen at top: 6.5rem,
 *   never scrolls away or disappears, with fluid active indicator and liquid meniscus border.
 * - Perfectly synced horizontal coordinates: Automatically computes left offset from the container placeholder
 *   so it aligns seamlessly on all display widths (1080p, 1440p, Ultrawide, Laptops).
 * - Fully responsive: Fixed vertical sidebar on desktop (>= 960px), in-flow horizontal grid on mobile (< 960px).
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Dumbbell,
  Sparkles,
  Target,
  Landmark,
  Globe,
  Zap,
  Gauge,
  BarChart2,
  PenTool,
  Timer,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

/**
 * Animated Visual Badge Renderer:
 * Converts text badges like 'Trainer', 'Vocab', 'Drill', 'Bank', 'Hot', 'Audio', 'Intl', 'Sprint', 'Speed', 'AI', '150w', '250w', '60m'
 * into compact, beautifully styled micro-jewels with fluid CSS animations.
 */
function NavBadgeVisual({ badge, isActive, accentColor, accentRgba }) {
  if (badge === undefined || badge === null || badge === '') return null;

  const key = String(badge).trim().toLowerCase();

  // 1. Trainer Badge (Gym Dumbbell with subtle tilt & pump)
  if (key === 'trainer') {
    return (
      <span
        className="skill-badge-visual skill-badge-trainer"
        title="Interactive Trainer Module"
        aria-label="Trainer Module"
      >
        <Dumbbell className="badge-anim-trainer" size={13} />
      </span>
    );
  }

  // 2. Vocab Badge (Sparkle Word Gem with twinkle glow)
  if (key === 'vocab') {
    return (
      <span
        className="skill-badge-visual skill-badge-vocab"
        title="Vocabulary Builder"
        aria-label="Vocabulary Builder"
      >
        <Sparkles className="badge-anim-vocab" size={13} />
      </span>
    );
  }

  // 3. Drill Badge (Target Radar with pulsing scan ping)
  if (key === 'drill') {
    return (
      <span
        className="skill-badge-visual skill-badge-drill"
        title="Speed & Precision Drill"
        aria-label="Speed Drill"
      >
        <Target className="badge-anim-drill" size={13} />
      </span>
    );
  }

  // 4. Bank Badge (Treasury Landmark with subtle gold gleam)
  if (key === 'bank') {
    return (
      <span
        className="skill-badge-visual skill-badge-bank"
        title="Knowledge & Collocation Bank"
        aria-label="Knowledge Bank"
      >
        <Landmark className="badge-anim-bank" size={13} />
      </span>
    );
  }

  // 5. Hot Badge (Flame with dancing flicker pulse)
  if (key === 'hot') {
    return (
      <span
        className="skill-badge-visual skill-badge-hot"
        title="Hot & Trending Practice"
        aria-label="Hot Module"
      >
        <Flame className="badge-anim-hot" size={13} />
      </span>
    );
  }

  // 6. Audio Badge (3-bar animated micro-equalizer)
  if (key === 'audio') {
    return (
      <span
        className="skill-badge-visual skill-badge-audio"
        title="Audio Podcast Studio"
        aria-label="Audio Module"
      >
        <div className="badge-eq-bars">
          <span className="eq-bar eq-bar-1" />
          <span className="eq-bar eq-bar-2" />
          <span className="eq-bar eq-bar-3" />
        </div>
      </span>
    );
  }

  // 7. Intl Badge (Rotating global sphere)
  if (key === 'intl') {
    return (
      <span
        className="skill-badge-visual skill-badge-intl"
        title="International Accents"
        aria-label="International Accents"
      >
        <Globe className="badge-anim-intl" size={13} />
      </span>
    );
  }

  // 8. Sprint Badge (Pulsing speed lightning)
  if (key === 'sprint') {
    return (
      <span
        className="skill-badge-visual skill-badge-sprint"
        title="Rapid Sprint Challenge"
        aria-label="Rapid Sprint"
      >
        <Zap className="badge-anim-sprint" size={13} />
      </span>
    );
  }

  // 9. Speed Badge (Speedometer rocking gauge)
  if (key === 'speed') {
    return (
      <span
        className="skill-badge-visual skill-badge-speed"
        title="WPM Speed Pacer"
        aria-label="Speed Pacer"
      >
        <Gauge className="badge-anim-speed" size={13} />
      </span>
    );
  }

  // 10. AI Badge (Neural sparkle with breathing shimmer)
  if (key === 'ai') {
    return (
      <span
        className="skill-badge-visual skill-badge-ai"
        title="AI-Powered Evaluator"
        aria-label="AI Evaluator"
      >
        <Sparkles className="badge-anim-ai" size={13} />
      </span>
    );
  }

  // 11. 150w / Task 1 Badge (Rising mini bar chart)
  if (key === '150w') {
    return (
      <span
        className="skill-badge-visual skill-badge-chart"
        title="Task 1 Charts & Tables (150 words)"
        aria-label="Task 1 Charts"
      >
        <BarChart2 className="badge-anim-chart" size={13} />
      </span>
    );
  }

  // 12. 250w / Task 2 Badge (Writing pen quill)
  if (key === '250w') {
    return (
      <span
        className="skill-badge-visual skill-badge-pen"
        title="Task 2 Essay Writing (250 words)"
        aria-label="Task 2 Essay"
      >
        <PenTool className="badge-anim-pen" size={13} />
      </span>
    );
  }

  // 13. 60m / Exam Badge (Ticking timer)
  if (key === '60m') {
    return (
      <span
        className="skill-badge-visual skill-badge-timer"
        title="Full 60-min Exam Simulation"
        aria-label="60-minute Exam"
      >
        <Timer className="badge-anim-timer" size={13} />
      </span>
    );
  }

  // Default: Numeric count badge
  return (
    <span
      className="skill-nav-badge skill-badge-count"
      style={{
        fontSize: '0.72rem',
        fontWeight: 800,
        minWidth: '26px',
        height: '24px',
        padding: '0 0.5rem',
        borderRadius: '99px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: isActive
          ? `linear-gradient(135deg, rgba(${accentRgba}, 0.35) 0%, rgba(${accentRgba}, 0.15) 100%)`
          : 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(12px)',
        border: isActive
          ? `1.2px solid rgba(${accentRgba}, 0.65)`
          : '1px solid rgba(0, 0, 0, 0.08)',
        color: '#000000',
        marginLeft: '0.5rem',
        flexShrink: 0,
        boxShadow: isActive
          ? `0 0 12px rgba(${accentRgba}, 0.35), inset 0 1px 1px #ffffff`
          : 'inset 0 1px 1px rgba(255, 255, 255, 0.8)',
      }}
    >
      {badge}
    </span>
  );
}

export default function SkillSidebarNav({
  title = 'NAVIGATION',
  subtitle = 'Practice Modules',
  items = [],
  activeId,
  onSelect,
  accentColor = 'var(--accent-cyan, #06b6d4)',
  accentRgba = '6, 182, 212',
  collapsible = false,
  autoCollapseMs = null,
  collapsedWidth = '92px',
  expandedWidth = '280px',
}) {
  const asideRef = useRef(null);
  const [fixedLeft, setFixedLeft] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const autoCollapseTimerRef = useRef(null);

  // Auto-collapse after autoCollapseMs if specified (e.g. 5000ms for Reading)
  useEffect(() => {
    if (autoCollapseMs && autoCollapseMs > 0) {
      autoCollapseTimerRef.current = setTimeout(() => {
        setIsCollapsed(true);
      }, autoCollapseMs);
    }
    return () => {
      if (autoCollapseTimerRef.current) {
        clearTimeout(autoCollapseTimerRef.current);
        autoCollapseTimerRef.current = null;
      }
    };
  }, [autoCollapseMs]);

  const handleToggleCollapse = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    // Cancel pending auto-collapse timer on user's manual action
    if (autoCollapseTimerRef.current) {
      clearTimeout(autoCollapseTimerRef.current);
      autoCollapseTimerRef.current = null;
    }
    setIsCollapsed((prev) => !prev);
  };

  useEffect(() => {
    const updatePosition = () => {
      if (typeof window !== 'undefined' && window.innerWidth >= 960 && asideRef.current) {
        const rect = asideRef.current.getBoundingClientRect();
        if (rect.left > 0) {
          setFixedLeft((prev) => (prev !== null && Math.abs(prev - rect.left) < 1 ? prev : rect.left));
        }
      } else {
        setFixedLeft(null);
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });

    // Settle after transition finishes without mid-animation React re-renders
    const t3 = setTimeout(updatePosition, 460);

    return () => {
      clearTimeout(t3);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isCollapsed]);

  const isCurrentlyCollapsed = (collapsible || (autoCollapseMs && autoCollapseMs > 0)) && isCollapsed;
  const currentWidth = isCurrentlyCollapsed ? collapsedWidth : expandedWidth;

  return (
    <aside
      ref={asideRef}
      className={`skill-sidebar-wrapper ${isCurrentlyCollapsed ? 'is-collapsed' : 'is-expanded'}`}
      style={{
        width: currentWidth,
        flexShrink: 0,
        position: 'relative',
        transition: 'width 0.42s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        className={`glass-panel skill-sidebar-fixed-panel ${isCurrentlyCollapsed ? 'is-collapsed' : 'is-expanded'}`}
        style={{
          width: currentWidth,
          position: fixedLeft !== null ? 'fixed' : 'relative',
          top: fixedLeft !== null ? '6.5rem' : 'auto',
          left: fixedLeft !== null ? `${fixedLeft}px` : 'auto',
          zIndex: 40,
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.45)',
          backdropFilter: 'blur(30px) saturate(180%)',
          WebkitBackdropFilter: 'blur(30px) saturate(180%)',
          border: '1.5px solid rgba(255, 255, 255, 0.75)',
          boxShadow: '0 18px 45px -8px rgba(0, 0, 0, 0.18), 0 4px 12px 0 rgba(0, 0, 0, 0.08), inset 0 2px 2.5px 0 rgba(255, 255, 255, 0.95)',
          maxHeight: 'calc(100vh - 7.5rem)',
          transition: 'width 0.42s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease, box-shadow 0.2s ease',
          boxSizing: 'border-box',
          overflow: 'visible',
        }}
      >
        {/* Inner scrolling container: clips content cleanly while allowing toggle tab to protrude */}
        <div
          className="skill-sidebar-scroll-container"
          style={{
            width: '100%',
            maxHeight: 'calc(100vh - 7.5rem)',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            padding: isCurrentlyCollapsed ? '1.25rem 0.75rem' : '1.25rem 1rem',
            borderRadius: '20px',
            boxSizing: 'border-box',
            transition: 'padding 0.3s ease',
          }}
        >
          {/* Sidebar Header Title */}
          <div
            style={{
              padding: isCurrentlyCollapsed ? '0.25rem 0.2rem 0.85rem 0.2rem' : '0.25rem 0.5rem 0.85rem 0.5rem',
              borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
              marginBottom: '0.75rem',
              transition: 'padding 0.3s ease',
            }}
          >
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span className="skill-sidebar-title" style={{ color: '#000000', fontWeight: 800 }}>{title}</span>
              {!isCurrentlyCollapsed && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '99px',
                    background: `rgba(${accentRgba}, 0.22)`,
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    color: '#000000',
                    fontWeight: 800,
                    flexShrink: 0,
                    marginLeft: '0.5rem',
                  }}
                >
                  {items.length} Modules
                </span>
              )}
            </div>
            {subtitle && (
              <div
                className="skill-sidebar-subtitle"
                style={{
                  fontSize: '0.82rem',
                  color: '#000000',
                  fontWeight: 700,
                  marginTop: '0.25rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {subtitle}
              </div>
            )}
          </div>

          {/* Vertical Stack of Menu Boxes */}
          <nav
            className="skill-nav-items-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
            }}
          >
            {items.map((item) => {
              const isActive = activeId === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => onSelect(item.id)}
                  type="button"
                  title={`${item.label}${item.sublabel ? ` — ${item.sublabel}` : ''}`}
                  className={`skill-nav-box ${isActive ? 'active' : ''} ${isCurrentlyCollapsed ? 'is-collapsed' : ''}`}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCurrentlyCollapsed ? 'flex-start' : 'space-between',
                    padding: isCurrentlyCollapsed ? '0.75rem 0.65rem' : '0.85rem 0.95rem',
                    borderRadius: '14px',
                    border: isActive
                      ? `1.5px solid rgba(${accentRgba}, 0.7)`
                      : '1px solid rgba(0, 0, 0, 0.08)',
                    background: isActive
                      ? `linear-gradient(135deg, rgba(${accentRgba}, 0.28) 0%, rgba(${accentRgba}, 0.12) 100%)`
                      : 'rgba(255, 255, 255, 0.35)',
                    color: '#000000',
                    cursor: 'pointer',
                    textAlign: 'left',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: isActive
                      ? `0 6px 20px -4px rgba(${accentRgba}, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.6)`
                      : 'none',
                    '--active-accent-rgba': accentRgba,
                  }}
                >
                  {/* Active indicator bar on the left */}
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '18%',
                        bottom: '18%',
                        width: '3.5px',
                        borderRadius: '0 4px 4px 0',
                        background: accentColor,
                        boxShadow: `0 0 10px ${accentColor}`,
                      }}
                    />
                  )}

                  {/* Left: Icon + Label */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: 1 }}>
                    {Icon && (
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '9px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          background: isActive
                            ? `rgba(${accentRgba}, 0.25)`
                            : 'rgba(0, 0, 0, 0.06)',
                          color: isActive ? accentColor : '#0f172a',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Icon size={16} />
                      </div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        className="skill-nav-label"
                        style={{
                          fontSize: '0.875rem',
                          fontWeight: isActive ? 800 : 700,
                          color: '#000000',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.label}
                      </div>
                      {item.sublabel && (
                        <div
                          className="skill-nav-sublabel"
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 500,
                            color: '#1e293b',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            marginTop: '1px',
                          }}
                        >
                          {item.sublabel}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Animated Visual Badge or Count (shown in expanded state) */}
                  {!isCurrentlyCollapsed && (
                    <NavBadgeVisual
                      badge={item.badge}
                      isActive={isActive}
                      accentColor={accentColor}
                      accentRgba={accentRgba}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Animated Arrow (Pure Icon with Simple Directional Animation, No Layer) */}
        {(collapsible || (autoCollapseMs && autoCollapseMs > 0)) && (
          <button
            type="button"
            onClick={handleToggleCollapse}
            className={`skill-sidebar-toggle-btn ${isCurrentlyCollapsed ? 'collapsed' : 'expanded'}`}
            title={isCurrentlyCollapsed ? 'Expand navigation (click to show full navigation)' : 'Shrink navigation (click to give more space to content)'}
            aria-label={isCurrentlyCollapsed ? 'Expand navigation' : 'Shrink navigation'}
            style={{
              position: 'absolute',
              top: '50%',
              left: 'calc(100% + 3px)',
              transform: 'translateY(-50%)',
              width: '28px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              cursor: 'pointer',
              zIndex: 60,
              padding: 0,
              outline: 'none',
            }}
          >
            {isCurrentlyCollapsed ? (
              <ChevronRight
                size={22}
                strokeWidth={2.8}
                className="skill-sidebar-liquid-arrow arrow-nudge-right"
              />
            ) : (
              <ChevronLeft
                size={22}
                strokeWidth={2.8}
                className="skill-sidebar-liquid-arrow arrow-nudge-left"
              />
            )}
          </button>
        )}
      </div>

      <style>{`
        .skill-sidebar-fixed-panel::-webkit-scrollbar {
          display: none;
        }
        .skill-sidebar-fixed-panel .skill-sidebar-title,
        .skill-sidebar-fixed-panel .skill-sidebar-subtitle,
        .skill-sidebar-fixed-panel .skill-nav-label {
          color: #000000 !important;
        }
        .skill-sidebar-fixed-panel .skill-nav-sublabel {
          color: #1e293b !important;
        }
        .skill-nav-box:hover:not(.active) {
          background: rgba(255, 255, 255, 0.6) !important;
          border-color: rgba(0, 0, 0, 0.22) !important;
          transform: translateX(3px);
          color: #000000 !important;
        }

        /* =====================================================================
           HYPER-REALISTIC LIQUID GLASS VISUAL BADGES (Platform Vibe)
           ===================================================================== */
        .skill-badge-visual {
          min-width: 28px;
          height: 26px;
          padding: 0 6px;
          border-radius: 99px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-left: 0.5rem;
          position: relative;
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          border: 1.2px solid rgba(255, 255, 255, 0.85);
          box-shadow: 
            inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1.5px 2px 0 rgba(0, 0, 0, 0.06),
            0 2px 6px -1px rgba(0, 0, 0, 0.08);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Glass Meniscus Specular Arc on top of badge */
        .skill-badge-visual::before {
          content: '';
          position: absolute;
          top: 1px;
          left: 18%;
          right: 18%;
          height: 38%;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.1) 100%);
          border-radius: 99px;
          pointer-events: none;
        }

        .skill-nav-box:hover .skill-badge-visual {
          transform: scale(1.08);
          box-shadow: 
            inset 0 1.5px 2px 0 #ffffff,
            inset 0 -1.5px 2px 0 rgba(0, 0, 0, 0.06),
            0 4px 12px -2px rgba(0, 0, 0, 0.12);
        }

        .skill-nav-box.active .skill-badge-visual {
          border-color: rgba(255, 255, 255, 0.95);
          box-shadow: 
            inset 0 1.5px 2.5px 0 #ffffff,
            inset 0 -1.5px 2px 0 rgba(0, 0, 0, 0.05),
            0 3px 12px 0 rgba(var(--active-accent-rgba, 6, 182, 212), 0.35);
        }

        /* 1. Trainer Badge (Dumbbell) — Frosted Amber Glass */
        .skill-badge-trainer {
          background: linear-gradient(135deg, rgba(254, 243, 199, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(253, 230, 138, 0.5) 100%);
          border-color: rgba(245, 158, 11, 0.35);
          color: #b45309;
        }
        .badge-anim-trainer {
          animation: badgeTrainerTilt 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeTrainerTilt {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-12deg) scale(1.08); }
          75% { transform: rotate(12deg) scale(1.08); }
        }

        /* 2. Vocab Badge (Sparkles) — Frosted Amethyst Glass */
        .skill-badge-vocab {
          background: linear-gradient(135deg, rgba(243, 232, 255, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(233, 213, 255, 0.5) 100%);
          border-color: rgba(168, 85, 247, 0.35);
          color: #7e22ce;
        }
        .badge-anim-vocab {
          animation: badgeVocabSparkle 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeVocabSparkle {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.88; }
          50% { transform: scale(1.15) rotate(14deg); opacity: 1; filter: drop-shadow(0 0 4px rgba(168, 85, 247, 0.6)); }
        }

        /* 3. Drill Badge (Target) — Frosted Emerald Glass */
        .skill-badge-drill {
          background: linear-gradient(135deg, rgba(209, 250, 229, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(167, 243, 208, 0.5) 100%);
          border-color: rgba(16, 185, 129, 0.35);
          color: #047857;
        }
        .badge-anim-drill {
          animation: badgeDrillPulse 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeDrillPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.14); filter: drop-shadow(0 0 5px rgba(16, 185, 129, 0.55)); }
        }

        /* 4. Bank Badge (Landmark) — Frosted Champagne Gold Glass */
        .skill-badge-bank {
          background: linear-gradient(135deg, rgba(254, 249, 195, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(254, 240, 138, 0.5) 100%);
          border-color: rgba(234, 179, 8, 0.35);
          color: #92400e;
        }
        .badge-anim-bank {
          animation: badgeBankFloat 3.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeBankFloat {
          0%, 100% { transform: translateY(0); filter: drop-shadow(0 0 0 transparent); }
          50% { transform: translateY(-1.5px); filter: drop-shadow(0 2px 4px rgba(234, 179, 8, 0.5)); }
        }

        /* 5. Hot Badge (Flame) — Frosted Liquid Ruby Glass */
        .skill-badge-hot {
          background: linear-gradient(135deg, rgba(254, 226, 226, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(254, 202, 202, 0.5) 100%);
          border-color: rgba(239, 68, 68, 0.35);
          color: #b91c1c;
        }
        .badge-anim-hot {
          animation: badgeFlameDance 2.6s ease-in-out infinite;
          transform-origin: center bottom;
        }
        @keyframes badgeFlameDance {
          0%, 100% { transform: scale(1) translateY(0); filter: drop-shadow(0 0 2px rgba(239, 68, 68, 0.3)); }
          30% { transform: scale(1.12, 0.94) rotate(-4deg); filter: drop-shadow(0 0 5px rgba(239, 68, 68, 0.6)); }
          65% { transform: scale(0.96, 1.1) rotate(4deg); filter: drop-shadow(0 0 6px rgba(249, 115, 22, 0.65)); }
        }

        /* 6. Audio Badge (Equalizer) — Frosted Violet Wave Glass */
        .skill-badge-audio {
          background: linear-gradient(135deg, rgba(243, 232, 255, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(233, 213, 255, 0.5) 100%);
          border-color: rgba(168, 85, 247, 0.35);
          color: #7e22ce;
        }
        .badge-eq-bars {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 2.5px;
          height: 14px;
          width: 14px;
        }
        .badge-eq-bars .eq-bar {
          width: 2.5px;
          border-radius: 2px;
          background: #7e22ce;
          box-shadow: 0 0 4px rgba(168, 85, 247, 0.35);
        }
        .badge-eq-bars .eq-bar-1 {
          animation: eqBar1 1.2s ease-in-out infinite;
        }
        .badge-eq-bars .eq-bar-2 {
          animation: eqBar2 1s ease-in-out infinite 0.15s;
        }
        .badge-eq-bars .eq-bar-3 {
          animation: eqBar3 1.3s ease-in-out infinite 0.3s;
        }
        @keyframes eqBar1 {
          0%, 100% { height: 4px; }
          50% { height: 13px; }
        }
        @keyframes eqBar2 {
          0%, 100% { height: 13px; }
          50% { height: 5px; }
        }
        @keyframes eqBar3 {
          0%, 100% { height: 6px; }
          50% { height: 14px; }
        }

        /* 7. Intl Badge (Globe) — Frosted Azure Glass */
        .skill-badge-intl {
          background: linear-gradient(135deg, rgba(219, 234, 254, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(191, 219, 254, 0.5) 100%);
          border-color: rgba(59, 130, 246, 0.35);
          color: #1d4ed8;
        }
        .badge-anim-intl {
          animation: badgeGlobeSpin 4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeGlobeSpin {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(18deg) scale(1.08); filter: drop-shadow(0 0 4px rgba(59, 130, 246, 0.45)); }
        }

        /* 8. Sprint Badge (Zap) — Frosted Citrus Glass */
        .skill-badge-sprint {
          background: linear-gradient(135deg, rgba(255, 237, 213, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(254, 215, 170, 0.5) 100%);
          border-color: rgba(249, 115, 22, 0.35);
          color: #c2410c;
        }
        .badge-anim-sprint {
          animation: badgeSprintPulse 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeSprintPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.16); filter: drop-shadow(0 0 5px rgba(249, 115, 22, 0.6)); }
        }

        /* 9. Speed Badge (Gauge) — Frosted Cyan Ice Glass */
        .skill-badge-speed {
          background: linear-gradient(135deg, rgba(207, 250, 254, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(165, 243, 252, 0.5) 100%);
          border-color: rgba(6, 182, 212, 0.35);
          color: #0e7490;
        }
        .badge-anim-speed {
          animation: badgeGaugeRock 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeGaugeRock {
          0%, 100% { transform: rotate(-8deg); }
          50% { transform: rotate(8deg); }
        }

        /* 10. AI Badge (Sparkles) — Frosted Magenta Neural Glass */
        .skill-badge-ai {
          background: linear-gradient(135deg, rgba(250, 232, 255, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(245, 208, 254, 0.5) 100%);
          border-color: rgba(217, 70, 239, 0.35);
          color: #a21caf;
        }
        .badge-anim-ai {
          animation: badgeAiSparkle 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeAiSparkle {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.88; }
          50% { transform: scale(1.18) rotate(16deg); opacity: 1; filter: drop-shadow(0 0 5px rgba(217, 70, 239, 0.6)); }
        }

        /* 11. Chart Badge (BarChart2) — Frosted Mint Glass */
        .skill-badge-chart {
          background: linear-gradient(135deg, rgba(209, 250, 229, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(167, 243, 208, 0.5) 100%);
          border-color: rgba(16, 185, 129, 0.35);
          color: #047857;
        }
        .badge-anim-chart {
          animation: badgeChartPulse 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center bottom;
        }
        @keyframes badgeChartPulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.14); filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.45)); }
        }

        /* 12. Pen Badge (PenTool) — Frosted Indigo Glass */
        .skill-badge-pen {
          background: linear-gradient(135deg, rgba(224, 231, 255, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(199, 210, 254, 0.5) 100%);
          border-color: rgba(99, 102, 241, 0.35);
          color: #3730a3;
        }
        .badge-anim-pen {
          animation: badgePenTilt 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: bottom left;
        }
        @keyframes badgePenTilt {
          0%, 100% { transform: rotate(0deg) translateY(0); }
          35% { transform: rotate(-10deg) translateY(-1.5px); }
          70% { transform: rotate(6deg) translateY(1px); }
        }

        /* 13. Timer Badge (Timer) — Frosted Crimson Glass */
        .skill-badge-timer {
          background: linear-gradient(135deg, rgba(254, 226, 226, 0.6) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(254, 202, 202, 0.5) 100%);
          border-color: rgba(239, 68, 68, 0.35);
          color: #b91c1c;
        }
        .badge-anim-timer {
          animation: badgeTimerTick 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: center center;
        }
        @keyframes badgeTimerTick {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.06) rotate(-6deg); }
          75% { transform: scale(1.06) rotate(6deg); }
        }

        /* =====================================================================
           COLLAPSIBLE DRAWER & PURE ACTIVE ANIMATED ARROW
           ===================================================================== */
        .skill-sidebar-fixed-panel {
          overflow: visible !important;
        }

        .skill-sidebar-scroll-container::-webkit-scrollbar {
          display: none;
        }

        /* Transparent click hit area: completely layerless, no bulky card */
        .skill-sidebar-toggle-btn {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
          padding: 0 !important;
          cursor: pointer;
          user-select: none;
        }

        /* Pure Liquid Refractive Arrow Icon */
        .skill-sidebar-liquid-arrow {
          color: #0f172a;
          cursor: pointer;
          filter: drop-shadow(0 1.5px 3px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 8px rgba(var(--active-accent-rgba, 6, 182, 212), 0.65));
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), filter 0.25s ease, color 0.2s ease;
        }

        /* Active Directional Nudge Animation: simple, elegant, inviting rhythm */
        .skill-sidebar-liquid-arrow.arrow-nudge-right {
          animation: arrowNudgeRight 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .skill-sidebar-liquid-arrow.arrow-nudge-left {
          animation: arrowNudgeLeft 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        @keyframes arrowNudgeRight {
          0%, 100% {
            transform: translateX(0);
            filter: drop-shadow(0 1.5px 3px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 6px rgba(var(--active-accent-rgba, 6, 182, 212), 0.5));
          }
          50% {
            transform: translateX(6px);
            filter: drop-shadow(0 2px 4px rgba(255, 255, 255, 1)) drop-shadow(0 0 12px rgba(var(--active-accent-rgba, 6, 182, 212), 0.95));
          }
        }

        @keyframes arrowNudgeLeft {
          0%, 100% {
            transform: translateX(0);
            filter: drop-shadow(0 1.5px 3px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 6px rgba(var(--active-accent-rgba, 6, 182, 212), 0.5));
          }
          50% {
            transform: translateX(-6px);
            filter: drop-shadow(0 2px 4px rgba(255, 255, 255, 1)) drop-shadow(0 0 12px rgba(var(--active-accent-rgba, 6, 182, 212), 0.95));
          }
        }

        /* Hover: elevates cleanly with radiant liquid glow */
        .skill-sidebar-toggle-btn:hover .skill-sidebar-liquid-arrow {
          animation-play-state: paused;
          transform: scale(1.28) translateX(2px);
          color: #000000;
          filter: drop-shadow(0 2px 4px rgba(255, 255, 255, 1)) drop-shadow(0 0 16px rgba(var(--active-accent-rgba, 6, 182, 212), 1));
        }

        .skill-sidebar-toggle-btn.expanded:hover .skill-sidebar-liquid-arrow {
          transform: scale(1.28) translateX(-2px);
        }

        .skill-sidebar-toggle-btn:active .skill-sidebar-liquid-arrow {
          transform: scale(0.92);
        }

        @media (max-width: 960px) {
          .skill-sidebar-wrapper {
            width: 100% !important;
            margin-bottom: 1.5rem;
          }
          .skill-sidebar-fixed-panel {
            position: static !important;
            width: 100% !important;
            left: auto !important;
            top: auto !important;
            max-height: none !important;
          }
          .skill-sidebar-scroll-container {
            max-height: none !important;
            overflow-y: visible !important;
            padding: 1rem !important;
          }
          .skill-sidebar-toggle-btn {
            display: none !important;
          }
          .skill-nav-items-container {
            display: grid !important;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)) !important;
            gap: 0.5rem !important;
          }
          .skill-nav-box {
            padding: 0.7rem 0.8rem !important;
          }
        }
      `}</style>
    </aside>
  );
}
