import React, { useState } from 'react';
import { 
  Check, 
  X, 
  Sparkles, 
  Zap, 
  Crown, 
  ShieldCheck, 
  ArrowRight, 
  Flame, 
  Award,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const PLANS = [
  {
    id: 'free',
    name: 'Free Starter',
    badge: 'Beginner Access',
    badgeColor: 'var(--text-muted)',
    price: '$0',
    period: 'forever',
    description: 'Essential daily drills to build initial speaking confidence.',
    features: [
      '3 Speaking Studio drills / day',
      'Part 1 Forecast topic bank (25 topics)',
      '1-Minute Part 2 Yellow Scratchpad',
      'Basic Vocab Transformer (3 upgrades/day)',
      'Standard Cambridge assessment scores',
      'Personal Golden Notes notebook'
    ],
    limitations: [
      'No Examiner Persona switcher',
      'No Sudden Death Survival arcade',
      'No Downloadable Diagnostic PDF Report',
      'No Live 30-min AI dialogue partner'
    ],
    buttonText: 'Continue with Free',
    isPopular: false
  },
  {
    id: 'plus',
    name: 'Plus Accelerator',
    badge: 'Most Popular · Band 7.5+',
    badgeColor: 'var(--accent-cyan)',
    price: '$4.99',
    period: 'per month',
    subPrice: 'Just $1.25 / week',
    description: 'Everything you need to master native fluency and Part 2 story flexibility.',
    features: [
      'Unlimited Speaking Studio drills',
      'Real-Time Fluency & Filler Velocity Meter (live WPM + crutch alerts)',
      'Examiner Persona Gauntlet (All 4 Examiners)',
      '1-Minute Part 2 Spidergram & Universal Master Stories (35+ cue cards)',
      'Unlimited Band 6.5 ➔ 8.5 Vocab Transformer',
      'Connected Speech & British Linking Gym',
      '2 Full Mock Exams with Dr. Evelyn Reed / month',
      'Cloud notebook synchronization across devices'
    ],
    limitations: [
      'Limited Diagnostic PDF exports',
      'No 30-minute open AI dialogue'
    ],
    buttonText: 'Choose Plus ($4.99/mo)',
    isPopular: true
  },
  {
    id: 'pro',
    name: 'Pro Mastery',
    badge: 'Complete Operating System',
    badgeColor: 'var(--accent-purple)',
    price: '$9.99',
    period: 'per month',
    subPrice: 'Best for urgent exam dates',
    description: 'The complete psychological, diagnostic, and vocal stamina powerhouse.',
    features: [
      'Everything in Plus Tier',
      'Unlimited Full 14-Minute Mock Exams',
      'Downloadable Diagnostic Score Report & Progress PDF File',
      'Sudden Death: 60-Second Fluency Survival Arcade (Unlimited HP games)',
      '🔥 Gordon Ramsay AI Roast Mode (Brutal examiner honesty)',
      '30-Minute Live Continuous AI Dialogue Practice Partner',
      'Priority early access to Global Test Leak Radar & Peer Matching',
      'VIP Band 8.5+ Lexical Resource vault'
    ],
    limitations: [],
    buttonText: 'Unlock Pro Mastery ($9.99/mo)',
    isPopular: false
  }
];

export default function PlanSelectionModal({
  isOpen,
  onClose,
  currentPlan = 'free',
  onSelectPlan,
  onShowToast,
  featureGateTrigger = null // e.g. "Full Mock Exam" or "AI Roast Mode"
}) {
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'quarterly'
  const [selectedPlanId, setSelectedPlanId] = useState(currentPlan || 'plus');

  if (!isOpen) return null;

  const handleChoosePlan = (plan) => {
    setSelectedPlanId(plan.id);
    if (onSelectPlan) {
      onSelectPlan(plan.id);
    }

    if (plan.id !== 'free') {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    if (onShowToast) {
      onShowToast(`🎉 Activated ${plan.name} plan! Welcome to the platform.`);
    }

    onClose();
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 1200 }}>
      <div 
        className="glass-panel plan-modal-panel animate-scale-up"
        style={{
          width: '100%',
          maxWidth: '1060px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.75rem',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Header */}
        <div 
          className="plan-modal-header"
          style={{
            padding: '1.5rem 2rem',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                <Sparkles size={13} /> Transparent & Ultra-Affordable Pricing
              </span>
              {featureGateTrigger && (
                <span className="glass-badge" style={{ color: 'var(--accent-amber)' }}>
                  Unlock: {featureGateTrigger}
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Choose Your IELTS Speaking Accelerator Plan
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Maintain balanced access to AI examiners, real-time fluency meters, and high-scoring vocab tools at a fraction of private coaching costs.
            </p>
          </div>

          <button
            onClick={onClose}
            className="plan-modal-close-btn"
            style={{
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0
            }}
            title="Close plan selection"
          >
            <X size={18} />
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div style={{ padding: '1.75rem 2rem', overflowY: 'auto', flex: 1 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.25rem',
            alignItems: 'stretch'
          }}>
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id;
              const isPopular = plan.isPopular;

              return (
                <div
                  key={plan.id}
                  className={`plan-card-item ${isPopular ? 'is-popular' : ''} ${plan.id === 'pro' ? 'is-pro' : ''}`}
                  style={{
                    borderRadius: '1.25rem',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}
                >
                  {isPopular && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'linear-gradient(135deg, var(--accent-cyan), #38bdf8)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.68rem',
                      padding: '0.22rem 0.85rem',
                      borderRadius: '99px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      boxShadow: '0 4px 15px rgba(2, 132, 199, 0.4)'
                    }}>
                      Most Popular
                    </div>
                  )}

                  <div>
                    {/* Plan Top Identity */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-main)' }}>{plan.name}</h3>
                      {plan.id === 'pro' && <Crown size={18} color="var(--accent-purple)" />}
                      {plan.id === 'plus' && <Zap size={18} color="var(--accent-cyan)" />}
                    </div>

                    <p style={{ fontSize: '0.78rem', color: 'var(--text-sub)', minHeight: '36px', marginBottom: '1rem', lineHeight: 1.4 }}>
                      {plan.description}
                    </p>

                    {/* Price Tag */}
                    <div style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.3rem' }}>
                        <span style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--text-main)', fontFamily: "'Outfit', sans-serif" }}>
                          {plan.price}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          / {plan.period}
                        </span>
                      </div>
                      {plan.subPrice && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                          {plan.subPrice}
                        </span>
                      )}
                    </div>

                    {/* Features List */}
                    <div style={{ marginBottom: '1.5rem' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '0.6rem' }}>
                        What's Included:
                      </span>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {plan.features.map((feat, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.4 }}>
                            <Check size={14} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      {plan.limitations.length > 0 && (
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.6rem', borderTop: '1px dashed var(--glass-border)' }}>
                          {plan.limitations.map((lim, j) => (
                            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                              <span style={{ color: 'var(--text-muted)' }}>•</span>
                              <span>{lim}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Plan CTA Button */}
                  <button
                    onClick={() => handleChoosePlan(plan)}
                    className={`glass-button ${isPopular ? 'glass-button-primary' : ''}`}
                    style={{
                      width: '100%',
                      padding: '0.85rem',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      borderRadius: '0.85rem',
                      background: isPopular 
                        ? 'linear-gradient(135deg, #0284c7, #38bdf8)' 
                        : plan.id === 'pro' 
                          ? 'linear-gradient(135deg, #9333ea, #c084fc)' 
                          : undefined,
                      color: (isPopular || plan.id === 'pro') ? '#fff' : undefined,
                      boxShadow: isPopular 
                        ? '0 4px 16px rgba(2, 132, 199, 0.35)' 
                        : plan.id === 'pro' 
                          ? '0 4px 16px rgba(147, 51, 234, 0.35)' 
                          : undefined,
                    }}
                  >
                    {isCurrent ? '✓ Current Active Plan' : plan.buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Guarantee */}
        <div 
          className="plan-modal-footer"
          style={{
            padding: '1rem 2rem',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={16} color="var(--accent-emerald)" />
            <span>Instant Access · Cancel anytime with 1 click · No hidden examination fees</span>
          </div>
          <button
            onClick={onClose}
            className="glass-button"
            style={{ padding: '0.45rem 1.15rem', fontSize: '0.75rem' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
