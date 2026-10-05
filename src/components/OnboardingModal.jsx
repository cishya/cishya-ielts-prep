import React, { useState } from 'react';
import { Target, Calendar, Brain, ChevronRight, ChevronLeft, Award } from 'lucide-react';

const BAND_OPTIONS = ['6.0', '6.5', '7.0', '7.5', '8.0', '8.5'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const YEARS = ['2026', '2027'];

export default function OnboardingModal({ isOpen, onComplete }) {
  const [step, setStep] = useState(1);
  const [targetBand, setTargetBand] = useState('7.5');
  const [dateMode, setDateMode] = useState('exact');
  const [exactDate, setExactDate] = useState('');
  const [approxMonth, setApproxMonth] = useState('December');
  const [approxYear, setApproxYear] = useState('2026');

  if (!isOpen) return null;

  const getExamDate = () => {
    if (dateMode === 'exact') return exactDate;
    const monthIndex = MONTHS.indexOf(approxMonth) + 1;
    return `${approxYear}-${String(monthIndex).padStart(2, '0')}-15`;
  };

  const handleComplete = (skipDiag = false) => {
    onComplete({
      targetScore: targetBand,
      examDate: getExamDate(),
      examDateApprox: dateMode === 'approx',
      onboardingDone: true,
      diagnosticDone: false,
      skipDiagnostic: skipDiag
    });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 3000,
      background: 'rgba(5, 8, 20, 0.92)',
      backdropFilter: 'blur(24px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '500px',
        borderRadius: '2rem',
        border: '1.5px solid rgba(56, 189, 248, 0.3)',
        padding: '2.5rem',
        boxShadow: '0 0 80px rgba(56, 189, 248, 0.15), 0 40px 100px rgba(0,0,0,0.7)'
      }}>

        {/* Step Progress Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2.25rem' }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{
              height: '6px',
              width: s === step ? '2rem' : '6px',
              borderRadius: '9999px',
              background: s === step ? 'var(--accent-cyan)' : s < step ? 'rgba(56,189,248,0.45)' : 'rgba(255,255,255,0.12)',
              boxShadow: s === step ? '0 0 14px rgba(56,189,248,0.65)' : 'none',
              transition: 'all 0.4s cubic-bezier(0.16,1,0.3,1)'
            }} />
          ))}
        </div>

        {/* STEP 1 — Target Band */}
        {step === 1 && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{
                width: '60px', height: '60px', borderRadius: '1.1rem',
                background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.28)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.1rem'
              }}>
                <Target size={28} color="var(--accent-cyan)" />
              </div>
              <h2 style={{ fontSize: '1.55rem', fontWeight: 800, fontFamily: "'Outfit',sans-serif", marginBottom: '0.35rem', color: '#fff' }}>
                What's your target band?
              </h2>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.55, margin: 0 }}>
                Your daily plan will close the gap between where you are and where you need to be.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.7rem', marginBottom: '2rem' }}>
              {BAND_OPTIONS.map(band => (
                <button key={band} onClick={() => setTargetBand(band)} style={{
                  padding: '1.05rem 0.5rem', borderRadius: '1rem',
                  border: targetBand === band ? '2px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                  background: targetBand === band ? 'rgba(56,189,248,0.14)' : 'rgba(255,255,255,0.03)',
                  color: targetBand === band ? 'var(--accent-cyan)' : 'var(--text-sub)',
                  fontSize: '1.35rem', fontWeight: 800, fontFamily: "'Outfit',sans-serif",
                  cursor: 'pointer',
                  boxShadow: targetBand === band ? '0 0 22px rgba(56,189,248,0.22)' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {band}
                  <div style={{ fontSize: '0.62rem', fontWeight: 600, marginTop: '0.2rem', opacity: 0.65 }}>Band</div>
                </button>
              ))}
            </div>

            <button onClick={() => setStep(2)} className="glass-button glass-button-primary"
              style={{ width: '100%', padding: '1rem', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
              Continue <ChevronRight size={17} />
            </button>
          </div>
        )}

        {/* STEP 2 — Exam Date */}
        {step === 2 && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{
                width: '60px', height: '60px', borderRadius: '1.1rem',
                background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.28)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.1rem'
              }}>
                <Calendar size={28} color="var(--accent-purple)" />
              </div>
              <h2 style={{ fontSize: '1.55rem', fontWeight: 800, fontFamily: "'Outfit',sans-serif", marginBottom: '0.35rem', color: '#fff' }}>
                When is your exam?
              </h2>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.55, margin: 0 }}>
                We'll count down the days and adjust your daily workload accordingly.
              </p>
            </div>

            {/* Date Mode Toggle */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '0.85rem', padding: '0.22rem', marginBottom: '1.4rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              {['exact', 'approx'].map(mode => (
                <button key={mode} onClick={() => setDateMode(mode)} style={{
                  flex: 1, padding: '0.6rem', borderRadius: '0.65rem',
                  background: dateMode === mode ? 'rgba(139,92,246,0.18)' : 'transparent',
                  border: dateMode === mode ? '1px solid rgba(139,92,246,0.38)' : '1px solid transparent',
                  color: dateMode === mode ? 'var(--accent-purple)' : 'var(--text-muted)',
                  fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease'
                }}>
                  {mode === 'exact' ? '📅 Exact Date' : '🗓️ Approx. Month & Year'}
                </button>
              ))}
            </div>

            {dateMode === 'exact' ? (
              <input type="date" value={exactDate} onChange={e => setExactDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="glass-input"
                style={{ width: '100%', padding: '0.85rem 1rem', marginBottom: '1.4rem', fontSize: '0.95rem', borderRadius: '0.85rem', boxSizing: 'border-box', colorScheme: 'dark' }}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem', marginBottom: '1.4rem' }}>
                <select value={approxMonth} onChange={e => setApproxMonth(e.target.value)} className="glass-input"
                  style={{ padding: '0.85rem 1rem', fontSize: '0.88rem', borderRadius: '0.85rem', colorScheme: 'dark' }}>
                  {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={approxYear} onChange={e => setApproxYear(e.target.value)} className="glass-input"
                  style={{ padding: '0.85rem 1rem', fontSize: '0.88rem', borderRadius: '0.85rem', colorScheme: 'dark' }}>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.7rem' }}>
              <button onClick={() => setStep(1)} className="glass-button"
                style={{ flex: 1, padding: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                <ChevronLeft size={15} /> Back
              </button>
              <button
                onClick={() => { if (dateMode === 'exact' && !exactDate) return; setStep(3); }}
                className="glass-button glass-button-primary"
                style={{ flex: 2, padding: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                  opacity: dateMode === 'exact' && !exactDate ? 0.5 : 1 }}>
                Continue <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Diagnostic Gate */}
        {step === 3 && (
          <div style={{ animation: 'fadeIn 0.3s ease', textAlign: 'center' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '1.25rem',
              background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.28)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem'
            }}>
              <Brain size={32} color="var(--accent-emerald)" />
            </div>
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800, fontFamily: "'Outfit',sans-serif", marginBottom: '0.75rem', color: '#fff' }}>
              One last thing — your diagnostic
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: '1.75rem' }}>
              To build a plan that's truly personal to you, we need to hear you speak first.
              <br /><br />
              Take a <strong style={{ color: '#fff' }}>15-minute full mock exam</strong> — the AI will analyse your responses across all 4 IELTS criteria and generate a custom daily plan based on exactly where you need to improve.
            </p>
            <div style={{
              background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.18)',
              borderRadius: '1rem', padding: '1rem 1.25rem', marginBottom: '1.75rem', textAlign: 'left'
            }}>
              {[
                { e: '🎙️', t: 'Speak naturally — no pressure' },
                { e: '🤖', t: 'AI detects your exact weak areas' },
                { e: '📋', t: 'Personalized daily plan generated instantly' }
              ].map(item => (
                <div key={item.t} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.55rem', fontSize: '0.83rem', color: 'var(--text-sub)' }}>
                  <span>{item.e}</span><span>{item.t}</span>
                </div>
              ))}
            </div>
            <button onClick={() => handleComplete(false)} className="glass-button glass-button-primary"
              style={{ width: '100%', padding: '1.1rem', fontSize: '0.97rem', fontWeight: 800, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Award size={17} /> Take Diagnostic Mock Now
            </button>
            <button onClick={() => handleComplete(true)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', padding: '0.5rem' }}>
              Skip for now — I'll take it later
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
