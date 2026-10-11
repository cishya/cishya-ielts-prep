/**
 * components/landing/PracticeJourney.jsx
 * Interactive 4-step practice journey with Light Liquid Style theme,
 * 3D tilt preview mockup, and 3D slide-in animations.
 */

import React, { useState } from 'react';
import {
  Compass,
  Mic,
  Award,
  TrendingUp,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
  Volume2,
} from 'lucide-react';
import LiquidCard3D from './LiquidCard3D';
import Scroll3DBox from './Scroll3DBox';

export default function PracticeJourney({ t, onGetStarted }) {
  const [activeStepId, setActiveStepId] = useState('task');

  const steps = [
    {
      id: 'task',
      number: '01',
      title: t('journey.steps.0.title'),
      desc: t('journey.steps.0.desc'),
      badge: t('journey.steps.0.badge'),
      icon: Compass,
    },
    {
      id: 'record',
      number: '02',
      title: t('journey.steps.1.title'),
      desc: t('journey.steps.1.desc'),
      badge: t('journey.steps.1.badge'),
      icon: Mic,
    },
    {
      id: 'feedback',
      number: '03',
      title: t('journey.steps.2.title'),
      desc: t('journey.steps.2.desc'),
      badge: t('journey.steps.2.badge'),
      icon: Award,
    },
    {
      id: 'drill',
      number: '04',
      title: t('journey.steps.3.title'),
      desc: t('journey.steps.3.desc'),
      badge: t('journey.steps.3.badge'),
      icon: TrendingUp,
    },
  ];

  return (
    <section id="journey" className="landing-section" style={{ position: 'relative' }}>
      {/* 3D Opening Header */}
      <Scroll3DBox direction="header">
        <div className="landing-section-header">
          <span className="landing-pill">
            {t('journey.tag')}
          </span>
          <h2 className="landing-section-title">
            {t('journey.title')}
          </h2>
          <p className="landing-section-subtitle">
            {t('journey.subtitle')}
          </p>
        </div>
      </Scroll3DBox>

      {/* Interactive 2-Column Split: Steps list on left, Rich UI Mockup on right */}
      <div className="journey-grid">
        {/* Left Column: Interactive Step Buttons with 3D Slide Entrance */}
        <LiquidCard3D tiltFactor={4} slideDirection="left" glare={false}>
          <div>
            {steps.map((step) => {
              const isSelected = activeStepId === step.id;
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={`journey-step-btn ${isSelected ? 'is-selected' : ''}`}
                  style={{ width: '100%' }}
                >
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: isSelected
                        ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.18) 0%, rgba(56, 189, 248, 0.28) 100%)'
                        : 'rgba(241, 245, 249, 0.85)',
                      border: isSelected ? '1.5px solid #0284c7' : '1px solid rgba(226, 232, 240, 0.9)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isSelected ? '#0284c7' : '#64748b',
                      flexShrink: 0,
                      boxShadow: isSelected ? '0 4px 14px rgba(14, 165, 233, 0.25)' : 'none',
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: isSelected ? '#0284c7' : '#64748b' }}>
                          {step.number}
                        </span>
                        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: isSelected ? '#091224' : '#1e293b' }}>
                          {step.title}
                        </span>
                      </div>
                      <span
                        className="landing-pill"
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.15rem 0.55rem',
                          background: isSelected ? 'rgba(2, 132, 199, 0.1)' : 'rgba(241, 245, 249, 0.8)',
                          borderColor: isSelected ? 'rgba(2, 132, 199, 0.3)' : 'rgba(226, 232, 240, 0.9)',
                          color: isSelected ? '#0284c7' : '#64748b',
                        }}
                      >
                        {step.badge}
                      </span>
                    </div>

                    <p style={{ margin: 0, fontSize: '0.88rem', color: isSelected ? '#334155' : '#64748b', lineHeight: 1.5 }}>
                      {step.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </LiquidCard3D>

        {/* Right Column: Realistic UI Mockup for the Active Step wrapped in 3D Card */}
        <LiquidCard3D tiltFactor={9} slideDirection="right" glare={true}>
          <div className="landing-panel" style={{ padding: '2.1rem', minHeight: '390px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {/* STEP 1 MOCKUP: Task Selection */}
            {activeStepId === 'task' && (
              <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <span className="landing-pill" style={{ background: 'rgba(129, 140, 248, 0.1)', borderColor: 'rgba(129, 140, 248, 0.3)', color: '#4f46e5' }}>
                    Speaking Part 2 · Long Turn
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={12} /> 1 min prep • 2 min speech
                  </span>
                </div>

                <div style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(248, 250, 252, 0.65) 100%)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1.35rem', padding: '1.45rem', marginBottom: '1.25rem', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 8px 24px -4px rgba(15, 23, 42, 0.04)' }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '1.15rem', color: '#091224', fontWeight: 700 }}>
                    Describe an environmental project you know about
                  </h4>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '0.5rem', fontWeight: 600 }}>
                    You should say:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#334155', fontSize: '0.85rem', lineHeight: 1.6 }}>
                    <li>What the project is and what it aims to do</li>
                    <li>How you first found out about this initiative</li>
                    <li>What challenges the project organizers face</li>
                    <li>And explain why you consider this work important</li>
                  </ul>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Examiner: Dr. Evelyn Reed
                  </div>
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="landing-btn landing-btn-primary"
                    style={{ padding: '0.65rem 1.25rem', fontSize: '0.88rem' }}
                  >
                    <span>Begin 1-Minute Prep</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 MOCKUP: Live Audio Recording */}
            {activeStepId === 'record' && (
              <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <span className="landing-pill landing-pill-live">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#059669', boxShadow: '0 0 8px #10b981' }} />
                    Recording Active
                  </span>
                  <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#091224', fontFamily: 'monospace' }}>
                    01:42 / 02:00
                  </span>
                </div>

                <div style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(248, 250, 252, 0.65) 100%)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1.35rem', padding: '1.65rem', textAlign: 'center', marginBottom: '1.25rem', boxShadow: 'inset 0 1.5px 1px #ffffff, 0 8px 24px -4px rgba(15, 23, 42, 0.04)' }}>
                  <div style={{ width: '68px', height: '68px', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.12)', border: '2px solid #e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', color: '#e11d48', animation: 'pulse 1.8s infinite', boxShadow: '0 0 24px rgba(244, 63, 94, 0.25)' }}>
                    <Mic size={30} />
                  </div>

                  <div className="waveform-container" style={{ justifyContent: 'center', marginBottom: '0.75rem' }}>
                    {[8, 16, 24, 12, 22, 14, 26, 18, 24, 12, 18, 8, 22, 14].map((h, i) => (
                      <span key={i} className="waveform-bar" style={{ height: `${h}px`, animationDelay: `${i * 0.08}s` }} />
                    ))}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    Audio captured in high-fidelity Opus format. Local playback is free and unlimited.
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="landing-btn landing-btn-secondary"
                    style={{ borderColor: 'rgba(244, 63, 94, 0.45)', color: '#e11d48' }}
                  >
                    <span>Finish & Analyze Answer</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 MOCKUP: Diagnostic Feedback */}
            {activeStepId === 'feedback' && (
              <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span className="landing-pill" style={{ background: 'rgba(2, 132, 199, 0.12)', borderColor: 'rgba(2, 132, 199, 0.35)', color: '#0284c7' }}>
                    Diagnostic Report
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Text-analysis-v2 rubric engine
                  </span>
                </div>

                {/* Criterion Bands Matrix */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 249, 255, 0.75) 100%)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1rem', padding: '0.9rem', textAlign: 'center', boxShadow: 'inset 0 1px 1px #ffffff, 0 4px 14px rgba(15, 23, 42, 0.04)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Fluency (FC)</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0284c7', marginTop: '0.15rem' }}>6.5</div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>WPM: 134</div>
                  </div>
                  <div style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 249, 255, 0.75) 100%)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1rem', padding: '0.9rem', textAlign: 'center', boxShadow: 'inset 0 1px 1px #ffffff, 0 4px 14px rgba(15, 23, 42, 0.04)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Lexical (LR)</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#059669', marginTop: '0.15rem' }}>7.0</div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>TTR: 0.62</div>
                  </div>
                  <div style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 249, 255, 0.75) 100%)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1rem', padding: '0.9rem', textAlign: 'center', boxShadow: 'inset 0 1px 1px #ffffff, 0 4px 14px rgba(15, 23, 42, 0.04)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Grammar (GRA)</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#d97706', marginTop: '0.15rem' }}>6.0</div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>2 past slips</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.95)', borderRadius: '1rem', padding: '1.05rem', marginBottom: '1rem', boxShadow: 'inset 0 1px 1px #ffffff' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', marginBottom: '0.25rem' }}>
                    Observed Strength:
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#334155' }}>
                    "Demonstrated flexible discourse markers ('furthermore', 'on balance') linking complex ideas smoothly."
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 MOCKUP: Next Practice Drill */}
            {activeStepId === 'drill' && (
              <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span className="landing-pill" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)', color: '#059669' }}>
                    Targeted Next Step
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    3-Minute Routine
                  </span>
                </div>

                <div style={{ background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.85) 0%, rgba(240, 249, 255, 0.95) 100%)', border: '1px solid rgba(56, 189, 248, 0.45)', borderRadius: '1.1rem', padding: '1.35rem', marginBottom: '1.35rem', boxShadow: '0 4px 16px rgba(14, 165, 233, 0.1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                    <Sparkles size={16} style={{ color: '#0284c7' }} />
                    <span style={{ fontWeight: 700, color: '#091224', fontSize: '1.05rem' }}>
                      Drill: Complex Conditional Sentences
                    </span>
                  </div>
                  <p style={{ margin: '0 0 0.85rem 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.55 }}>
                    Practise introducing answers with "Had it not been for..." and "Were governments to act...". Even one clean complex conditional lifts GRA visibility.
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.78rem', color: '#0284c7' }}>
                    <Volume2 size={14} />
                    <span>Includes native audio shadowing template</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onGetStarted}
                  className="landing-btn landing-btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <span>Launch Practice Studio</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </LiquidCard3D>
      </div>
    </section>
  );
}
