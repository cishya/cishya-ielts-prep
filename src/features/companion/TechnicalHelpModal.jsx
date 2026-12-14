/**
 * src/features/companion/TechnicalHelpModal.jsx
 * Minimal text-only Technical Help view opened when clicking the retracted edge tab
 * during focused practice or strict mock exams.
 * 
 * Guarantees:
 * - Text-only technical troubleshooting (mic setup, audio playback, browser permissions, navigation).
 * - Excludes tutoring, AI answers, hints, and question analysis.
 * - Does not pause exam timers or interfere with mock submissions.
 */

import React, { useState } from 'react';
import { Shield, Mic, Volume2, Globe, AlertCircle, X, ChevronRight, Check } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

export default function TechnicalHelpModal({ isOpen, onClose, policy = 'focusedPractice' }) {
  const { t, language } = useTranslation();
  const [activeSection, setActiveSection] = useState('mic');
  const [micTestStatus, setMicTestStatus] = useState('idle'); // 'idle' | 'testing' | 'success' | 'failed'

  if (!isOpen) return null;

  const isStrict = policy === 'strictMock';

  const handleTestMic = async () => {
    setMicTestStatus('testing');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Brief test, then release
      setTimeout(() => {
        stream.getTracks().forEach(tr => tr.stop());
        setMicTestStatus('success');
      }, 1200);
    } catch (err) {
      console.warn('Mic check error:', err);
      setMicTestStatus('failed');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tech-help-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'rgba(2, 6, 23, 0.75)',
        backdropFilter: 'blur(8px)'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          padding: '1.5rem',
          border: '1px solid var(--glass-border-strong)',
          background: 'rgba(15, 23, 42, 0.95)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.85)',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Shield size={18} color="var(--accent-cyan)" />
            </div>
            <div>
              <h3 id="tech-help-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>
                {t('companion.technicalHelp') || 'Technical Help'}
              </h3>
              <span style={{ fontSize: '0.72rem', color: isStrict ? '#f43f5e' : 'var(--accent-amber)' }}>
                {isStrict 
                  ? (language === 'uz' ? 'Qat’iy Imtihon Rejimi · Savol maslahati cheklangan' : 'Strict Mock Exam · Tutoring disabled')
                  : (language === 'uz' ? 'Diqqat Rejimi · Faqat texnik yordam' : 'Focus Mode · Technical assistance only')}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={t('common.close') || 'Close'}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.4rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Notice banner */}
        <div style={{
          padding: '0.75rem 0.9rem',
          borderRadius: '0.75rem',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          fontSize: '0.78rem',
          color: 'var(--text-sub)',
          marginBottom: '1rem',
          lineHeight: 1.45
        }}>
          {t('companion.focusNotice') || 'Focus mode is on. I’ll stay quiet.'}{' '}
          {language === 'uz'
            ? 'Imtihon yoki mashg‘ulot vaqtida maslahat berish o‘chirilgan, faqat texnik muammolar bo‘yicha ko‘rsatmalar mavjud.'
            : 'During exams and focused practice, answers and casual chat are paused to protect your test integrity.'}
        </div>

        {/* Navigation pills */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button
            onClick={() => setActiveSection('mic')}
            style={{
              flex: 1,
              padding: '0.55rem',
              borderRadius: '0.6rem',
              border: activeSection === 'mic' ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
              background: activeSection === 'mic' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.03)',
              color: activeSection === 'mic' ? 'var(--accent-cyan)' : 'var(--text-muted)',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Mic size={13} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
            {language === 'uz' ? 'Mikrofon' : 'Microphone'}
          </button>
          <button
            onClick={() => setActiveSection('audio')}
            style={{
              flex: 1,
              padding: '0.55rem',
              borderRadius: '0.6rem',
              border: activeSection === 'audio' ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
              background: activeSection === 'audio' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.03)',
              color: activeSection === 'audio' ? 'var(--accent-cyan)' : 'var(--text-muted)',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Volume2 size={13} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
            {language === 'uz' ? 'Ovoz / Dinamik' : 'Playback'}
          </button>
          <button
            onClick={() => setActiveSection('rules')}
            style={{
              flex: 1,
              padding: '0.55rem',
              borderRadius: '0.6rem',
              border: activeSection === 'rules' ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
              background: activeSection === 'rules' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.03)',
              color: activeSection === 'rules' ? 'var(--accent-cyan)' : 'var(--text-muted)',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <AlertCircle size={13} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
            {language === 'uz' ? 'Qoidalar' : 'Test Rules'}
          </button>
        </div>

        {/* Content body */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
          {activeSection === 'mic' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>
                {language === 'uz' ? 'Mikrofon ruxsati va tekshirish' : 'Microphone Permission & Hardware Check'}
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.6 }}>
                <li>{language === 'uz' ? 'Brauzer qidiruv satridagi qulf (yoki kamera/mikrofon) belgisini bosing.' : 'Click the lock (or tune) icon beside your browser address bar.'}</li>
                <li>{language === 'uz' ? '"Mikrofon" parametrini "Ruxsat berish" (Allow) holatiga o‘tkazing.' : 'Ensure "Microphone" is set to "Allow".'}</li>
                <li>{language === 'uz' ? 'Agar naushnik ishlatsangiz, uning ulanishini tekshiring.' : 'If using an external headset, confirm it is selected as the default recording device.'}</li>
              </ul>

              <div style={{ marginTop: '0.5rem', padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.78rem', color: '#fff' }}>
                  {language === 'uz' ? 'Tezkor mikrofon sinovi' : 'Quick Device Check'}
                </span>
                <button
                  onClick={handleTestMic}
                  disabled={micTestStatus === 'testing'}
                  style={{
                    padding: '0.45rem 0.9rem',
                    borderRadius: '0.5rem',
                    background: micTestStatus === 'success' ? '#059669' : micTestStatus === 'failed' ? '#dc2626' : 'var(--accent-cyan)',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  {micTestStatus === 'testing' 
                    ? (language === 'uz' ? 'Tekshirilmoqda...' : 'Checking...')
                    : micTestStatus === 'success'
                    ? (language === 'uz' ? '✓ Ishlamoqda' : '✓ Working')
                    : micTestStatus === 'failed'
                    ? (language === 'uz' ? 'Xatolik (Ruxsat yo‘q)' : 'Failed (Denied)')
                    : (language === 'uz' ? 'Sinab ko‘rish' : 'Test Mic')}
                </button>
              </div>
            </div>
          )}

          {activeSection === 'audio' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>
                {language === 'uz' ? 'Ovoz eshitilmayaptimi?' : 'Playback Troubleshooting'}
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.6 }}>
                <li>{language === 'uz' ? 'Kompyuter yoki telefoningiz ovoz balandligini tekshiring.' : 'Verify device system volume is unmuted.'}</li>
                <li>{language === 'uz' ? 'Brauzer tabining ovozi o‘chirilmaganiga ishonch hosil qiling.' : 'Ensure the browser tab is not muted (check tab audio icon).'}</li>
                <li>{language === 'uz' ? 'Bluetooth naushnik batareyasi tugamaganligini tekshiring.' : 'Confirm Bluetooth headphones are still connected.'}</li>
              </ul>
            </div>
          )}

          {activeSection === 'rules' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>
                {language === 'uz' ? 'Imtihon yaxlitligi va qoidalari' : 'Exam Integrity Guidelines'}
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.55 }}>
                {language === 'uz'
                  ? 'Rasmiy IELTS mezonlariga muvofiq, to‘liq sinov vaqti va topshiriqlar serverda nazorat qilinadi. Sahifani yangilash joriy urinishingizni to‘xtatishi mumkin.'
                  : 'In timed mock exams, section deadlines are enforced server-side. Answers are preserved via autosave. To exit cleanly, use the top Exit button on the exam screen.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            className="glass-button"
            style={{
              padding: '0.55rem 1.4rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#fff',
              background: 'rgba(56, 189, 248, 0.2)',
              borderColor: 'var(--accent-cyan)'
            }}
          >
            {language === 'uz' ? 'Topshiriqqa qaytish' : 'Return to Test'}
          </button>
        </div>
      </div>
    </div>
  );
}
