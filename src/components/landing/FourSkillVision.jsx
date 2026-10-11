/**
 * components/landing/FourSkillVision.jsx
 * Four-skill platform roadmap displaying Speaking as "Available in v.01"
 * and Reading, Listening, and Writing as "Coming soon", with 3D slide entrance.
 */

import React from 'react';
import {
  Mic,
  BookOpen,
  Headphones,
  PenTool,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import { RELEASE_CONFIG } from '../../utils/releaseConfig';
import LiquidCard3D from './LiquidCard3D';
import Scroll3DBox from './Scroll3DBox';

export default function FourSkillVision({ t }) {
  const modules = [
    {
      id: 'speaking',
      icon: Mic,
      color: '#38bdf8',
      bgGlow: 'linear-gradient(135deg, rgba(56, 189, 248, 0.35) 0%, rgba(14, 165, 233, 0.15) 100%)',
      borderAccent: 'rgba(56, 189, 248, 0.5)',
      title: t('vision.modules.speaking.title'),
      status: t('vision.modules.speaking.status'),
      isLive: true,
      description: t('vision.modules.speaking.description'),
      features: [
        t('vision.modules.speaking.features.0'),
        t('vision.modules.speaking.features.1'),
        t('vision.modules.speaking.features.2'),
        t('vision.modules.speaking.features.3'),
      ],
    },
    {
      id: 'reading',
      icon: BookOpen,
      color: '#a78bfa',
      bgGlow: 'linear-gradient(135deg, rgba(167, 139, 250, 0.25) 0%, rgba(129, 140, 248, 0.1) 100%)',
      borderAccent: 'rgba(167, 139, 250, 0.35)',
      title: t('vision.modules.reading.title'),
      status: t('vision.modules.reading.status'),
      isLive: false,
      description: t('vision.modules.reading.description'),
      features: [
        t('vision.modules.reading.features.0'),
        t('vision.modules.reading.features.1'),
        t('vision.modules.reading.features.2'),
        t('vision.modules.reading.features.3'),
      ],
    },
    {
      id: 'listening',
      icon: Headphones,
      color: '#34d399',
      bgGlow: 'linear-gradient(135deg, rgba(52, 211, 153, 0.25) 0%, rgba(14, 165, 233, 0.1) 100%)',
      borderAccent: 'rgba(52, 211, 153, 0.35)',
      title: t('vision.modules.listening.title'),
      status: t('vision.modules.listening.status'),
      isLive: false,
      description: t('vision.modules.listening.description'),
      features: [
        t('vision.modules.listening.features.0'),
        t('vision.modules.listening.features.1'),
        t('vision.modules.listening.features.2'),
        t('vision.modules.listening.features.3'),
      ],
    },
    {
      id: 'writing',
      icon: PenTool,
      color: '#fbbf24',
      bgGlow: 'linear-gradient(135deg, rgba(251, 191, 36, 0.25) 0%, rgba(245, 158, 11, 0.1) 100%)',
      borderAccent: 'rgba(251, 191, 36, 0.35)',
      title: t('vision.modules.writing.title'),
      status: t('vision.modules.writing.status'),
      isLive: false,
      description: t('vision.modules.writing.description'),
      features: [
        t('vision.modules.writing.features.0'),
        t('vision.modules.writing.features.1'),
        t('vision.modules.writing.features.2'),
        t('vision.modules.writing.features.3'),
      ],
    },
  ];

  return (
    <section id="roadmap" className="landing-section" style={{ position: 'relative' }}>
      {/* 3D Opening Header */}
      <Scroll3DBox direction="header">
        <div className="landing-section-header">
          <span className="landing-pill">
            {t('vision.tag')}
          </span>
          <h2 className="landing-section-title">
            {t('vision.title')}
          </h2>
          <p className="landing-section-subtitle">
            {t('vision.subtitle')}
          </p>
        </div>
      </Scroll3DBox>

      {/* 4-Skill Matrix Grid with 3D Slide Entrance */}
      <div className="vision-grid">
        {modules.map((m, idx) => {
          const Icon = m.icon;
          return (
            <LiquidCard3D
              key={m.id}
              tiltFactor={8}
              slideDirection="up"
              delay={idx * 100}
              glare={true}
              style={{ height: '100%' }}
            >
              <div
                className={`vision-card ${m.isLive ? 'is-active' : ''}`}
                style={{ height: '100%' }}
              >
                <div>
                  {/* Header with Icon & Availability Pill */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.35rem' }}>
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        background: m.bgGlow,
                        border: `1px solid ${m.borderAccent}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: m.color,
                        boxShadow: `0 0 16px ${m.color}40`,
                      }}
                    >
                      <Icon size={24} />
                    </div>

                    <span
                      className={`landing-pill ${m.isLive ? 'landing-pill-live' : 'landing-pill-soon'}`}
                      style={{ fontSize: '0.72rem' }}
                    >
                      {m.isLive && (
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: '#34d399',
                            boxShadow: '0 0 8px #34d399',
                          }}
                        />
                      )}
                      {m.status}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 0.6rem 0', fontSize: '1.35rem', fontWeight: 800, color: '#091224' }}>
                    {m.title}
                  </h3>

                  <p style={{ margin: '0 0 1.35rem 0', fontSize: '0.86rem', color: '#475569', lineHeight: 1.58 }}>
                    {m.description}
                  </p>

                  {/* Feature Bullets */}
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {m.features.map((feat, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.83rem', color: m.isLive ? '#0f172a' : '#64748b' }}>
                        <CheckCircle2
                          size={15}
                          style={{ color: m.isLive ? '#0284c7' : '#94a3b8', marginTop: '0.15rem', flexShrink: 0 }}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom State Label */}
                <div style={{ marginTop: '1.65rem', paddingTop: '1.1rem', borderTop: '1px solid rgba(0, 0, 0, 0.07)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: m.isLive ? '#0284c7' : '#64748b' }}>
                    {m.isLive ? 'Active in current release' : 'In active research & development'}
                  </span>
                </div>
              </div>
            </LiquidCard3D>
          );
        })}
      </div>

      {/* Central Roadmap Disclaimer Note */}
      <div
        style={{
          marginTop: '3rem',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(240, 249, 255, 0.9) 100%)',
          border: '1px solid rgba(2, 132, 199, 0.2)',
          borderRadius: '1.25rem',
          padding: '1.15rem 1.65rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem',
          color: '#334155',
          fontSize: '0.86rem',
          lineHeight: 1.55,
          boxShadow: '0 8px 30px rgba(15, 23, 42, 0.05)',
        }}
      >
        <Info size={20} style={{ color: '#0284c7', flexShrink: 0 }} />
        <span>{t('vision.roadmapNote')}</span>
      </div>
    </section>
  );
}
