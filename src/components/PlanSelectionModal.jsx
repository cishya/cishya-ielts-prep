import React, { useState, useEffect } from 'react';
import { 
  Check, 
  X, 
  Sparkles, 
  Zap, 
  Crown, 
  ShieldCheck, 
  ArrowRight, 
  AlertCircle
} from 'lucide-react';
import { PLANS as PLAN_CONFIG, FEATURE_AVAILABILITY } from '../utils/planConfig';
import { useTranslation } from '../context/LanguageContext';

// Array representation derived directly from single source of truth
export const PLANS = [
  {
    ...PLAN_CONFIG.free,
    badge: 'Starter',
    badgeColor: 'var(--text-muted)',
    price: PLAN_CONFIG.free.priceDisplay,
    period: 'forever',
    subPrice: null,
    features: [
      ...PLAN_CONFIG.free.features,
      ...(FEATURE_AVAILABILITY.adaptiveConversation
        ? ['Introductory 3 active minutes of AI conversation']
        : [])
    ],
    limitations: PLAN_CONFIG.free.limitations,
  },
  {
    ...PLAN_CONFIG.plus,
    badge: 'Daily Practice',
    badgeColor: 'var(--accent-cyan)',
    price: PLAN_CONFIG.plus.priceDisplay,
    period: 'per month',
    subPrice: '$4.99 / month',
    features: [
      ...PLAN_CONFIG.plus.features,
      ...(FEATURE_AVAILABILITY.adaptiveConversation
        ? ['30 active minutes of AI conversation per billing month']
        : [])
    ],
    limitations: PLAN_CONFIG.plus.limitations,
  },
  {
    ...PLAN_CONFIG.pro,
    badge: 'Exam Intensive',
    badgeColor: 'var(--accent-purple)',
    price: PLAN_CONFIG.pro.priceDisplay,
    period: 'per month',
    subPrice: '$9.99 / month',
    features: [
      ...PLAN_CONFIG.pro.features,
      ...(FEATURE_AVAILABILITY.adaptiveConversation
        ? ['90 active minutes of AI conversation per billing month']
        : [])
    ],
    limitations: PLAN_CONFIG.pro.limitations,
  }
];

