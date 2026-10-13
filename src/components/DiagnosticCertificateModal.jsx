import React, { useState, useRef } from 'react';
import { 
  Award, 
  X, 
  Printer, 
  Share2, 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Calendar,
  User,
  ExternalLink,
  Copy,
  Lock
} from 'lucide-react';

export default function DiagnosticCertificateModal({
  isOpen,
  onClose,
  user,
  mockScore = null,
  practiceStats = null,
  onShowToast,
  onOpenPlans,
  onOpenFeatureLock
}) {
  const [candidateName, setCandidateName] = useState(
    user?.nickname || user?.name || 'Cishya Candidate'
  );
  const [isEditingName, setIsEditingName] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const isProvisional = !mockScore?.overallBand && Boolean(mockScore?.provisionalBand);
  const overallBand = mockScore?.overallBand || mockScore?.provisionalBand || practiceStats?.latestBand || '7.5';
  const criteria = mockScore?.criteria || {
    fc: '7.5',
    lr: '8.0',
    gra: '7.5',
    pr: '7.5'
  };

  const trfNumber = `TRF-26UK-SPEAK-${Math.floor(100000 + Math.random() * 900000)}`;
  const testDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const getCefrLevel = (band) => {
    const num = parseFloat(band);
    if (num >= 8.5) return 'C2 (Expert Mastery)';
    if (num >= 7.5) return 'C1+ (Advanced Operational)';
    if (num >= 7.0) return 'C1 (Effective Operational Proficiency)';
    if (num >= 6.5) return 'B2+ (Independent Threshold High)';
    return 'B2 (Vantage)';
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const summary = `🏆 IELTS Speaking Diagnostic Practice Report
Candidate: ${candidateName}
Overall Band Score: ${overallBand} (${getCefrLevel(overallBand)})
• Fluency & Coherence: ${criteria.fc}
• Lexical Resource: ${criteria.lr}
• Grammatical Range: ${criteria.gra}
• Pronunciation: ${criteria.pr}
Formative AI Practice Diagnostic · Unvalidated Practice Score
Report ID: ${trfNumber}`;

    navigator.clipboard.writeText(summary);
    setCopiedLink(true);
    if (onShowToast) onShowToast("📋 Diagnostic Certificate summary copied to clipboard!");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 16, 0.88)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '1rem'
    }}>
      <div 
        className="glass-card animate-scale-up"
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          border: '1.5px solid rgba(251, 191, 36, 0.4)',
          boxShadow: '0 25px 60px -15px rgba(251, 191, 36, 0.25)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(10, 15, 26, 0.98))'
        }}
      >
        {/* Top Control Bar (Non-printable) */}
        <div 
          className="no-print"
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.02)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Award size={20} color="#fbbf24" />
            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff' }}>
              Speaking Practice Diagnostic Report & Score Summary
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              onClick={handleCopySummary}
              className="glass-button"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem' }}
            >
              <Share2 size={14} />
              <span>{copiedLink ? 'Copied!' : 'Share Score'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const isPdfDownloadAllowed = user?.plan === 'plus' || user?.plan === 'pro';
                if (!isPdfDownloadAllowed) {
                  if (onOpenFeatureLock) {
                    onOpenFeatureLock('pdf-reports');
                  } else if (onOpenPlans) {
                    onOpenPlans('plus');
                  } else if (onShowToast) {
                    onShowToast('🔒 Downloadable PDF reports are included in Plus and Pro.');
                  }
                  return;
                }
                handlePrint();
              }}
              className="glass-button glass-button-primary"
              style={{
                padding: '0.45rem 1rem',
                fontSize: '0.75rem',
                background: (user?.plan === 'plus' || user?.plan === 'pro') ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(56, 189, 248, 0.15)',
                border: (user?.plan === 'plus' || user?.plan === 'pro') ? 'none' : '1px solid rgba(56, 189, 248, 0.4)',
                color: (user?.plan === 'plus' || user?.plan === 'pro') ? '#fff' : 'var(--accent-cyan)'
              }}
              aria-label={(user?.plan === 'plus' || user?.plan === 'pro') ? 'Download Progress Report (PDF)' : 'Download Progress Report — Included in Plus'}
            >
              {(user?.plan === 'plus' || user?.plan === 'pro') ? <Download size={14} /> : <Lock size={14} />}
              <span>{(user?.plan === 'plus' || user?.plan === 'pro') ? 'Download Progress Report (PDF)' : 'Download PDF · Included in Plus'}</span>
            </button>

            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-sub)',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Certificate Display Area */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', justifyContent: 'center' }}>
          
          {/* Printable Document Frame */}
          <div 
            id="ielts-diagnostic-certificate"
            style={{
              width: '100%',
              maxWidth: '740px',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              borderRadius: '0.75rem',
              padding: '2.5rem 2.75rem',
              boxShadow: '0 15px 35px rgba(0,0,0,0.4)',
              border: '4px double #d97706',
              position: 'relative',
              fontFamily: "'Inter', -apple-system, sans-serif"
            }}
          >
            {/* Watermark Crest Graphic */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              opacity: 0.04,
              pointerEvents: 'none',
              fontSize: '280px',
              fontWeight: 900,
              fontFamily: 'serif',
              userSelect: 'none',
              color: '#000'
            }}>
              IELTS
            </div>

            {/* Document Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #e2e8f0', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#0284c7' }} />
                  <span style={{ fontSize: '1.3rem', fontWeight: 900, letterSpacing: '0.05em', color: '#1e293b', fontFamily: 'serif' }}>
                    IELTS SPEAKING PRACTICE DIAGNOSTIC
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}>
                  Candidate Performance & Study Progress Report (Practice Assessment)
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Session File ID</span>
                <span style={{ fontSize: '0.85rem', fontFamily: 'monospace', fontWeight: 700, color: '#0f172a' }}>{trfNumber}</span>
              </div>
            </div>

            {/* Candidate Details Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem',
              backgroundColor: '#f8fafc',
              padding: '1rem 1.25rem',
              borderRadius: '0.5rem',
              border: '1px solid #e2e8f0',
              marginBottom: '1.75rem'
            }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}>
                  Candidate Name
                </span>
                {isEditingName ? (
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    autoFocus
                    style={{ fontSize: '0.95rem', fontWeight: 700, border: '1px solid #cbd5e1', padding: '0.1rem 0.3rem', borderRadius: '4px' }}
                  />
                ) : (
                  <div 
                    onClick={() => setIsEditingName(true)}
                    title="Click to edit name"
                    style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    <span>{candidateName}</span>
                    <span style={{ fontSize: '0.65rem', color: '#3b82f6' }}>(edit)</span>
                  </div>
                )}
              </div>

              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}>
                  Date of Examination
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                  {testDate}
                </span>
              </div>

              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}>
                  Standard Scheme
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                  IELTS Academic / General Speaking
                </span>
              </div>
            </div>

            {/* Scorecard Hero: Overall Band & CEFR */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 1.75rem',
              backgroundColor: '#fefce8',
              border: '2px solid #fef08a',
              borderRadius: '0.75rem',
              marginBottom: '1.75rem'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#854d0e', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em' }}>
                  {isProvisional ? 'Provisional Speaking Practice Band' : 'Overall Speaking Proficiency Band'}
                </span>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: '#854d0e', lineHeight: 1.1, fontFamily: 'serif' }}>
                  Band {overallBand}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#713f12', fontWeight: 600 }}>
                  CEFR Equivalency: {getCefrLevel(overallBand)}{isProvisional ? ' · Provisional 3-Criteria Estimate' : ''}
                </div>
              </div>

              {/* Gold Certified Seal Graphic */}
              <div style={{
                width: '95px',
                height: '95px',
                borderRadius: '50%',
                border: '3px dashed #d97706',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#fffbeb',
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(217, 119, 6, 0.2)'
              }}>
                <ShieldCheck size={28} color="#d97706" />
                <span style={{ fontSize: '0.55rem', fontWeight: 800, color: '#b45309', textTransform: 'uppercase', marginTop: '2px' }}>
                  AI PRACTICE<br />DIAGNOSTIC
                </span>
              </div>
            </div>

            {/* Sub-Criteria Breakdown Table */}
            <div style={{ marginBottom: '1.75rem' }}>
              <h4 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>
                Performance Breakdown Across 4 Assessment Criteria:
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center', background: '#f8fafc' }}>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Fluency & Coherence</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0284c7', margin: '0.2rem 0' }}>{criteria.fc}</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>Continuous speech & natural discourse</div>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center', background: '#f8fafc' }}>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Lexical Resource</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#7c3aed', margin: '0.2rem 0' }}>{criteria.lr}</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>Topical & idiomatic vocabulary</div>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center', background: '#f8fafc' }}>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Grammar & Range</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#059669', margin: '0.2rem 0' }}>{criteria.gra}</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>Complex structures & accuracy</div>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center', background: '#f8fafc' }}>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Pronunciation</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#e11d48', margin: '0.2rem 0' }}>{criteria.pr}</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>Rhythm, stress & clarity</div>
                </div>
              </div>
            </div>

            {/* Assessment Source Sign-Off */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              borderTop: '2px solid #e2e8f0',
              paddingTop: '1.25rem',
              marginTop: '1.5rem'
            }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}>
                  Assessment Source
                </span>
                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                  Cishya IELTS Practice Intelligence
                </span>
                <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block' }}>
                  Formative AI Diagnostic Estimate · Unvalidated Practice Score
                </span>
              </div>

              <div style={{ textAlign: 'right' }}>
                {/* Stylized Digital Signature */}
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.15rem', color: '#1e3a8a', lineHeight: 1.2 }}>
                  Cishya AI Diagnostic
                </div>
                <div style={{ width: '140px', height: '1px', backgroundColor: '#94a3b8', margin: '4px 0 2px auto' }} />
                <span style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600 }}>Automated Diagnostic Verification</span>
              </div>
            </div>

            {/* Legal / Informative Notice */}
            <div style={{
              marginTop: '1.25rem',
              paddingTop: '0.75rem',
              borderTop: '1px dashed #cbd5e1',
              fontSize: '0.62rem',
              color: '#94a3b8',
              textAlign: 'center',
              lineHeight: 1.4
            }}>
              Disclaimer: This document is an automated study and practice diagnostic report generated by cishya ielts prep for personal skill development and exam readiness. It is not an official Test Report Form (TRF) issued by British Council, IDP, or Cambridge Assessment English.
            </div>

          </div>

        </div>
      </div>

      {/* Embedded Print Stylesheet for 1-Page Crisp Vector Printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #ielts-diagnostic-certificate,
          #ielts-diagnostic-certificate * {
            visibility: visible;
          }
          #ielts-diagnostic-certificate {
            position: fixed;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 2.5rem !important;
            box-shadow: none !important;
            border: 3px double #d97706 !important;
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
