import React, { useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import { 
  Home,
  Award, 
  BarChart3, 
  MessageSquare, 
  BookOpen, 
  Brain, 
  Mic, 
  Headphones, 
  Bookmark, 
  Calendar, 
  Menu, 
  X,
  Smartphone,
  Bot,
  Sparkles,
  FileText,
  Volume2,
  Layers,
  PenTool,
  Gamepad2,
  LayoutGrid
} from 'lucide-react';
import Logo from './Logo';
import AiPartnerTrackingIcon from './AiPartnerTrackingIcon';
import { useTranslation } from '../context/LanguageContext';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  tabDirection = 'right',
  user, 
  onOpenProfile, 
  practiceStats,
  notesCount,
  onOpenInstallModal,
  onOpenAIPartner,
  onToggleLanding,
  onOpenPlans
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, language } = useTranslation();

  // Streamlined, punchy labels so all sections fit stylishly without overlapping
  const navItems = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'reading', label: t('nav.reading') || 'Reading', icon: FileText },
    { id: 'listening', label: t('nav.listening') || 'Listening', icon: Headphones },
    { id: 'speaking', label: t('nav.speaking') || 'Speaking', icon: Mic, match: ['speaking', 'parts', 'part1', 'master-stories', 'part3', 'speaking-studio', 'shadowing'] },
    { id: 'writing', label: t('nav.writing') || 'Writing', icon: PenTool },
    { id: 'mock-exam', label: t('nav.exam'), icon: Award },
    { id: 'analytics', label: t('nav.stats'), icon: BarChart3 },
    { id: 'notes', label: t('nav.revise'), badgeCount: notesCount, icon: Bookmark },
    { id: 'other', label: t('nav.other') || 'Other', icon: LayoutGrid, match: ['other', 'arcade', 'games', 'movies', 'podcasts'] },
  ];

  // Resolve matching nav item ID for active tab (e.g. part1, master-stories, part3 all highlight 'parts')
  const activeNavId = navItems.find((item) => 
    item.match ? item.match.includes(activeTab) : item.id === activeTab
  )?.id || activeTab;

  // Smooth sliding active pill indicator state and refs
  const [sliderStyle, setSliderStyle] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });
  const tabRefs = useRef({});
  const pillsBarRef = useRef(null);

  const updateSlider = useCallback(() => {
    const activeEl = tabRefs.current[activeNavId];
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
    } else {
      setSliderStyle({ left: 0, top: 0, width: 0, height: 0, ready: false });
    }
  }, [activeNavId, language]);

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

  // Calculate days remaining to exam ONLY if user selected an exam date
  const calculateDaysLeft = () => {
    if (!user?.examDate) return null;
    const exam = new Date(user.examDate);
    const now = new Date();
    const diffTime = exam - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysLeft = calculateDaysLeft();

  return (
    <header className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 100, width: '100%' }}>
      <div 
        className="navbar-header-inner"
        style={{ 
          width: '100%', 
          maxWidth: '1440px',
          margin: '0 auto',
          paddingLeft: '1rem', 
          paddingRight: '1rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          height: '5.5rem', 
          gap: '0.75rem' 
        }}
      >
        
        {/* Brand Logo - Pinned neatly to the left edge */}
        <div 
          style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0, paddingLeft: '0.15rem' }} 
          onClick={() => setActiveTab('home')}
          title="CISHYA IELTS PREP - Home"
        >
          <Logo size="header" />
        </div>

        {/* Desktop Nav Items - Compact shiny liquid glass capsule bar (Permanently unclipped & centered) */}
        <nav 
          style={{ 
            display: 'none', 
            alignItems: 'center', 
            justifyContent: 'center', 
            flex: '1 1 auto', 
            minWidth: 0,
            padding: '0.15rem 0.35rem',
            overflow: 'visible',
            position: 'relative',
            zIndex: 5
          }} 
          className="desktop-nav"
        >
          <div 
            ref={pillsBarRef}
            className="nav-pills-bar"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.08rem',
              minHeight: '40px',
              maxWidth: '100%',
              padding: '0.18rem 0.38rem',
              borderRadius: '9999px',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.25) 100%)',
              border: '1.8px solid #ffffff',
              boxShadow: 'inset 0 1.5px 2px #ffffff, inset 0 -1.5px 2px rgba(255, 255, 255, 0.45), inset 2.5px 0 3.5px rgba(255, 255, 255, 0.95), inset -2.5px 0 3.5px rgba(255, 255, 255, 0.95), 0 2px 10px rgba(0, 0, 0, 0.05), 0 0 16px rgba(255, 255, 255, 0.4)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              position: 'relative',
              flexShrink: 0,
              boxSizing: 'border-box'
            }}
          >
            {/* Smooth Sliding Active Pill Indicator */}
            {sliderStyle.width > 0 && (
              <div
                className="nav-active-pill-slider"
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
                  transition: sliderStyle.ready
                    ? 'left 0.42s cubic-bezier(0.22, 1, 0.36, 1), width 0.42s cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'none',
                  boxSizing: 'border-box',
                }}
              />
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  data-nav-id={item.id}
                  ref={(el) => { tabRefs.current[item.id] = el; }}
                  onClick={() => setActiveTab(item.id)}
                  className={`nav-tab-item ${isActive ? 'active' : ''}`}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.18rem',
                    padding: '0.34rem 0.44rem',
                    minHeight: '34px',
                    borderRadius: '9999px',
                    fontSize: '0.71rem',
                    fontWeight: isActive ? 800 : 700,
                    border: '1.5px solid transparent',
                    background: 'transparent',
                    color: isActive ? '#0369a1' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'color 0.25s ease',
                    boxShadow: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    boxSizing: 'border-box'
                  }}
                >
                  <Icon 
                    size={12} 
                    color={isActive ? '#7dd3fc' : 'currentColor'} 
                    style={{ filter: isActive ? 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.85))' : 'none', transition: 'all 0.25s ease' }}
                  />
                  <span>{item.label}</span>
                  {item.badgeCount > 0 && (
                    <span style={{ 
                      fontSize: '0.62rem', 
                      padding: '0.06rem 0.36rem', 
                      borderRadius: '99px', 
                      background: item.id === 'notes'
                        ? 'rgba(239, 68, 68, 0.18)'
                        : (isActive ? 'rgba(255, 255, 255, 0.25)' : 'rgba(56, 189, 248, 0.2)'), 
                        color: item.id === 'notes' ? '#ef4444' : (isActive ? '#0284c7' : '#38bdf8'), 
                      border: item.id === 'notes' ? '1px solid rgba(239, 68, 68, 0.4)' : 'none',
                      fontWeight: 800,
                      boxShadow: item.id === 'notes' ? '0 0 8px rgba(239, 68, 68, 0.3)' : 'none',
                      transition: 'all 0.25s ease'
                    }}>
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right Section: Fixed right anchor with AI Partner (squircle), and FREE grouped close to Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, position: 'relative', zIndex: 10 }} className="nav-right-section">
          
          {/* Practice with AI Button - Optical 3D Liquid Glass with Specular Glint */}
          <button
            data-nav-id="ai-partner"
            onClick={onOpenAIPartner}
            className={`glass-badge nav-ai-partner-btn ${activeTab === 'ai-partner' ? 'active-ai-partner' : ''}`}
            style={{
              position: 'relative',
              overflow: 'hidden',
              marginLeft: '0.25rem',
              background: activeTab === 'ai-partner'
                ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.95) 0%, rgba(56, 189, 248, 0.85) 100%)'
                : 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(224, 242, 254, 0.6) 42%, rgba(186, 230, 253, 0.35) 75%, rgba(255, 255, 255, 0.75) 100%)',
              border: activeTab === 'ai-partner' ? '1.5px solid #38bdf8' : '1.5px solid #ffffff',
              color: activeTab === 'ai-partner' ? '#ffffff' : '#0284c7',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.40rem',
              borderRadius: '0.75rem',
              padding: '0.40rem 0.72rem',
              boxShadow: activeTab === 'ai-partner'
                ? '0 0 24px rgba(56, 189, 248, 0.65), inset 0 1px 2px rgba(255, 255, 255, 0.8)'
                : 'inset 0 2px 3px 0 #ffffff, inset 0 -1.5px 2px 0 rgba(56, 189, 248, 0.45), inset 2px 0 2.5px rgba(255, 255, 255, 0.75), inset -2px 0 2.5px rgba(255, 255, 255, 0.75), 0 0 20px rgba(56, 189, 248, 0.38), 0 4px 14px rgba(255, 255, 255, 0.4)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              whiteSpace: 'nowrap',
              fontSize: '0.78rem',
              flexShrink: 0,
              minHeight: '36px',
              transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            title="Practice with Cishya AI Speaking Partner"
          >
            {/* Optical Top Specular Streak */}
            <span style={{ position: 'absolute', top: 0, left: '12%', right: '12%', height: '1.5px', background: 'linear-gradient(90deg, transparent, #ffffff 50%, transparent)', pointerEvents: 'none' }} />
            <AiPartnerTrackingIcon size={23} />
            <span className={activeTab === 'ai-partner' ? '' : 'cishya-ai-metallic-text'} style={{ fontSize: '0.82rem', fontWeight: 800, color: activeTab === 'ai-partner' ? '#ffffff' : undefined }}>Cishya AI</span>
          </button>

          {/* Group FREE / PRO right next to Profile - Optical 3D Liquid Glass with Specular Glint */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
            {onOpenPlans && (
              <button
                onClick={onOpenPlans}
                className="glass-badge nav-plan-badge"
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(224, 242, 254, 0.6) 42%, rgba(186, 230, 253, 0.35) 75%, rgba(255, 255, 255, 0.75) 100%)',
                  border: '1.5px solid #ffffff',
                  color: '#0284c7',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: '9999px',
                  padding: '0.38rem 0.65rem',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  minHeight: '36px',
                  boxShadow: 'inset 0 2px 3px 0 #ffffff, inset 0 -1.5px 2px 0 rgba(56, 189, 248, 0.45), inset 2px 0 2.5px rgba(255, 255, 255, 0.75), inset -2px 0 2.5px rgba(255, 255, 255, 0.75), 0 0 20px rgba(56, 189, 248, 0.38), 0 4px 14px rgba(255, 255, 255, 0.4)',
                  backdropFilter: 'blur(28px)',
                  WebkitBackdropFilter: 'blur(28px)',
                  transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                title="Change or upgrade your access plan"
              >
                {/* Optical Top Specular Streak */}
                <span style={{ position: 'absolute', top: 0, left: '12%', right: '12%', height: '1.5px', background: 'linear-gradient(90deg, transparent, #ffffff 50%, transparent)', pointerEvents: 'none' }} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.22rem', textShadow: '0 1px 0 rgba(255, 255, 255, 0.8)' }}>
                  {user?.plan === 'pro' && <span style={{ filter: 'drop-shadow(0 0 5px rgba(251, 191, 36, 0.85))' }}>👑</span>}
                  {user?.plan === 'plus' && <span style={{ filter: 'drop-shadow(0 0 5px rgba(56, 189, 248, 0.85))' }}>✨</span>}
                  <span>{user?.plan === 'pro' ? 'PRO' : user?.plan === 'plus' ? 'PLUS' : 'FREE'}</span>
                </span>
              </button>
            )}

            {/* User Profile Avatar / Trigger - Sleek, rounded glass capsule pinned to right corner */}
            {/* User Profile Avatar / Trigger - Sleek, pure liquid glass capsule pinned to right corner */}
            <button
              onClick={onOpenProfile}
              className="glass-badge profile-pill-button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.22rem 0.75rem 0.22rem 0.22rem',
                borderRadius: '9999px',
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(224, 242, 254, 0.6) 42%, rgba(186, 230, 253, 0.35) 75%, rgba(255, 255, 255, 0.75) 100%)',
                border: '1.5px solid #ffffff',
                boxShadow: 'inset 0 2px 3px 0 #ffffff, inset 0 -1.5px 2px 0 rgba(56, 189, 248, 0.45), inset 2px 0 2.5px rgba(255, 255, 255, 0.75), inset -2px 0 2.5px rgba(255, 255, 255, 0.75), 0 0 20px rgba(56, 189, 248, 0.38), 0 4px 14px rgba(255, 255, 255, 0.4)',
                backdropFilter: 'blur(28px)',
                WebkitBackdropFilter: 'blur(28px)',
                cursor: 'pointer',
                color: '#090d16',
                transition: 'all 0.2s ease',
                flexShrink: 0,
                minHeight: '38px'
              }}
              title="Open Profile, Band Analytics & Settings"
            >
              {/* Optical Top Specular Streak */}
              <span style={{ position: 'absolute', top: 0, left: '12%', right: '12%', height: '1.5px', background: 'linear-gradient(90deg, transparent, #ffffff 50%, transparent)', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', width: '30px', height: '30px', flexShrink: 0 }}>
                <img 
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'} 
                  alt="Profile" 
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1.5px solid #0284c7'
                  }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#10b981',
                  border: '1.5px solid #ffffff'
                }} />
              </div>
              <span className="nav-profile-name" style={{ 
                fontSize: '0.84rem', 
                fontWeight: 800, 
                color: '#090d16',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap'
              }}>
                {user?.nickname || user?.name?.split(' ')[0] || 'CI'}
              </span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: '0.25rem'
            }}
            className="mobile-toggle"
            title="Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Stylish Liquid Glass Left Side Drawer */}
      {mobileMenuOpen && (
        <>
          <div 
            onClick={() => setMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(9, 18, 36, 0.45)',
              backdropFilter: 'blur(12px) saturate(180%)',
              WebkitBackdropFilter: 'blur(12px) saturate(180%)',
              zIndex: 998,
              animation: 'fadeIn 0.25s ease-out'
            }}
            aria-hidden="true"
          />
          <aside
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              bottom: 0,
              width: '320px',
              maxWidth: '85vw',
              height: '100vh',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.72) 45%, rgba(240, 249, 255, 0.88) 100%)',
              backdropFilter: 'blur(48px) saturate(220%) brightness(103%)',
              WebkitBackdropFilter: 'blur(48px) saturate(220%) brightness(103%)',
              borderRight: '1.5px solid rgba(255, 255, 255, 0.95)',
              boxShadow: 'inset 2px 0 2px #fff, inset 0 2px 2px #fff, 16px 0 50px rgba(15, 23, 42, 0.18), 0 0 35px rgba(56, 189, 248, 0.2)',
              zIndex: 999,
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              animation: 'fadeIn 0.25s ease-out'
            }}
          >
            {/* Drawer Header */}
            <div style={{
              padding: '1.2rem 1.4rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
            }}>
              <Logo size="small" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255, 255, 255, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.95)',
                  color: '#334155',
                  cursor: 'pointer',
                  boxShadow: 'inset 0 1px 1px #fff, 0 2px 6px rgba(15, 23, 42, 0.06)'
                }}
                aria-label="Close Menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav Items */}
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.9rem',
                      border: isActive ? '1.5px solid rgba(56, 189, 248, 0.6)' : '1px solid rgba(255, 255, 255, 0.8)',
                      background: isActive 
                        ? 'linear-gradient(135deg, rgba(224, 242, 254, 0.95) 0%, rgba(240, 249, 255, 0.98) 100%)' 
                        : 'rgba(255, 255, 255, 0.45)',
                      color: isActive ? '#0284c7' : '#1e293b',
                      cursor: 'pointer',
                      textAlign: 'left',
                      boxShadow: isActive ? '0 4px 14px rgba(14, 165, 233, 0.14)' : 'inset 0 1px 1px rgba(255,255,255,0.7)',
                      fontWeight: isActive ? 700 : 600,
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Icon size={18} color={isActive ? '#0284c7' : '#64748b'} />
                      <span>{item.label}</span>
                    </div>
                    {isActive && (
                      <span 
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 800,
                          padding: '0.12rem 0.45rem',
                          borderRadius: '99px',
                          background: 'rgba(56, 189, 248, 0.2)',
                          color: '#0284c7',
                          border: '1px solid rgba(56, 189, 248, 0.4)'
                        }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </>
      )}

      {/* Media queries & Natural gentle hover animation */}
      <style>{`
        @keyframes blowingWave {
          0% {
            box-shadow: inset 0 1.5px 2px #ffffff, inset 0 -1px 1px rgba(255, 255, 255, 0.4), 0 2px 8px rgba(0, 0, 0, 0.06), 0 0 10px rgba(255, 255, 255, 0.5);
            transform: translateY(0px) scale(1);
          }
          50% {
            box-shadow: inset 0 2px 2.5px #ffffff, inset 0 -1px 1.5px rgba(255, 255, 255, 0.7), 0 4px 14px rgba(0, 0, 0, 0.09), 0 0 20px rgba(255, 255, 255, 0.9);
            transform: translateY(-1.2px) scale(1.02);
          }
          100% {
            box-shadow: inset 0 1.5px 2px #ffffff, inset 0 -1px 1px rgba(255, 255, 255, 0.4), 0 2px 8px rgba(0, 0, 0, 0.06), 0 0 10px rgba(255, 255, 255, 0.5);
            transform: translateY(0px) scale(1);
          }
        }

        .nav-tab-item.active {
          background: transparent !important;
          border-color: transparent !important;
          box-shadow: none !important;
          animation: none !important;
        }

        .nav-tab-item {
          position: relative;
          transition: color 0.25s ease !important;
        }

        /* Natural, gentle cursor-on effect when about to press - Pure optical liquid glass, NO blue */
        html[data-theme='liquid-glass'] .nav-tab-item:not(.active):hover {
          border-color: rgba(255, 255, 255, 0.85) !important;
          color: #090d16 !important;
          background: rgba(255, 255, 255, 0.45) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04) !important;
          z-index: 5;
        }

        html:not([data-theme='liquid-glass']) .nav-tab-item:not(.active):hover {
          background: rgba(255, 255, 255, 0.10) !important;
          border-color: rgba(255, 255, 255, 0.25) !important;
          color: #ffffff !important;
          z-index: 5;
        }

        .nav-tab-item:active {
          opacity: 0.85;
        }

        .nav-ai-partner-btn:hover {
          animation: blowingWave 2.8s infinite cubic-bezier(0.4, 0, 0.2, 1);
          border-color: #ffffff !important;
        }

        .profile-pill-button:hover {
          animation: blowingWave 2.8s infinite cubic-bezier(0.4, 0, 0.2, 1);
          border-color: #ffffff !important;
        }

        @media (min-width: 1024px) {
          .desktop-nav { 
            display: flex !important; 
            overflow: visible !important;
            justify-content: center !important;
          }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 1023px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: flex !important; }
        }
        /* Responsive scaling across laptop, tablet landscape, and desktop viewports */
        @media (max-width: 1440px) {
          .nav-tab-item {
            padding: 0.30rem 0.38rem !important;
            font-size: 0.69rem !important;
            gap: 0.14rem !important;
          }
          .nav-pills-bar {
            gap: 0.06rem !important;
            padding: 0.16rem 0.32rem !important;
          }
          .nav-ai-partner-btn {
            padding: 0.38rem 0.65rem !important;
            font-size: 0.76rem !important;
            margin-left: 0.20rem !important;
          }
          .nav-right-section {
            gap: 0.40rem !important;
          }
        }
        @media (max-width: 1366px) {
          .nav-tab-item {
            padding: 0.28rem 0.32rem !important;
            font-size: 0.66rem !important;
            gap: 0.12rem !important;
          }
          .nav-tab-item svg {
            width: 12px !important;
            height: 12px !important;
          }
          .nav-pills-bar {
            gap: 0.04rem !important;
            padding: 0.14rem 0.26rem !important;
          }
          .navbar-header-inner {
            padding-left: 0.75rem !important;
            padding-right: 0.75rem !important;
            gap: 0.4rem !important;
          }
          .nav-ai-partner-btn {
            padding: 0.35rem 0.58rem !important;
            font-size: 0.74rem !important;
            margin-left: 0.12rem !important;
          }
          .nav-right-section {
            gap: 0.35rem !important;
          }
        }
        @media (max-width: 1240px) {
          .nav-tab-item {
            padding: 0.24rem 0.26rem !important;
            font-size: 0.63rem !important;
            gap: 0.10rem !important;
          }
          .nav-tab-item svg {
            width: 11px !important;
            height: 11px !important;
          }
          .nav-pills-bar {
            gap: 0.03rem !important;
            padding: 0.12rem 0.20rem !important;
          }
          .logo-subtitle { display: none !important; }
          .nav-profile-name { display: none !important; }
          .nav-ai-partner-btn {
            padding: 0.32rem 0.52rem !important;
            font-size: 0.72rem !important;
          }
          .navbar-header-inner {
            padding-left: 0.5rem !important;
            padding-right: 0.5rem !important;
            gap: 0.3rem !important;
          }
        }
        @media (max-width: 1140px) {
          .nav-tab-item {
            padding: 0.20rem 0.22rem !important;
            font-size: 0.59rem !important;
            gap: 0.08rem !important;
          }
          .nav-tab-item svg {
            width: 10px !important;
            height: 10px !important;
          }
          .nav-pills-bar {
            gap: 0.02rem !important;
            padding: 0.10rem 0.14rem !important;
          }
          .nav-ai-partner-btn {
            padding: 0.28rem 0.46rem !important;
            font-size: 0.68rem !important;
          }
          .nav-ai-partner-btn svg {
            width: 16px !important;
            height: 16px !important;
          }
          .nav-plan-badge {
            padding: 0.26rem 0.42rem !important;
            font-size: 0.66rem !important;
          }
          .profile-pill-button {
            padding: 0.15rem 0.32rem 0.15rem 0.15rem !important;
          }
        }
        @media (max-width: 1040px) {
          .nav-tab-item {
            padding: 0.18rem 0.18rem !important;
            font-size: 0.57rem !important;
          }
          .nav-tab-item span {
            letter-spacing: -0.02em;
          }
        }
      `}</style>
    </header>
  );
}