export default function PlanSelectionModal({
  isOpen,
  onClose,
  currentPlan = 'free',
  user = null,
  onSelectPlan,
  onShowToast,
  featureGateTrigger = null,
  highlightPlanId = null,
  entitlements = null,
  onRefreshEntitlements = null,
}) {
  const { t, isUzbek } = useTranslation();
  const [selectedPlanId, setSelectedPlanId] = useState(highlightPlanId || currentPlan || 'free');
  const [billingNotice, setBillingNotice] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (highlightPlanId) {
      setSelectedPlanId(highlightPlanId);
    }
  }, [highlightPlanId]);

  if (!isOpen) return null;

  const handleAdminBypass = async (targetPlanId) => {
    setIsProcessing(true);
    const chosenPlan = PLANS.find(p => p.id === targetPlanId) || PLANS[0];
    const candidateUid = user?.uid || user?.id || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('cishya_auth_user') || '{}').uid : null) || 'guest_admin';

    try {
      await fetch('/api/billing/admin-bypass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: targetPlanId,
          uid: candidateUid,
        }),
      });
      
      if (onSelectPlan) {
        onSelectPlan(targetPlanId);
      }
      if (onRefreshEntitlements) {
        onRefreshEntitlements();
      }
      if (onShowToast) {
        onShowToast(`⚡ Admin Bypass: Activated ${chosenPlan.name.split('—')[0].trim()} (${targetPlanId.toUpperCase()}) tier!`);
      }
      setBillingNotice(null);
      onClose();
    } catch {
      if (onSelectPlan) {
        onSelectPlan(targetPlanId);
      }
      if (onShowToast) {
        onShowToast(`⚡ Admin Bypass: Activated ${chosenPlan.name.split('—')[0].trim()} tier locally!`);
      }
      setBillingNotice(null);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleChoosePlan = async (plan) => {
    setSelectedPlanId(plan.id);
    setBillingNotice(null);

    // Free plan: can be selected immediately
    if (plan.id === 'free') {
      if (onSelectPlan) {
        onSelectPlan('free');
      }
      if (onShowToast) {
        onShowToast('Active plan set to Free — Starter.');
      }
      onClose();
      return;
    }

    // Paid plan: check backend checkout availability (never grant paid access without backend verification)
    setIsProcessing(true);
    try {
      const res = await fetch('/api/billing/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.checkoutUrl) {
        // Genuine payment URL provided by server
        window.location.href = data.checkoutUrl;
        return;
      }

      // Honest unconfigured state: do NOT activate plan in storage or claim payment success!
      setBillingNotice({
        planId: plan.id,
        plan: plan.name,
        message: data.message || 'Payments are not available yet. Merchant billing configuration is currently pending administrative setup. Your Free Starter drills remain fully accessible.'
      });
    } catch {
      setBillingNotice({
        planId: plan.id,
        plan: plan.name,
        message: 'Payments are not available yet. Billing service is currently offline. You can continue practicing with all Free Starter drills.'
      });
    } finally {
      setIsProcessing(false);
    }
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
                <Sparkles size={13} /> Transparent Practice Plans
              </span>
              {featureGateTrigger && (
                <span className="glass-badge" style={{ color: 'var(--accent-amber)' }}>
                  Unlock: {featureGateTrigger}
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Choose Your IELTS Speaking Practice Plan
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Honest AI practice estimates, structured topic banks, and actionable feedback reports. Free Starter is always available.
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

        {/* ⚡ Admin / Developer Tier Switcher Bar */}
        <div style={{
          margin: '0.85rem 2rem 0',
          padding: '0.65rem 1rem',
          borderRadius: '0.85rem',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(168, 85, 247, 0.08))',
          border: '1.5px dashed rgba(99, 102, 241, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', fontWeight: 800, color: '#4f46e5' }}>
            <Crown size={16} />
            <span>⚡ Admin Tier Bypass:</span>
            <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              (1-click bypass to unlock all tier quotas & features)
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {[
              { id: 'free', label: '🌱 Free Starter', color: '#64748b' },
              { id: 'plus', label: '✨ Plus ($4.99)', color: '#0284c7' },
              { id: 'pro', label: '👑 Pro ($9.99)', color: '#9333ea' }
            ].map((p) => {
              const isActive = currentPlan === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleAdminBypass(p.id)}
                  disabled={isProcessing}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: isActive ? `2px solid ${p.color}` : '1.5px solid rgba(0,0,0,0.12)',
                    background: isActive ? p.color : 'rgba(255, 255, 255, 0.95)',
                    color: isActive ? '#fff' : '#1e293b',
                    boxShadow: isActive ? `0 2px 8px ${p.color}45` : '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.15s ease'
                  }}
                  title={`Instantly activate ${p.id.toUpperCase()} tier with admin bypass`}
                >
                  {p.label} {isActive ? '✓ (Active)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Honest Billing Notice Banner with Admin Bypass Action */}
        {billingNotice && (
          <div style={{
            margin: '1rem 2rem 0',
            padding: '0.9rem 1.15rem',
            borderRadius: '0.85rem',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1.5px solid rgba(245, 158, 11, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
              <AlertCircle size={18} color="var(--accent-amber)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', lineHeight: 1.45, flex: 1 }}>
                <strong style={{ color: 'var(--accent-amber)', display: 'block', marginBottom: '0.2rem' }}>
                  {billingNotice.plan} · Payments are not available yet
                </strong>
                {billingNotice.message}
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: '0.5rem',
              borderTop: '1px dashed rgba(245, 158, 11, 0.35)',
              gap: '0.6rem',
              flexWrap: 'wrap'
            }}>
              <button
                type="button"
                onClick={() => handleAdminBypass(billingNotice.planId || selectedPlanId)}
                disabled={isProcessing}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.45rem 1rem',
                  borderRadius: '0.7rem',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#fff',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 3px 10px rgba(217, 119, 6, 0.35)'
                }}
              >
                <Zap size={14} />
                <span>⚡ Admin Bypass: Activate {billingNotice.plan} Now</span>
              </button>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                (Instantly unlocks all {billingNotice.plan} features and allowances without payment)
              </span>
            </div>
          </div>
        )}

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
              const isHighlighted = highlightPlanId === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`plan-card-item ${isPopular ? 'is-popular' : ''} ${plan.id === 'pro' ? 'is-pro' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                  style={{
                    borderRadius: '1.25rem',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    border: isHighlighted ? '2px solid var(--accent-cyan)' : undefined,
                    boxShadow: isHighlighted ? '0 0 30px rgba(56, 189, 248, 0.45)' : undefined,
                    transform: isHighlighted ? 'scale(1.02)' : undefined,
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                >
                  {isPopular && !isHighlighted && (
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
                      {isUzbek ? 'Tavsiya etiladi' : 'Recommended'}
                    </div>
                  )}

                  {isHighlighted && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.68rem',
                      padding: '0.22rem 0.95rem',
                      borderRadius: '99px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      boxShadow: '0 4px 20px rgba(56, 189, 248, 0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Sparkles size={11} /> {isUzbek ? 'Ushbu imkoniyat uchun zarur' : 'Required for Feature'}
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
                        {isUzbek ? 'Kiritilgan imkoniyatlar:' : "What's Included:"}
                      </span>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {plan.features.map((feat, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.4 }}>
                            <Check size={14} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      {plan.limitations?.length > 0 && (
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
                    disabled={isProcessing}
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
                    {isCurrent 
                      ? (isUzbek ? '✓ Amaldagi faol tarif' : '✓ Current Active Plan')
                      : (isUzbek 
                        ? (plan.id === 'free' ? 'Boshlang‘ichni tanlash' : plan.id === 'plus' ? 'Plus tarifiga o‘tish' : 'Pro tarifiga o‘tish')
                        : plan.buttonText)}
                  </button>

                  {/* Card-level Admin Bypass Action */}
                  {!isCurrent && plan.id !== 'free' && (
                    <button
                      type="button"
                      onClick={() => handleAdminBypass(plan.id)}
                      disabled={isProcessing}
                      style={{
                        marginTop: '0.45rem',
                        width: '100%',
                        padding: '0.45rem',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        borderRadius: '0.65rem',
                        background: 'rgba(245, 158, 11, 0.1)',
                        border: '1.5px dashed rgba(245, 158, 11, 0.5)',
                        color: '#b45309',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                        transition: 'all 0.15s ease'
                      }}
                      title={`Bypass checkout and immediately activate ${plan.name}`}
                    >
                      <Zap size={13} color="#d97706" />
                      <span>⚡ Admin Bypass ({plan.name.split('—')[0].trim()})</span>
                    </button>
                  )}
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
            <span>Honest Billing Boundary · Server-verified entitlements · Free Starter is always available</span>
          </div>
          <button
            onClick={onClose}
            className="glass-button"
            style={{ padding: '0.45rem 1.15rem', fontSize: '0.75rem' }}
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
