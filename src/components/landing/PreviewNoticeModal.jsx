/**
 * components/landing/PreviewNoticeModal.jsx
 * Safe launch preview modal explaining that public subscriptions open at launch,
 * without creating charges or granting unverified entitlements.
 */

import React, { useEffect } from 'react';
import { Sparkles, X, Shield, ArrowRight } from 'lucide-react';

export default function PreviewNoticeModal({
  isOpen,
  onClose,
  targetPlanId,
  t,
  onExploreFree,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.38)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        padding: '1.25rem',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        className="landing-panel"
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '2.2rem',
          position: 'relative',
          background: 'rgba(255, 255, 255, 0.95)',
          border: '1px solid rgba(2, 132, 199, 0.25)',
          boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.18), 0 0 40px rgba(56, 189, 248, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-modal-title"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '0.5rem',
            color: '#64748b',
            padding: '0.4rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
          aria-label="Close Preview Notice"
        >
          <X size={18} />
        </button>

        {/* Header Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <span className="landing-pill landing-pill-preview">
            <Sparkles size={12} />
            {t('previewModal.badge')}
          </span>
          {targetPlanId && (
            <span className="landing-pill" style={{ textTransform: 'capitalize' }}>
              Target: {targetPlanId}
            </span>
          )}
        </div>

        {/* Modal Title */}
        <h3
          id="preview-modal-title"
          style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: '1.6rem',
            fontWeight: 800,
            color: '#091224',
            margin: '0 0 1rem 0',
            lineHeight: 1.25,
          }}
        >
          {t('previewModal.title')}
        </h3>

        {/* Informative Explanation */}
        <p
          style={{
            color: '#334155',
            fontSize: '0.96rem',
            lineHeight: 1.6,
            marginBottom: '1.75rem',
          }}
        >
          {t('previewModal.message')}
        </p>

        {/* Safe notice callout */}
        <div
          style={{
            background: 'rgba(2, 132, 199, 0.06)',
            border: '1px solid rgba(2, 132, 199, 0.18)',
            borderRadius: '0.75rem',
            padding: '0.85rem 1rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            color: '#334155',
            fontSize: '0.82rem',
          }}
        >
          <Shield size={16} style={{ color: '#0284c7', flexShrink: 0 }} />
          <span>No payment has been charged. Full practice and diagnostic feedback remain available on the Free Starter tier.</span>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            className="landing-btn landing-btn-secondary"
            style={{ padding: '0.7rem 1.25rem', fontSize: '0.9rem' }}
          >
            {t('previewModal.closeButton')}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreFree();
            }}
            className="landing-btn landing-btn-primary"
            style={{ padding: '0.7rem 1.45rem', fontSize: '0.9rem' }}
          >
            <span>{t('previewModal.freeButton')}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
