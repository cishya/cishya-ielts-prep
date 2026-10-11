import React, { useEffect, useRef } from 'react';
import { 
  Lock, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  HelpCircle,
  Zap,
  RefreshCw
} from 'lucide-react';
import { PLANS, calculateNextResetDate } from '../utils/planConfig';
import { useTranslation } from '../context/LanguageContext';

/**
 * FeatureLockModal.jsx
 * Accessible explanation modal for locked features and exhausted allowances.
 * Preserves the application's glass-panel dark aesthetics without redesigning layouts.
 */
export default function FeatureLockModal({
  isOpen,
  onClose,
  feature = null,
  userPlan = 'free',
  entitlements = null,
  onOpenPlans = null,
}) {
  const modalRef = useRef(null);
  const primaryButtonRef = useRef(null);
  const { t, formatDate, isUzbek } = useTranslation();

  // Keyboard accessibility: Escape to close, focus trapping
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Autofocus primary action
    setTimeout(() => {
      primaryButtonRef.current?.focus();
    }, 50);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !feature) return null;

  const isComingSoon = feature.comingSoon === true;
  const isExhausted = feature.isExhausted === true;
  const plan = userPlan || 'free';
  const isPro = plan === 'pro';

  // Format the actual reset date
  const resetDateIso = feature.resetDate || entitlements?.resetDate || calculateNextResetDate(plan);
  const resetDateFormatted = resetDateIso
    ? formatDate(resetDateIso, { month: 'short', day: 'numeric' })
    : (isUzbek ? 'kelgusi oyning 1-kunida' : 'the 1st of next month');

  // Determine minimum required plan for upgrades
  const targetPlanId = feature.minPlan || (plan === 'free' ? 'plus' : 'pro');
  const targetPlanConfig = PLANS[targetPlanId] || PLANS.plus;

  const handleViewPlans = () => {
    onClose();
    if (onOpenPlans) {
      onOpenPlans(targetPlanId);
    }
  };

  return (
    <div 
      className="modal-backdrop" 
      style={{ zIndex: 1250 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feature-lock-title"
        aria-describedby="feature-lock-desc"
        className="glass-panel animate-scale-up"
        style={{
          width: '100%',
          maxWidth: '480px',
          borderRadius: '1.5rem',
          padding: '1.75rem',
          border: isComingSoon 
            ? '1.5px solid rgba(251, 191, 36, 0.45)' 
            : isExhausted 
            ? '1.5px solid rgba(245, 158, 11, 0.45)'
            : '1.5px solid rgba(56, 189, 248, 0.35)',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(20, 24, 45, 0.98))',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 30px rgba(56, 189, 248, 0.15)',
          position: 'relative',
        }}
      >
        {/* Close icon button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="plan-modal-close-btn"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.05)',
            color: 'var(--text-sub)'
          }}
        >
          <X size={16} />
        </button>

        {/* State Icon & Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isComingSoon
              ? 'rgba(251, 191, 36, 0.15)'
              : isExhausted
              ? 'rgba(245, 158, 11, 0.15)'
              : 'rgba(56, 189, 248, 0.15)',
            border: isComingSoon
              ? '1px solid rgba(251, 191, 36, 0.4)'
              : isExhausted
              ? '1px solid rgba(245, 158, 11, 0.4)'
              : '1px solid rgba(56, 189, 248, 0.4)',
          }}>
            {isComingSoon ? (
              <Clock size={20} color="var(--accent-amber)" />
            ) : isExhausted ? (
              <AlertCircle size={20} color="var(--accent-amber)" />
            ) : (
              <Lock size={20} color="var(--accent-cyan)" />
            )}
          </div>

          <div>
            <span
              className="glass-badge"
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                color: isComingSoon
                  ? 'var(--accent-amber)'
                  : isExhausted
                  ? 'var(--accent-amber)'
                  : targetPlanId === 'pro'
                  ? 'var(--accent-purple)'
                  : 'var(--accent-cyan)',
                borderColor: 'currentColor',
              }}
            >
              {isComingSoon
                ? ('⚡ ' + (isUzbek ? 'Tez kunda' : 'Coming Soon'))
                : isExhausted
                ? `0 ${feature.allowanceUnit || 'credits'} left · ${t('lockModal.resetsOn', { date: resetDateFormatted })}`
                : (isUzbek ? (targetPlanId === 'pro' ? 'Pro tarifiga kiritilgan' : 'Plus va Pro tariflariga kiritilgan') : (feature.minPlanLabel || (targetPlanId === 'pro' ? 'Included in Pro' : 'Included in Plus and Pro')))}
            </span>
          </div>
        </div>

        {/* Feature Title */}
        <h3
          id="feature-lock-title"
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: '#ffffff',
            marginBottom: '0.45rem',
            letterSpacing: '-0.01em',
            lineHeight: 1.3,
          }}
        >
          {feature.name}
        </h3>

        {/* Feature Benefit & Explanation */}
        <p
          id="feature-lock-desc"
          style={{
            fontSize: '0.875rem',
            color: 'var(--text-sub)',
            lineHeight: 1.55,
            marginBottom: '1.25rem',
          }}
        >
          {isComingSoon
            ? (feature.comingSoonNote || 'This feature is currently in active engineering development. It will be released to all tiers once fully verified. Upgrading will not unlock it.')
            : isExhausted
            ? (isPro
              ? `You've used all included ${feature.allowanceUnit || 'assessments'} for this billing period. Pro includes the highest available allocation. Your full allowance resets on ${resetDateFormatted}.`
              : `You've used all ${feature.allowanceUnit || 'assessments'} included in your current ${plan.toUpperCase()} plan. Your allowance resets on ${resetDateFormatted}. Upgrade to a higher tier to practice more often.`)
            : feature.benefit}
        </p>

        {/* Feature Details Card (if applicable) */}
        {!isComingSoon && !isExhausted && (
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '0.85rem',
              padding: '0.85rem 1rem',
              marginBottom: '1.35rem',
              fontSize: '0.8rem',
              color: 'var(--text-main)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
              <CheckCircle2 size={14} color="var(--accent-emerald)" />
              <strong style={{ color: '#fff' }}>Access Requirement:</strong>
            </div>
            <span style={{ color: 'var(--text-sub)', lineHeight: 1.45, display: 'block' }}>
              {targetPlanId === 'pro'
                ? 'Included in Pro ($9.99/mo) for intensive test-day prep.'
                : 'Included in Plus ($4.99/mo) and Pro ($9.99/mo).'}
            </span>
          </div>
        )}

        {/* Exhaustion Reset Details Card */}
        {isExhausted && (
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: '0.85rem',
              padding: '0.85rem 1rem',
              marginBottom: '1.35rem',
              fontSize: '0.8rem',
              color: 'var(--text-main)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
              <Clock size={14} color="var(--accent-amber)" />
              <strong style={{ color: 'var(--accent-amber)' }}>Next Allowance Reset:</strong>
            </div>
            <span style={{ color: 'var(--text-sub)', lineHeight: 1.45, display: 'block' }}>
              Your {feature.allowanceUnit || 'assessments'} allowance resets on <strong>{resetDateFormatted}</strong>. Local recording, playback, notes, and previous results remain 100% accessible.
            </span>
          </div>
        )}

        {/* Modal Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onClose}
            className="glass-button"
            style={{
              padding: '0.65rem 1.15rem',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            {isComingSoon || (isExhausted && isPro) ? t('common.close') : t('lockModal.notNow')}
          </button>

          {!isComingSoon && !(isExhausted && isPro) && (
            <button
              ref={primaryButtonRef}
              type="button"
              onClick={handleViewPlans}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.65rem 1.35rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <Sparkles size={14} />
              <span>{t('lockModal.viewPlans')}</span>
            </button>
          )}

          {(isComingSoon || (isExhausted && isPro)) && (
            <button
              ref={primaryButtonRef}
              type="button"
              onClick={onClose}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.65rem 1.35rem',
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              {t('common.done')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
