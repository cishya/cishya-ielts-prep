/**
 * components/LandingPage.jsx
 * Public marketing homepage orchestrator for Cishya IELTS Prep (Cishya AI v.01).
 * Features cinematic glowing IELTS background, walking man loop, rolling volumetric fog,
 * liquid glass styling, and 3D slide animations.
 */

import React, { useState, useEffect, useCallback } from 'react';
import './landing/landing.css';

import OceanWavesIeltsBackground from './landing/OceanWavesIeltsBackground';
import LandingNav from './landing/LandingNav';
import LandingHero from './landing/LandingHero';
import PracticeJourney from './landing/PracticeJourney';
import SpeakingCapabilities from './landing/SpeakingCapabilities';
import FourSkillVision from './landing/FourSkillVision';
import PricingSection from './landing/PricingSection';
import FaqSection from './landing/FaqSection';
import LandingFooter from './landing/LandingFooter';
import PreviewNoticeModal from './landing/PreviewNoticeModal';

import { translateMarketing, getStoredMarketingLang } from '../utils/marketingI18n';
import { getReleaseMode } from '../utils/releaseConfig';

export default function LandingPage({
  user,
  onGetStarted,
  onSelectPlan,
  onEnterPlatform,
  onLoginClick,
}) {
  // Current marketing language (en, uz, ru)
  const [currentLang, setCurrentLang] = useState(() => getStoredMarketingLang());
  
  // Product release mode ('preview' | 'live')
  const [releaseMode, setReleaseMode] = useState(() => getReleaseMode());

  // Launch preview notice modal state
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewTargetPlan, setPreviewTargetPlan] = useState(null);

  // Translation lookup helper bound to current language
  const t = useCallback(
    (key, params) => translateMarketing(key, currentLang, params),
    [currentLang]
  );

  // Sync language changes locally and to the shared app storage when relevant
  const handleLanguageChange = (langId) => {
    setCurrentLang(langId);
    try {
      localStorage.setItem('cishya_marketing_lang', langId);
      // If language is supported by app LanguageContext (en or uz), sync as well
      if (langId === 'en' || langId === 'uz') {
        localStorage.setItem('cishya_language', langId);
      }
    } catch {
      // storage disabled
    }
  };

  const handleTriggerPreviewNotice = (planId) => {
    setPreviewTargetPlan(planId);
    setPreviewModalOpen(true);
  };

  const handleClosePreviewNotice = () => {
    setPreviewModalOpen(false);
    setPreviewTargetPlan(null);
  };

  return (
    <div className="landing-root" style={{ paddingBottom: 0, marginBottom: 0 }}>
      {/* Ocean Waves with Fogs & Giant Ocean-Colour IELTS Monumental Continuous Loop Video Background */}
      <OceanWavesIeltsBackground />

      {/* Atmospheric Oceanic Ambient Light Blobs — Strictly Contained to Prevent Vertical Overflow */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }} aria-hidden="true">
        <div className="liquid-ambient-orb liquid-orb-cyan" />
        <div className="liquid-ambient-orb liquid-orb-purple" />
        <div className="liquid-ambient-orb liquid-orb-emerald" />
      </div>

      {/* 1. Floating Liquid Glass Navigation Bar */}
      <LandingNav
        user={user}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        t={t}
        releaseMode={releaseMode}
        onGetStarted={onGetStarted}
        onEnterPlatform={onEnterPlatform}
        onLoginClick={onLoginClick}
      />

      <main style={{ position: 'relative', zIndex: 2 }}>
        {/* 2. Hero Section with 5-Stage Interactive Demonstration & 3D Tilt */}
        <LandingHero
          user={user}
          t={t}
          currentLang={currentLang}
          onGetStarted={onGetStarted}
          onEnterPlatform={onEnterPlatform}
        />

        {/* 3. 4-Step Practice Journey with 3D Slide Entrance */}
        <PracticeJourney
          t={t}
          onGetStarted={onGetStarted}
        />

        {/* 4. Speaking Capabilities 3-Group Architecture & Examiner Personas */}
        <SpeakingCapabilities
          t={t}
          onGetStarted={onGetStarted}
        />

        {/* 5. Four-Skill Umbrella Vision & 3D Roadmap Grid */}
        <FourSkillVision
          t={t}
        />

        {/* 6. Pricing Plans, Matrix & Preview Integration */}
        <PricingSection
          t={t}
          releaseMode={releaseMode}
          onGetStarted={onGetStarted}
          onSelectPlan={onSelectPlan}
          onTriggerPreviewNotice={handleTriggerPreviewNotice}
        />

        {/* 7. Comprehensive Accessible FAQ Accordion */}
        <FaqSection
          t={t}
        />
      </main>

      {/* 8. Professional Footer with Organic Liquid Wave & Legal Disclaimers */}
      <LandingFooter
        t={t}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
      />

      {/* 9. Launch Preview Notice Modal */}
      <PreviewNoticeModal
        isOpen={previewModalOpen}
        onClose={handleClosePreviewNotice}
        targetPlanId={previewTargetPlan}
        t={t}
        onExploreFree={onGetStarted}
      />
    </div>
  );
}
