/**
 * components/landing/PricingSection.jsx
 * Truthful pricing plans, comparison matrix, and launch preview integration
 * with liquid glass styling and 3D slide-in animations.
 */

import React, { useState } from 'react';
import {
  Check,
  X,
  Sparkles,
  ArrowRight,
  Shield,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PLANS } from '../../utils/planConfig';
import LiquidCard3D from './LiquidCard3D';
import Scroll3DBox from './Scroll3DBox';

export default function PricingSection({
  t,
  releaseMode,
  onGetStarted,
  onSelectPlan,
  onTriggerPreviewNotice,
}) {
  const [showComparison, setShowComparison] = useState(false);

  const handlePlanAction = (planId) => {
    if (planId === 'free') {
      onGetStarted();
      return;
    }

    if (releaseMode === 'preview') {
      onTriggerPreviewNotice(planId);
    } else {
      onSelectPlan(planId);
    }
  };

  const comparisonRows = [
    // Practice Allowances
    {
      category: t('pricing.comparisonTable.categoryAllowance'),
      name: t('pricing.comparisonTable.rows.answers'),
      free: '5 / month',
      plus: '60 / month',
      pro: '150 / month',
    },
    {
      name: t('pricing.comparisonTable.rows.mocks'),
      free: '1 introductory',
      plus: '2 / month',
      pro: '6 / month',
    },
    {
      name: t('pricing.comparisonTable.rows.localRecording'),
      free: 'Unlimited',
      plus: 'Unlimited',
      pro: 'Unlimited',
    },

    // Speaking Content & Personas
    {
      category: t('pricing.comparisonTable.categoryContent'),
      name: t('pricing.comparisonTable.rows.topicBank'),
      free: 'Curated starter topics',
      plus: 'Full topic bank',
      pro: 'Full topic bank',
    },
    {
      name: t('pricing.comparisonTable.rows.examiners'),
      free: '1 (Dr. Reed)',
      plus: 'All 4 personalities',
      pro: 'All 4 personalities',
    },
    {
      name: t('pricing.comparisonTable.rows.part2Scratchpad'),
      free: true,
      plus: true,
      pro: true,
    },

    // Tools & Analytics
    {
      category: t('pricing.comparisonTable.categoryTools'),
      name: t('pricing.comparisonTable.rows.storyGenerations'),
      free: false,
      plus: '5 / month',
      pro: '15 / month',
    },
    {
      name: t('pricing.comparisonTable.rows.shadowing'),
      free: 'Starter drills',
      plus: 'Full library',
      pro: 'Full library',
    },
    {
      name: t('pricing.comparisonTable.rows.notes'),
      free: 'Local',
      plus: 'Cloud synced',
      pro: 'Cloud synced',
    },
    {
      name: t('pricing.comparisonTable.rows.pdfReport'),
      free: false,
      plus: true,
      pro: true,
    },
    {
      name: t('pricing.comparisonTable.rows.comparisonHistory'),
      free: false,
      plus: false,
      pro: true,
    },
  ];

  return (
    <section id="pricing" className="landing-section" style={{ position: 'relative' }}>
      {/* 3D Opening Header */}
      <Scroll3DBox direction="header">
        <div className="landing-section-header">
          <span className="landing-pill">
            {t('pricing.tag')}
          </span>
          <h2 className="landing-section-title">
            {t('pricing.title')}
          </h2>
          <p className="landing-section-subtitle">
            {t('pricing.subtitle')}
          </p>
        </div>
      </Scroll3DBox>

      {/* 3 Tier Cards Grid with 3D Slide Entrance */}
      <div className="pricing-grid">
        {/* FREE TIER */}
        <LiquidCard3D tiltFactor={7} slideDirection="up" delay={0} glare={true} style={{ height: '100%' }}>
          <div className="pricing-card" style={{ height: '100%' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="landing-pill landing-pill-soon" style={{ color: '#94a3b8' }}>
                  {t('pricing.tiers.free.badge')}
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1.65rem', fontWeight: 800, color: '#091224' }}>
                {t('pricing.tiers.free.name')}
              </h3>

              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.86rem', color: '#64748b', minHeight: '40px' }}>
                {t('pricing.tiers.free.tagline')}
              </p>

              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(0, 0, 0, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontSize: '2.6rem', fontWeight: 900, color: '#091224' }}>$0</span>
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}>/ {t('pricing.tiers.free.period')}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.25rem' }}>
                  {t('pricing.tiers.free.subPrice')}
                </div>
              </div>

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {PLANS.free.features.slice(0, 6).map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84rem', color: '#334155' }}>
                    <Check size={16} style={{ color: '#0284c7', marginTop: '0.15rem', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handlePlanAction('free')}
              className="landing-btn landing-btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{t('pricing.tiers.free.cta')}</span>
            </button>
          </div>
        </LiquidCard3D>

        {/* PLUS TIER (Featured with Liquid Gradient Glow) */}
        <LiquidCard3D tiltFactor={8} slideDirection="up" delay={120} glare={true} style={{ height: '100%' }}>
          <div className="pricing-card is-featured" style={{ height: '100%' }}>
            {/* Top highlight ribbon */}
            <div
              style={{
                position: 'absolute',
                top: '-13px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 60%, #818cf8 100%)',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                padding: '0.3rem 1.05rem',
                borderRadius: '999px',
                boxShadow: '0 6px 20px rgba(14, 165, 233, 0.45), inset 0 1.5px 1px #ffffff, 0 0 14px rgba(56, 189, 248, 0.35)',
                whiteSpace: 'nowrap',
                border: '1px solid rgba(255, 255, 255, 0.8)',
              }}
            >
              {t('pricing.tiers.plus.badge')}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', marginTop: '0.25rem' }}>
                <span className="landing-pill" style={{ background: 'rgba(2, 132, 199, 0.12)', borderColor: 'rgba(2, 132, 199, 0.35)', color: '#0284c7' }}>
                  Cishya Plus
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1.65rem', fontWeight: 800, color: '#091224' }}>
                {t('pricing.tiers.plus.name')}
              </h3>

              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.86rem', color: '#64748b', minHeight: '40px' }}>
                {t('pricing.tiers.plus.tagline')}
              </p>

              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(0, 0, 0, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontSize: '2.6rem', fontWeight: 900, color: '#091224' }}>$4.99</span>
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}>/ {t('pricing.tiers.plus.period')}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 600, marginTop: '0.25rem' }}>
                  60 answers + 2 full mock exams monthly
                </div>
              </div>

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {PLANS.plus.features.slice(0, 7).map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84rem', color: '#0f172a' }}>
                    <Check size={16} style={{ color: '#0284c7', marginTop: '0.15rem', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handlePlanAction('plus')}
              className="landing-btn landing-btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{t('pricing.tiers.plus.cta')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </LiquidCard3D>

        {/* PRO TIER */}
        <LiquidCard3D tiltFactor={7} slideDirection="up" delay={240} glare={true} style={{ height: '100%' }}>
          <div className="pricing-card" style={{ height: '100%' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="landing-pill" style={{ background: 'rgba(124, 58, 237, 0.12)', borderColor: 'rgba(124, 58, 237, 0.35)', color: '#7c3aed' }}>
                  {t('pricing.tiers.pro.badge')}
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1.65rem', fontWeight: 800, color: '#091224' }}>
                {t('pricing.tiers.pro.name')}
              </h3>

              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.86rem', color: '#64748b', minHeight: '40px' }}>
                {t('pricing.tiers.pro.tagline')}
              </p>

              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(0, 0, 0, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontSize: '2.6rem', fontWeight: 900, color: '#091224' }}>$9.99</span>
                  <span style={{ fontSize: '0.9rem', color: '#64748b' }}>/ {t('pricing.tiers.pro.period')}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#7c3aed', fontWeight: 600, marginTop: '0.25rem' }}>
                  150 answers + 6 full mock exams monthly
                </div>
              </div>

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {PLANS.pro.features.map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84rem', color: '#334155' }}>
                    <Check size={16} style={{ color: '#7c3aed', marginTop: '0.15rem', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handlePlanAction('pro')}
              className="landing-btn landing-btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{t('pricing.tiers.pro.cta')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </LiquidCard3D>
      </div>

      {/* Comparison Toggle Button */}
      <div style={{ textAlign: 'center', marginTop: '2.8rem' }}>
        <button
          type="button"
          onClick={() => setShowComparison(!showComparison)}
          style={{
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid rgba(2, 132, 199, 0.25)',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
            borderRadius: '999px',
            color: '#0284c7',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.65rem 1.45rem',
            transition: 'all 0.25s ease',
          }}
        >
          <span>{showComparison ? t('pricing.hideComparison') : t('pricing.toggleComparison')}</span>
          {showComparison ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Detailed Comparison Table (collapsible) with 3D Slide */}
      {showComparison && (
        <LiquidCard3D tiltFactor={3} slideDirection="up" glare={false}>
          <div className="comparison-table-wrapper" style={{ animation: 'fadeIn 0.25s ease-out' }}>
            <table className="comparison-table">
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>Feature / Allowance</th>
                  <th style={{ width: '20%' }}>Free</th>
                  <th style={{ width: '20%', color: '#0284c7' }}>Plus ($4.99/mo)</th>
                  <th style={{ width: '20%', color: '#7c3aed' }}>Pro ($9.99/mo)</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, idx) => {
                  if (row.category) {
                    return (
                      <tr key={`cat-${idx}`} style={{ background: 'rgba(2, 132, 199, 0.06)' }}>
                        <td colSpan={4} style={{ fontWeight: 800, color: '#0284c7', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {row.category}
                        </td>
                      </tr>
                    );
                  }

                  const renderCell = (val) => {
                    if (val === true) return <Check size={16} style={{ color: '#059669' }} />;
                    if (val === false) return <X size={16} style={{ color: '#94a3b8' }} />;
                    return <span>{val}</span>;
                  };

                  return (
                    <tr key={idx}>
                      <td style={{ color: '#0f172a', fontWeight: 500 }}>{row.name}</td>
                      <td style={{ color: '#475569' }}>{renderCell(row.free)}</td>
                      <td style={{ color: '#0f172a', fontWeight: 600 }}>{renderCell(row.plus)}</td>
                      <td style={{ color: '#0f172a', fontWeight: 600 }}>{renderCell(row.pro)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </LiquidCard3D>
      )}

      {/* Roadmap disclaimer */}
      <div style={{ textAlign: 'center', marginTop: '2.5rem', color: '#64748b', fontSize: '0.8rem', maxWidth: '680px', margin: '2.5rem auto 0 auto' }}>
        {t('pricing.roadmapDisclaimer')}
      </div>
    </section>
  );
}
