/**
 * components/landing/LandingHero.jsx
 * High-converting Hero section with Light Liquid Style theme, 3D tilt demonstration,
 * and 3D slide-in animations.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  Shield,
  Layers,
} from 'lucide-react';
import LiquidCard3D from './LiquidCard3D';

export default function LandingHero({
  user,
  t,
  currentLang,
  onGetStarted,
  onEnterPlatform,
}) {
  // Demonstration stage (1 to 5)
  const [stage, setStage] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const timerRef = useRef(null);

  // Auto-advance through demo stages when isPlaying
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setStage((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 4200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleStepClick = (stepIndex) => {
    setStage(stepIndex);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReplay = () => {
    setStage(1);
    setIsPlaying(true);
  };

  // Optional voice demonstration via browser SpeechSynthesis
  const handleToggleAudio = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isAudioPlaying) {
      window.speechSynthesis.cancel();
      setIsAudioPlaying(false);
      return;
    }

    const textToSpeak = stage === 1
      ? t('demo.question')
      : stage >= 4
      ? t('demo.correctedSpoken')
      : t('demo.candidateSpoken');

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'en-GB';
    utterance.rate = stage === 1 ? 0.95 : 1.0;
    
    utterance.onend = () => setIsAudioPlaying(false);
    utterance.onerror = () => setIsAudioPlaying(false);

    window.speechSynthesis.cancel();
    setIsAudioPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const scrollToPricing = (e) => {
    e.preventDefault();
    const element = document.getElementById('pricing');
    if (element) {
      const yOffset = -70;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" style={{ position: 'relative' }}>
      <div className="landing-section hero-wrapper">
        {/* Left Column: Narrative with 3D Slide Entrance */}
        <LiquidCard3D tiltFactor={4} slideDirection="left" glare={false}>
          <div>
            {/* Module live status badge */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <span className="landing-pill landing-pill-live">
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#059669',
                    boxShadow: '0 0 10px #10b981',
                  }}
                />
                {t('hero.moduleStatus')}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="hero-headline">
              {t('hero.headline')}
            </h1>

            {/* Subheadline */}
            <p className="hero-subheadline">
              {t('hero.subheadline')}
            </p>

            {/* Action CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem' }}>
              {user ? (
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="landing-btn landing-btn-primary"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1.05rem' }}
                >
                  <span>{t('hero.ctaResume')}</span>
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="landing-btn landing-btn-primary"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1.05rem' }}
                >
                  <span>{t('hero.ctaPrimary')}</span>
                  <ArrowRight size={18} />
                </button>
              )}

              <a
                href="#pricing"
                onClick={scrollToPricing}
                className="landing-btn landing-btn-secondary"
                style={{ padding: '0.85rem 1.55rem', fontSize: '1rem' }}
              >
                <span>{t('hero.ctaSecondary')}</span>
              </a>
            </div>

            {/* Trust & Policy Microcopy */}
            <div className="hero-trust-badge">
              <Shield size={14} style={{ color: '#0284c7' }} />
              <span>{t('hero.freeNotice')}</span>
            </div>
          </div>
        </LiquidCard3D>

        {/* Right Column: Signature 5-Stage Interactive Demonstration wrapped in 3D Card */}
        <LiquidCard3D tiltFactor={8} slideDirection="right" glare={true}>
          <div id="demo" className="landing-panel" style={{ padding: '1.85rem', position: 'relative' }}>
            {/* Demo Header & Prepared Notice */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid rgba(226, 232, 240, 0.75)', paddingBottom: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 850, textTransform: 'uppercase', letterSpacing: '0.075em', color: '#0284c7', textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                  {t('demo.title')}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 500, marginTop: '0.2rem', textShadow: '0 1px 1px rgba(255, 255, 255, 0.6)' }}>
                  {t('hero.demoNotice')}
                </div>
              </div>

              {/* Stage Pill Counter */}
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  color: '#0284c7',
                  background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(56, 189, 248, 0.22) 100%)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'rgba(2, 132, 199, 0.32)',
                  borderTopColor: 'rgba(255, 255, 255, 0.95)',
                  padding: '0.28rem 0.85rem',
                  borderRadius: '999px',
                  boxShadow: 'inset 0 1px 1px #fff, 0 2px 10px rgba(14, 165, 233, 0.15)',
                  textShadow: '0 1px 1px rgba(255, 255, 255, 0.7)',
                }}
              >
                Step {stage}/5
              </div>
            </div>

            {/* Interactive Stage Step Indicators */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '0.35rem',
                marginBottom: '1.35rem',
              }}
            >
              {[1, 2, 3, 4, 5].map((s) => {
                const isActive = stage === s;
                const isPast = stage > s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStepClick(s)}
                    style={{
                      background: isActive
                        ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.18) 0%, rgba(56, 189, 248, 0.32) 100%)'
                        : isPast
                        ? 'rgba(255, 255, 255, 0.65)'
                        : 'rgba(255, 255, 255, 0.40)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      border: isActive
                        ? '1.5px solid #0284c7'
                        : '1px solid rgba(255, 255, 255, 0.85)',
                      borderRadius: '999px',
                      padding: '0.42rem 0.25rem',
                      color: isActive ? '#0284c7' : isPast ? '#070b14' : '#475569',
                      fontSize: '0.74rem',
                      fontWeight: isActive ? 800 : 650,
                      cursor: 'pointer',
                      transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                      textAlign: 'center',
                      boxShadow: isActive
                        ? 'inset 0 1px 1px #ffffff, 0 3px 10px rgba(14, 165, 233, 0.24)'
                        : 'inset 0 1px 1px rgba(255, 255, 255, 0.8)',
                      textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)',
                    }}
                    title={t(`demo.stagePills.${s}`)}
                  >
                    {t(`demo.stagePills.${s}`)}
                  </button>
                );
              })}
            </div>

            {/* Interactive Card Body Rendering Stages with 3D Depth */}
            <div
              style={{
                minHeight: '260px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'linear-gradient(138deg, rgba(255, 255, 255, 0.88) 0%, rgba(248, 250, 252, 0.76) 50%, rgba(240, 249, 255, 0.82) 100%)',
                backdropFilter: 'blur(40px) saturate(210%) brightness(105%)',
                WebkitBackdropFilter: 'blur(40px) saturate(210%) brightness(105%)',
                borderRadius: '1.5rem',
                border: '1.5px solid rgba(255, 255, 255, 0.96)',
                padding: '1.55rem',
                position: 'relative',
                transform: 'translateZ(20px)',
                boxShadow: 'inset 0 1.8px 1.5px #ffffff, inset 0 -1px 1.5px rgba(2, 132, 199, 0.12), 0 14px 34px -6px rgba(15, 23, 42, 0.08), 0 0 28px rgba(56, 189, 248, 0.12)',
              }}
            >
              {/* STAGE 1: Examiner Question */}
              {stage === 1 && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="landing-pill" style={{ background: 'rgba(129, 140, 248, 0.16)', borderColor: 'rgba(129, 140, 248, 0.4)', color: '#4338ca' }}>
                      {t('demo.step1Tag')}
                    </span>
                    <span style={{ fontSize: '0.80rem', color: '#334155', fontWeight: 600 }}>
                      {t('demo.part')}
                    </span>
                  </div>
                  <div style={{ fontSize: '1.24rem', fontWeight: 750, color: '#070b14', lineHeight: 1.42, marginBottom: '1.05rem', textShadow: '0 1px 1px rgba(255, 255, 255, 0.9)' }}>
                    "{t('demo.question')}"
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#334155', fontSize: '0.84rem', fontWeight: 550 }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #818cf8, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontWeight: 800, fontSize: '0.76rem', boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)' }}>
                      E
                    </div>
                    <span>{t('demo.examiner')}</span>
                  </div>
                </div>
              )}

              {/* STAGE 2: Spoken candidate response with waveform */}
              {stage === 2 && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span className="landing-pill" style={{ background: 'rgba(2, 132, 199, 0.14)', borderColor: 'rgba(2, 132, 199, 0.4)', color: '#0284c7' }}>
                      {t('demo.step2Tag')}
                    </span>
                    {/* Animated Waveform */}
                    <div className="waveform-container">
                      {[12, 22, 10, 26, 18, 24, 12, 20, 26, 16, 10, 18].map((h, i) => (
                        <span
                          key={i}
                          className="waveform-bar"
                          style={{
                            animationDelay: `${i * 0.09}s`,
                            height: `${h}px`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div style={{ fontSize: '1.08rem', color: '#070b14', fontWeight: 500, lineHeight: 1.62, background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(240, 249, 255, 0.55) 100%)', backdropFilter: 'blur(20px) saturate(200%)', WebkitBackdropFilter: 'blur(20px) saturate(200%)', padding: '1.2rem', borderRadius: '1.1rem', border: '1px solid rgba(255, 255, 255, 0.95)', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 6px 20px rgba(15, 23, 42, 0.04), 0 0 16px rgba(56, 189, 248, 0.06)', textShadow: '0 1px 1px rgba(255, 255, 255, 0.85)' }}>
                    "{t('demo.candidateSpoken')}"
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600, marginTop: '0.75rem', textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                    Transcribed in real time • Duration: 6.4s • WPM: 132
                  </div>
                </div>
              )}

              {/* STAGE 3: Targeted highlight on specific slip */}
              {stage === 3 && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="landing-pill" style={{ background: 'rgba(244, 63, 94, 0.14)', borderColor: 'rgba(244, 63, 94, 0.4)', color: '#e11d48' }}>
                      {t('demo.step3Tag')}
                    </span>
                    <span style={{ fontSize: '0.80rem', color: '#be123c', fontWeight: 700 }}>
                      {t('demo.highlightCriterion')}
                    </span>
                  </div>

                  <div style={{ fontSize: '1.08rem', color: '#070b14', fontWeight: 500, lineHeight: 1.62, background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(240, 249, 255, 0.55) 100%)', backdropFilter: 'blur(20px) saturate(200%)', WebkitBackdropFilter: 'blur(20px) saturate(200%)', padding: '1.2rem', borderRadius: '1.1rem', border: '1px solid rgba(255, 255, 255, 0.95)', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 6px 20px rgba(15, 23, 42, 0.04), 0 0 16px rgba(56, 189, 248, 0.06)', textShadow: '0 1px 1px rgba(255, 255, 255, 0.85)' }}>
                    Yesterday evening <span className="demo-highlight">I go</span> to the local park with two of my university classmates and we <span className="demo-highlight">have</span> a very good time.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#be123c', fontSize: '0.80rem', fontWeight: 650, marginTop: '0.75rem' }}>
                    <AlertCircle size={15} />
                    <span>Grammar slip detected in past-time narrative frame</span>
                  </div>
                </div>
              )}

              {/* STAGE 4: Grounded feedback and corrected example */}
              {stage === 4 && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="landing-pill" style={{ background: 'rgba(16, 185, 129, 0.14)', borderColor: 'rgba(16, 185, 129, 0.4)', color: '#047857' }}>
                      {t('demo.step4Tag')}
                    </span>
                    <span style={{ fontSize: '0.80rem', color: '#334155', fontWeight: 650 }}>
                      Band 6.0 → 7.0 Upgrade
                    </span>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, rgba(236, 253, 245, 0.85) 0%, rgba(209, 250, 229, 0.65) 100%)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderWidth: '1px', borderStyle: 'solid', borderColor: 'rgba(16, 185, 129, 0.4)', borderTopColor: '#ffffff', borderRadius: '1.1rem', padding: '1.15rem', marginBottom: '0.85rem', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 6px 20px rgba(16, 185, 129, 0.12)' }}>
                    <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', fontWeight: 850, letterSpacing: '0.04em', color: '#047857', marginBottom: '0.3rem', textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                      {t('demo.correctedLabel')}
                    </div>
                    <div style={{ fontSize: '1.04rem', color: '#070b14', fontWeight: 550, lineHeight: 1.55, textShadow: '0 1px 1px rgba(255, 255, 255, 0.85)' }}>
                      Yesterday evening <span className="demo-correction-highlight">I went</span> to the local park with two of my university classmates and we <span className="demo-correction-highlight">had</span> a very good time.
                    </div>
                  </div>

                  <div style={{ fontSize: '0.86rem', color: '#1e293b', fontWeight: 500, lineHeight: 1.55, background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(240, 249, 255, 0.55) 100%)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', padding: '0.95rem 1.1rem', borderRadius: '0.95rem', border: '1px solid rgba(255, 255, 255, 0.95)', boxShadow: 'inset 0 1px 1px #ffffff', textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                    💡 {t('demo.explanation')}
                  </div>
                </div>
              )}

              {/* STAGE 5: Your next practice drill */}
              {stage === 5 && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="landing-pill" style={{ background: 'rgba(2, 132, 199, 0.14)', borderColor: 'rgba(2, 132, 199, 0.4)', color: '#0284c7' }}>
                      {t('demo.step5Tag')}
                    </span>
                    <span style={{ fontSize: '0.80rem', color: '#334155', fontWeight: 650 }}>
                      {t('demo.nextDrillTitle')}
                    </span>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.82) 0%, rgba(240, 249, 255, 0.92) 100%)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderWidth: '1px', borderStyle: 'solid', borderColor: 'rgba(56, 189, 248, 0.55)', borderTopColor: '#ffffff', borderRadius: '1.15rem', padding: '1.25rem', marginBottom: '1.15rem', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 8px 24px rgba(14, 165, 233, 0.16)' }}>
                    <div style={{ fontSize: '1.12rem', fontWeight: 850, color: '#070b14', marginBottom: '0.4rem', textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                      {t('demo.nextDrillName')}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: '#1e293b', fontWeight: 500, lineHeight: 1.55, textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)' }}>
                      {t('demo.nextDrillDesc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="landing-btn landing-btn-primary"
                    style={{ width: '100%', padding: '0.85rem 1rem', fontSize: '0.98rem', justifyContent: 'center' }}
                  >
                    <span>{t('demo.nextDrillAction')}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Demonstration Controls: Play/Pause, Replay, Audio Preview */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.15rem', paddingTop: '0.95rem', borderTop: '1px solid rgba(226, 232, 240, 0.75)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.75) 0%, rgba(240, 249, 255, 0.55) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.92)',
                    borderRadius: '999px',
                    padding: '0.42rem 0.9rem',
                    color: '#070b14',
                    fontSize: '0.80rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.38rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: 'inset 0 1px 1px #fff, 0 3px 10px rgba(15, 23, 42, 0.05)',
                    textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)',
                  }}
                >
                  {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPlaying ? t('demo.pause') : t('demo.play')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.70) 0%, rgba(240, 249, 255, 0.50) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.9)',
                    borderRadius: '999px',
                    padding: '0.42rem 0.8rem',
                    color: '#334155',
                    fontSize: '0.80rem',
                    fontWeight: 650,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.32rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: 'inset 0 1px 1px #fff, 0 3px 8px rgba(15, 23, 42, 0.04)',
                    textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)',
                  }}
                  title={t('demo.replay')}
                >
                  <RotateCcw size={13} />
                  <span>{t('demo.replay')}</span>
                </button>
              </div>

              {/* Audio Voice Preview Toggle */}
              <button
                type="button"
                onClick={handleToggleAudio}
                style={{
                  background: isAudioPlaying
                    ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.2) 0%, rgba(56, 189, 248, 0.32) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.75) 0%, rgba(240, 249, 255, 0.55) 100%)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: isAudioPlaying ? '1.5px solid #0284c7' : '1px solid rgba(255, 255, 255, 0.92)',
                  borderRadius: '999px',
                  padding: '0.42rem 0.9rem',
                  color: isAudioPlaying ? '#0284c7' : '#070b14',
                  fontSize: '0.80rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.42rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isAudioPlaying
                    ? 'inset 0 1px 1px #fff, 0 3px 12px rgba(14, 165, 233, 0.25)'
                    : 'inset 0 1px 1px #fff, 0 3px 10px rgba(15, 23, 42, 0.05)',
                  textShadow: '0 1px 1px rgba(255, 255, 255, 0.8)',
                }}
                title={isAudioPlaying ? t('demo.stopAudio') : t('demo.listenSample')}
              >
                {isAudioPlaying ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{isAudioPlaying ? t('demo.stopAudio') : t('demo.listenSample')}</span>
              </button>
            </div>
          </div>
        </LiquidCard3D>
      </div>
    </section>
  );
}
