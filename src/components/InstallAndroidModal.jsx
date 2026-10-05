import React from 'react';
import { Smartphone, Download, Check, X, ArrowRight, ShieldCheck, ExternalLink } from 'lucide-react';
import Logo from './Logo';

export default function InstallAndroidModal({ isOpen, onClose, installPromptEvent }) {
  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    if (installPromptEvent) {
      installPromptEvent.prompt();
      const choiceResult = await installPromptEvent.userChoice;
      if (choiceResult.outcome === 'accepted') {
        onClose();
      }
    } else {
      alert("To install on Android:\n1. Tap the three dots (⋮) in Chrome\n2. Select 'Install app' or 'Add to Home screen'");
    }
  };

  return (
    <div className="modal-backdrop">
      <div 
        className="glass-panel" 
        style={{
          width: '100%',
          maxWidth: '500px',
          padding: '2rem',
          position: 'relative',
          border: '1px solid var(--accent-emerald)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 35px rgba(52, 211, 153, 0.25)'
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--glass-border)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-sub)'
          }}
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '72px',
            height: '72px',
            margin: '0 auto 1rem',
            borderRadius: '20px',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 25px rgba(56, 189, 248, 0.4)'
          }}>
            <Logo size="lg" showSub={false} />
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Install cishya ielts prep on Android</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.35rem' }}>
            Instant offline access, full-screen speaking studio, and low latency audio.
          </p>
        </div>

        {/* Feature List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(255,255,255,0.03)', padding: '0.65rem 0.85rem', borderRadius: '0.75rem' }}>
            <Check size={16} color="var(--accent-emerald)" />
            <span style={{ fontSize: '0.825rem', color: '#e2e8f0' }}>Full Screen standalone native app experience</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(255,255,255,0.03)', padding: '0.65rem 0.85rem', borderRadius: '0.75rem' }}>
            <Check size={16} color="var(--accent-emerald)" />
            <span style={{ fontSize: '0.825rem', color: '#e2e8f0' }}>High-fidelity microphone recording for Speaking Studio</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(255,255,255,0.03)', padding: '0.65rem 0.85rem', borderRadius: '0.75rem' }}>
            <Check size={16} color="var(--accent-emerald)" />
            <span style={{ fontSize: '0.825rem', color: '#e2e8f0' }}>Offline storage of your Master Stories & Notes</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <a
            href="/cishya-ielts-prep.apk"
            download="cishya-ielts-prep.apk"
            className="glass-button glass-button-primary"
            style={{ 
              width: '100%', 
              padding: '0.95rem', 
              fontSize: '1rem', 
              background: 'linear-gradient(135deg, #10b981, #0ea5e9)',
              textDecoration: 'none',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontWeight: 700
            }}
          >
            <Download size={19} />
            <span>Download Native Android APK (4.3 MB)</span>
          </a>

          <button
            onClick={handleNativeInstall}
            className="glass-button"
            style={{ width: '100%', padding: '0.8rem', fontSize: '0.9rem' }}
          >
            <Smartphone size={16} />
            <span>{installPromptEvent ? 'Install Android PWA Directly' : 'Add to Home Screen (Instant Install)'}</span>
          </button>
        </div>

        {/* Android Chrome Instructions */}
        <div style={{ marginTop: '1.25rem', background: 'rgba(0,0,0,0.25)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.4rem' }}>
            Quick 2-Step Android Installation:
          </div>
          <ol style={{ paddingLeft: '1.2rem', fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.6 }}>
            <li>Open this URL in <strong>Google Chrome</strong> on your Android phone.</li>
            <li>Tap the <strong>Menu icon (⋮)</strong> in the top right corner and select <strong>"Install app"</strong> (or "Add to Home screen").</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
