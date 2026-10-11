/**
 * components/landing/LandingNav.jsx
 * Responsive light liquid glass navigation bar with:
 * - Stylish Left Side Menu Drawer (pure optical liquid glass, sliding in from left)
 * - Interactive Language Selector Dropdown with English, Uzbek, and Russian
 * - Scroll progress indicator, preview mode badge, and auth CTAs
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  X, 
  Sparkles, 
  Globe, 
  ArrowRight, 
  ShieldCheck, 
  ChevronDown, 
  Check, 
  Mic, 
  Compass, 
  Cpu, 
  Target, 
  CreditCard, 
  HelpCircle 
} from 'lucide-react';
import { SUPPORTED_MARKETING_LANGS } from '../../utils/marketingI18n';
import CishyaLogoIcon from '../CishyaLogoIcon';

const LANG_OPTIONS = [
  { id: 'en', flag: '🇺🇸', name: 'English', native: 'English', badge: 'EN', desc: 'International' },
  { id: 'uz', flag: '🇺🇿', name: 'Uzbek', native: 'O‘zbekcha', badge: 'UZ', desc: 'O‘zbek tili' },
  { id: 'ru', flag: '🇷🇺', name: 'Russian', native: 'Русский', badge: 'RU', desc: 'Русский язык' },
];

export default function LandingNav({
  user,
  currentLang,
  onLanguageChange,
  t,
  releaseMode,
  onGetStarted,
  onEnterPlatform,
  onLoginClick,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const langDropdownRef = useRef(null);
  const sideMenuRef = useRef(null);

  // Track vertical scroll for pill styling and progress bar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / totalScroll) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLangDropdownOpen(false);
        setSideMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll when side menu drawer is open
  useEffect(() => {
    if (sideMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sideMenuOpen]);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    setSideMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -72;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const currentLangOption = LANG_OPTIONS.find((l) => l.id === currentLang) || LANG_OPTIONS[0];

  const navSections = [
    { id: 'demo', label: t('nav.speaking'), icon: Mic },
    { id: 'journey', label: t('nav.howItWorks'), icon: Compass },
    { id: 'capabilities', label: t('nav.capabilities'), icon: Cpu },
    { id: 'roadmap', label: t('nav.roadmap'), icon: Target },
    { id: 'pricing', label: t('nav.plans'), icon: CreditCard },
    { id: 'faq', label: t('nav.faq'), icon: HelpCircle },
  ];

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          width: '100%',
          transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          padding: isScrolled ? '0.5rem 1rem' : '0.85rem 1.5rem',
        }}
      >
        {/* Header Outer Flex Wrapper with Separated Right Menu Section */}
        <div className="landing-nav-header-row">
          {/* Floating Light Liquid Glass Navbar Container */}
          <div
            className="main-navbar-container"
            style={{
              background: isScrolled
                ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.76) 0%, rgba(255, 255, 255, 0.45) 40%, rgba(240, 249, 255, 0.62) 100%)'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.35) 40%, rgba(240, 249, 255, 0.52) 100%)',
              backdropFilter: 'blur(42px) saturate(225%) brightness(104%)',
              WebkitBackdropFilter: 'blur(42px) saturate(225%) brightness(104%)',
              border: '1px solid rgba(255, 255, 255, 0.92)',
              borderTopColor: '#ffffff',
              boxShadow: isScrolled
                ? 'inset 0 1.5px 1px 0 #ffffff, inset 0 -1px 1px rgba(2, 132, 199, 0.12), 0 16px 45px -10px rgba(15, 23, 42, 0.08), 0 0 28px rgba(56, 189, 248, 0.15)'
                : 'inset 0 1.5px 1px 0 #ffffff, 0 10px 30px -4px rgba(15, 23, 42, 0.05), 0 0 20px rgba(56, 189, 248, 0.08)',
            }}
          >
            {/* Top Meniscus Glossy Lens Reflection */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '8%',
                right: '8%',
                height: '45%',
                background: 'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(255, 255, 255, 0.65) 0%, transparent 80%)',
                borderRadius: '9999px',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            />

            {/* Liquid Scroll Progress Ribbon at bottom of nav pill */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                height: '2.5px',
                width: `${scrollProgress}%`,
                background: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 50%, #818cf8 100%)',
                boxShadow: '0 0 10px rgba(14, 165, 233, 0.65)',
                transition: 'width 0.1s linear',
                borderRadius: '99px',
              }}
              aria-hidden="true"
            />

            {/* Brand Logo & Name: CISHYA IELTS PREP v1 */}
            <div className="nav-brand-group">
              <a
                href="#hero"
                onClick={(e) => scrollToSection(e, 'hero')}
                className="nav-brand-link"
              >
                <CishyaLogoIcon size={36} />
                <div className="nav-brand-text">
                  <span className="nav-brand-title">CISHYA</span>
                  <span className="nav-brand-badge-tag">IELTS</span>
                  <span className="nav-brand-badge-tag">PREP</span>
                  <span className="nav-brand-version">v1</span>
                </div>
              </a>
            </div>

            {/* Desktop Navigation Links Tray */}
            <nav className="desktop-nav-links">
              {navSections.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => scrollToSection(e, item.id)}
                  className="nav-hover-link"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Right Action Bar: Interactive Language Selector + Auth CTAs */}
            <div className="nav-actions-group">
              {/* Interactive Liquid Glass Language Selector Dropdown */}
              <div ref={langDropdownRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                  className={`liquid-lang-trigger ${langDropdownOpen ? 'is-active' : ''}`}
                  aria-expanded={langDropdownOpen}
                  aria-haspopup="true"
                  aria-label={t('nav.language')}
                >
                  <span style={{ fontSize: '1rem', lineHeight: 1 }}>{currentLangOption.flag}</span>
                  <span>{currentLangOption.badge}</span>
                  <ChevronDown
                    size={14}
                    style={{
                      transform: langDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </button>

                {/* Floating Liquid Glass Dropdown Menu */}
                {langDropdownOpen && (
                  <div className="liquid-lang-dropdown">
                    <div
                      style={{
                        padding: '0.35rem 0.65rem 0.45rem',
                        borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
                        fontSize: '0.70rem',
                        fontWeight: 800,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <Globe size={13} color="#0284c7" />
                      <span>
                        {currentLang === 'uz' ? 'Tilni tanlang' : currentLang === 'ru' ? 'Выберите язык' : 'Select Language'}
                      </span>
                    </div>

                    {LANG_OPTIONS.map((lang) => {
                      const active = currentLang === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => {
                            onLanguageChange(lang.id);
                            setLangDropdownOpen(false);
                          }}
                          className={`liquid-lang-option ${active ? 'is-selected' : ''}`}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{lang.flag}</span>
                            <div>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: '0.86rem',
                                  color: active ? '#0284c7' : '#0f172a',
                                }}
                              >
                                {lang.native}
                              </div>
                              <div style={{ fontSize: '0.70rem', color: '#64748b' }}>
                                {lang.desc}
                              </div>
                            </div>
                          </div>
                          {active && <Check size={16} color="#0284c7" strokeWidth={2.6} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* User Auth Buttons */}
              {user ? (
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="landing-btn landing-btn-primary nav-action-btn"
                >
                  <span>{t('nav.continueLearning')}</span>
                </button>
              ) : (
                <div className="nav-auth-buttons">
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className="landing-btn landing-btn-secondary nav-sign-in-btn"
                  >
                    {t('nav.signIn')}
                  </button>
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="landing-btn landing-btn-primary nav-get-started-btn"
                  >
                    <span>{t('nav.getStarted')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SEPARATED Right Section Floating Liquid Glass Menu Pill */}
          <button
            type="button"
            onClick={() => setSideMenuOpen(true)}
            className="nav-side-menu-trigger-standalone"
            aria-label="Open Navigation Menu"
            title="Open Navigation Menu"
          >
            <span className="menu-icon-wrapper">
              <Menu size={18} />
            </span>
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* ======================================================================
          Stylish Liquid Glass Left Side Menu Drawer & Backdrop
          ====================================================================== */}
      {sideMenuOpen && (
        <>
          {/* Ambient Backdrop Blur Overlay */}
          <div
            className="liquid-side-menu-backdrop"
            onClick={() => setSideMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Liquid Glass Left Drawer */}
          <aside
            ref={sideMenuRef}
            className="liquid-side-menu-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            {/* Drawer Top Bar */}
            <div
              style={{
                padding: '1.25rem 1.4rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(226, 232, 240, 0.75)',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <CishyaLogoIcon size={38} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#091224', lineHeight: 1.1 }}>
                    CISHYA
                  </div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                    IELTS Prep AI
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSideMenuOpen(false)}
                className="liquid-drawer-close-btn"
                aria-label="Close Navigation Menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Language Selector in Left Side Menu */}
            <div
              style={{
                padding: '1.1rem 1.4rem',
                borderBottom: '1px solid rgba(226, 232, 240, 0.75)',
                background: 'rgba(255, 255, 255, 0.35)',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Globe size={13} color="#0284c7" />
                <span>
                  {currentLang === 'uz' ? 'Tilni tanlang' : currentLang === 'ru' ? 'Выберите язык' : 'Select Language'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {LANG_OPTIONS.map((lang) => {
                  const active = currentLang === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onLanguageChange(lang.id)}
                      className={`liquid-lang-option ${active ? 'is-selected' : ''}`}
                      style={{
                        padding: '0.6rem 0.8rem',
                        background: active ? 'linear-gradient(135deg, rgba(224, 242, 254, 0.95) 0%, rgba(240, 249, 255, 0.98) 100%)' : 'rgba(255, 255, 255, 0.6)',
                        border: active ? '1px solid rgba(56, 189, 248, 0.6)' : '1px solid rgba(226, 232, 240, 0.8)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{lang.flag}</span>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.86rem', color: active ? '#0284c7' : '#0f172a' }}>
                            {lang.native}
                          </div>
                          <div style={{ fontSize: '0.70rem', color: '#64748b' }}>
                            {lang.desc}
                          </div>
                        </div>
                      </div>
                      {active ? (
                        <Check size={16} color="#0284c7" strokeWidth={2.6} />
                      ) : (
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8' }}>
                          {lang.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Links in Left Side Menu */}
            <div
              style={{
                padding: '1.1rem 1.4rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
                flex: 1,
                position: 'relative',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '0.35rem',
                }}
              >
                {t('nav.menuSections') || 'Navigation'}
              </div>

              {navSections.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className="liquid-side-nav-item"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '0.65rem',
                          background: 'rgba(240, 249, 255, 0.85)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#0284c7',
                          border: '1px solid rgba(56, 189, 248, 0.3)',
                        }}
                      >
                        <Icon size={16} />
                      </div>
                      <span>{item.label}</span>
                    </div>
                    <ArrowRight size={15} color="#94a3b8" />
                  </a>
                );
              })}
            </div>

            {/* Action Buttons in Left Side Menu Footer */}
            <div
              style={{
                padding: '1.25rem 1.4rem',
                borderTop: '1px solid rgba(226, 232, 240, 0.75)',
                background: 'rgba(255, 255, 255, 0.55)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                position: 'relative',
                zIndex: 2,
              }}
            >
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setSideMenuOpen(false);
                    onEnterPlatform();
                  }}
                  className="landing-btn landing-btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.75rem 1.25rem' }}
                >
                  <span>{t('nav.continueLearning')}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSideMenuOpen(false);
                      onGetStarted();
                    }}
                    className="landing-btn landing-btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '0.75rem 1.25rem' }}
                  >
                    <span>{t('nav.getStarted')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSideMenuOpen(false);
                      onLoginClick();
                    }}
                    className="landing-btn landing-btn-secondary"
                    style={{ width: '100%', justifyContent: 'center', padding: '0.7rem 1.25rem' }}
                  >
                    {t('nav.signIn')}
                  </button>
                </>
              )}

              <div
                style={{
                  textAlign: 'center',
                  fontSize: '0.72rem',
                  color: '#64748b',
                  fontWeight: 650,
                  marginTop: '0.25rem',
                  letterSpacing: '0.02em',
                }}
              >
                CISHYA IELTS PREP v1 • Cambridge-Standard AI
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
