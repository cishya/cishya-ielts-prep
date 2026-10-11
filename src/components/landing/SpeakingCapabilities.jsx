/**
 * components/landing/SpeakingCapabilities.jsx
 * Structured 3-column breakdown of Speaking capabilities: Practise, Understand, Improve.
 * Incorporates 2D examiner portrait references with liquid glowing rings and 3D card tilt.
 */

import React from 'react';
import {
  Mic2,
  Clock,
  Sparkles,
  BookOpen,
  CheckCircle,
  FileText,
  Volume2,
  Users,
  Compass,
  ArrowRight,
} from 'lucide-react';
import { personas } from '../../examiner/personas';
import LiquidCard3D from './LiquidCard3D';
import Scroll3DBox from './Scroll3DBox';

export default function SpeakingCapabilities({ t, onGetStarted }) {
  const basePath = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const examinersPngUrl = `${basePath.endsWith('/') ? basePath : basePath + '/'}assets/examiners.png`;

  return (
    <section id="capabilities" className="landing-section" style={{ position: 'relative' }}>
      {/* 3D Opening Header */}
      <Scroll3DBox direction="header">
        <div className="landing-section-header">
          <span className="landing-pill">
            {t('capabilities.tag')}
          </span>
          <h2 className="landing-section-title">
            {t('capabilities.title')}
          </h2>
          <p className="landing-section-subtitle">
            {t('capabilities.subtitle')}
          </p>
        </div>
      </Scroll3DBox>

      {/* 3-Group Architecture Grid with 3D Staggered Slide */}
      <div className="capabilities-grid">
        {/* GROUP 1: Practise */}
        <LiquidCard3D tiltFactor={7} slideDirection="up" delay={0} glare={true} style={{ height: '100%' }}>
          <div className="landing-panel" style={{ padding: '2.1rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.35rem' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.35) 0%, rgba(14, 165, 233, 0.15) 100%)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#38bdf8',
                    boxShadow: '0 0 18px rgba(56, 189, 248, 0.35)',
                  }}
                >
                  <Mic2 size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#091224' }}>
                    {t('capabilities.practiseGroup.name')}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {t('capabilities.practiseGroup.tagline')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', marginTop: '1.65rem' }}>
                {/* Item 1 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.practiseGroup.items.0.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.practiseGroup.items.0.desc')}
                  </div>
                </div>

                {/* Item 2 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.practiseGroup.items.1.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.practiseGroup.items.1.desc')}
                  </div>
                </div>

                {/* Item 3 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.practiseGroup.items.2.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.practiseGroup.items.2.desc')}
                  </div>
                </div>
              </div>
            </div>

            {/* Micro preview indicator */}
            <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(0, 0, 0, 0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
                <span>IELTS test timing: 11–14 mins</span>
                <span style={{ color: '#0284c7', fontWeight: 700 }}>Standard compliance</span>
              </div>
            </div>
          </div>
        </LiquidCard3D>

        {/* GROUP 2: Understand (with Examiner Personas preview) */}
        <LiquidCard3D tiltFactor={7} slideDirection="up" delay={120} glare={true} style={{ height: '100%' }}>
          <div className="landing-panel" style={{ padding: '2.1rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.35rem' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.35) 0%, rgba(129, 140, 248, 0.15) 100%)',
                    border: '1px solid rgba(167, 139, 250, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#c4b5fd',
                    boxShadow: '0 0 18px rgba(167, 139, 250, 0.35)',
                  }}
                >
                  <Sparkles size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#091224' }}>
                    {t('capabilities.understandGroup.name')}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {t('capabilities.understandGroup.tagline')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', marginTop: '1.65rem' }}>
                {/* Item 1 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.understandGroup.items.0.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.understandGroup.items.0.desc')}
                  </div>
                </div>

                {/* Item 2 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.understandGroup.items.1.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.understandGroup.items.1.desc')}
                  </div>
                </div>

                {/* Item 3: Examiner Personas & 4 Face Avatars */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.understandGroup.items.2.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58, marginBottom: '0.95rem' }}>
                    {t('capabilities.understandGroup.items.2.desc')}
                  </div>

                  {/* 4 Persona Face Sprites from examiners.png with liquid halos */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.55rem' }}>
                    {personas.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(240, 249, 255, 0.85) 100%)',
                          border: '1px solid rgba(2, 132, 199, 0.18)',
                          borderRadius: '0.85rem',
                          padding: '0.55rem 0.35rem',
                          textAlign: 'center',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
                        }}
                        title={`${p.name} - ${p.role}`}
                      >
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            margin: '0 auto 0.3rem auto',
                            backgroundImage: `url("${examinersPngUrl}")`,
                            backgroundSize: '200% 200%',
                            backgroundPosition: p.portrait,
                            border: `2px solid ${p.color || '#38bdf8'}`,
                            boxShadow: `0 0 10px ${p.color || '#38bdf8'}60`,
                          }}
                        />
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#091224', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.name.split(' ')[0]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(0, 0, 0, 0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
                <span>Rubric: 2025 Public Standards</span>
                <span style={{ color: '#7c3aed', fontWeight: 700 }}>Zero score inflation</span>
              </div>
            </div>
          </div>
        </LiquidCard3D>

        {/* GROUP 3: Improve */}
        <LiquidCard3D tiltFactor={7} slideDirection="up" delay={240} glare={true} style={{ height: '100%' }}>
          <div className="landing-panel" style={{ padding: '2.1rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.35rem' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(52, 211, 153, 0.35) 0%, rgba(14, 165, 233, 0.15) 100%)',
                    border: '1px solid rgba(52, 211, 153, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#059669',
                    boxShadow: '0 0 18px rgba(52, 211, 153, 0.35)',
                  }}
                >
                  <Compass size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#091224' }}>
                    {t('capabilities.improveGroup.name')}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {t('capabilities.improveGroup.tagline')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', marginTop: '1.65rem' }}>
                {/* Item 1 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.improveGroup.items.0.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.improveGroup.items.0.desc')}
                  </div>
                </div>

                {/* Item 2 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.improveGroup.items.1.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.improveGroup.items.1.desc')}
                  </div>
                </div>

                {/* Item 3 */}
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                    {t('capabilities.improveGroup.items.2.title')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.58 }}>
                    {t('capabilities.improveGroup.items.2.desc')}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(0, 0, 0, 0.07)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
                <span>Targeted drills</span>
                <span style={{ color: '#059669', fontWeight: 700 }}>Active recall</span>
              </div>
            </div>
          </div>
        </LiquidCard3D>
      </div>
    </section>
  );
}
