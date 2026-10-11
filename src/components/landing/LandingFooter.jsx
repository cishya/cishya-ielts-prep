/**
 * components/landing/LandingFooter.jsx
 * Professional product footer with organic liquid wave divider, trademark legal disclaimer,
 * navigation, and language switch.
 */

import React from 'react';
import { SUPPORTED_MARKETING_LANGS } from '../../utils/marketingI18n';
import Scroll3DBox from './Scroll3DBox';
import CishyaLogoIcon from '../CishyaLogoIcon';

export default function LandingFooter({
  t,
  currentLang,
  onLanguageChange,
}) {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -70;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <footer
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.88) 0%, rgba(241, 245, 249, 0.98) 100%)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1.5px solid rgba(255, 255, 255, 1)',
        padding: '5rem 1.5rem 0 1.5rem',
        margin: 0,
        marginBottom: 0,
        color: '#475569',
        fontSize: '0.86rem',
        zIndex: 2,
        boxShadow: '0 -15px 40px -10px rgba(15, 23, 42, 0.04)',
        overflow: 'hidden',
      }}
    >
      {/* Organic Undulating Liquid Wave Top Divider */}
      <div
        style={{
          position: 'absolute',
          top: -1,
          left: 0,
          right: 0,
          overflow: 'hidden',
          lineHeight: 0,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 64"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '36px', display: 'block', fill: '#f8fafc' }}
        >
          <path d="M0,0 C150,45 350,-20 500,25 C650,70 850,-10 1000,30 C1100,55 1160,25 1200,0 L1200,0 L0,0 Z" />
        </svg>
      </div>

      <Scroll3DBox direction="up">
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          {/* Top Tier: Brand, Navigation, Language */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '2.5rem',
            paddingBottom: '3rem',
            borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
          }}
        >
          {/* Brand Info */}
          <div style={{ maxWidth: '360px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <CishyaLogoIcon size={38} />
              <span
                style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 800,
                  fontSize: '1.15rem',
                  color: '#091224',
                }}
              >
                CISHYA <span style={{ fontSize: '0.8rem', color: '#0284c7' }}>IELTS Prep</span>
              </span>
            </div>

            <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
              {t('brand.umbrella')}
            </p>

            <span className="landing-pill" style={{ fontSize: '0.7rem' }}>
              {t('brand.version')}
            </span>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#091224', marginBottom: '0.85rem' }}>
                Platform
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <li>
                  <a href="#demo" onClick={(e) => scrollToSection(e, 'demo')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.speaking')}
                  </a>
                </li>
                <li>
                  <a href="#journey" onClick={(e) => scrollToSection(e, 'journey')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.howItWorks')}
                  </a>
                </li>
                <li>
                  <a href="#capabilities" onClick={(e) => scrollToSection(e, 'capabilities')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.capabilities')}
                  </a>
                </li>
                <li>
                  <a href="#roadmap" onClick={(e) => scrollToSection(e, 'roadmap')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.roadmap')}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#091224', marginBottom: '0.85rem' }}>
                Access & Info
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <li>
                  <a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.plans')}
                  </a>
                </li>
                <li>
                  <a href="#faq" onClick={(e) => scrollToSection(e, 'faq')} style={{ color: '#475569', textDecoration: 'none' }} className="nav-hover-link">
                    {t('nav.faq')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Language Selector in Footer */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#091224', marginBottom: '0.85rem' }}>
              {t('nav.language')}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {SUPPORTED_MARKETING_LANGS.map((lang) => {
                const active = currentLang === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => onLanguageChange(lang.id)}
                    style={{
                      background: active ? 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)' : 'rgba(255, 255, 255, 0.8)',
                      color: active ? '#ffffff' : '#475569',
                      border: active ? '1px solid transparent' : '1px solid rgba(2, 132, 199, 0.2)',
                      borderRadius: '999px',
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.78rem',
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: active ? '0 2px 8px rgba(14, 165, 233, 0.3)' : 'none',
                    }}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Tier: Legal Trademarks & Disclaimers */}
        <div style={{ paddingTop: '2.5rem', paddingBottom: '3rem', display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>
          <p style={{ margin: 0 }}>
            {t('footer.disclaimer')}
          </p>

          <p style={{ margin: 0 }}>
            {t('footer.practiceNote')}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(0, 0, 0, 0.08)' }}>
            <span>© {currentYear} Cishya IELTS Prep. {t('footer.rights')}</span>
            <span>{t('footer.tagline')}</span>
          </div>
        </div>
      </div>
    </Scroll3DBox>

    {/* Seamless Dark Accelerator Ending Strip — Flush With Zero Gap Terminus */}
    <div
      style={{
        margin: '0 -1.5rem 0 -1.5rem',
        marginBottom: 0,
        padding: '2rem 1.5rem 2.5rem 1.5rem',
        background: 'linear-gradient(180deg, rgba(8, 16, 28, 0.98) 0%, rgba(4, 9, 18, 1) 100%)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(56, 189, 248, 0.22)',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: '#94a3b8',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <div
          style={{
            fontWeight: 700,
            color: '#38bdf8',
            marginBottom: '0.35rem',
            textTransform: 'lowercase',
            letterSpacing: '0.04em',
            fontSize: '0.82rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#38bdf8',
              boxShadow: '0 0 10px rgba(56, 189, 248, 0.8)',
            }}
          />
          cishya ielts prep · band 7.5+ speaking accelerator
        </div>
        <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.65)', fontSize: '0.78rem', lineHeight: 1.55 }}>
          Full Mock Exam Room · Performance Analytics · 25 Part 1 Topics · 35+ Part 2 Cue Cards · 15 Part 3 Themes · Video Shadowing
        </p>
      </div>
    </div>
  </footer>
);
}
