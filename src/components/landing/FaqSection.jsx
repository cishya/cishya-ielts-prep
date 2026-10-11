/**
 * components/landing/FaqSection.jsx
 * Accessible FAQ accordion with liquid glass styling and 3D slide-in entrance.
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import LiquidCard3D from './LiquidCard3D';
import Scroll3DBox from './Scroll3DBox';

export default function FaqSection({ t }) {
  const [openIndices, setOpenIndices] = useState([0]); // First item open by default

  const toggleIndex = (index) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const faqItems = [
    { q: t('faq.items.0.q'), a: t('faq.items.0.a') },
    { q: t('faq.items.1.q'), a: t('faq.items.1.a') },
    { q: t('faq.items.2.q'), a: t('faq.items.2.a') },
    { q: t('faq.items.3.q'), a: t('faq.items.3.a') },
    { q: t('faq.items.4.q'), a: t('faq.items.4.a') },
    { q: t('faq.items.5.q'), a: t('faq.items.5.a') },
    { q: t('faq.items.6.q'), a: t('faq.items.6.a') },
    { q: t('faq.items.7.q'), a: t('faq.items.7.a') },
  ];

  return (
    <section id="faq" className="landing-section" style={{ position: 'relative' }}>
      {/* 3D Opening Header */}
      <Scroll3DBox direction="header">
        <div className="landing-section-header">
          <span className="landing-pill">
            {t('faq.tag')}
          </span>
          <h2 className="landing-section-title">
            {t('faq.title')}
          </h2>
          <p className="landing-section-subtitle">
            {t('faq.subtitle')}
          </p>
        </div>
      </Scroll3DBox>

      {/* Accordion List with 3D Slide Entrance */}
      <LiquidCard3D tiltFactor={4} slideDirection="up" glare={true} style={{ maxWidth: '860px', margin: '0 auto' }}>
        <div className="landing-panel" style={{ padding: '1.25rem 1.85rem' }}>
          {faqItems.map((item, idx) => {
            const isOpen = openIndices.includes(idx);
            return (
              <div key={idx} className="faq-item">
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  className="faq-question-btn"
                  aria-expanded={isOpen}
                >
                  <span style={{ paddingRight: '1rem' }}>{item.q}</span>
                  <span
                    style={{
                      color: isOpen ? '#38bdf8' : '#64748b',
                      transition: 'transform 0.25s ease',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      flexShrink: 0,
                    }}
                  >
                    <ChevronDown size={20} />
                  </span>
                </button>

                {isOpen && (
                  <div className="faq-answer-panel" style={{ animation: 'fadeIn 0.2s ease-out' }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </LiquidCard3D>
    </section>
  );
}
