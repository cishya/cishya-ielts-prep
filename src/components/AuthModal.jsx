import React, { useState } from 'react';
import { Lock, Mail, User, ShieldCheck, Sparkles, ArrowRight, Calendar, Target, AlertCircle, Check, HelpCircle } from 'lucide-react';
import Logo from './Logo';
import { 
  signInWithGoogle, 
  loginWithEmail, 
  registerWithEmail, 
  formatAuthError,
  isFirebaseConfigured
} from '../firebase';
import { useTranslation } from '../context/LanguageContext';

const WEAK_POINTS_LIST = [
  { id: 'fluency', label: 'Fluency & Hesitation Pauses' },
  { id: 'vocab', label: 'Lexical Variety & Natural Idioms' },
  { id: 'grammar', label: 'Complex Sentences & Tense Accuracy' },
  { id: 'pronunciation', label: 'Pronunciation & Intonation Cadence' },
  { id: 'part2', label: 'Part 2 Story Idea Generation' },
  { id: 'part3', label: 'Part 3 Abstract Deep Discussion' },
];

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const { t, language } = useTranslation();
  const [tab, setTab] = useState('google'); // 'google' | 'email' | 'guest'
  const [isRegister, setIsRegister] = useState(false);
  const [step, setStep] = useState('auth'); // 'auth' | 'onboarding'
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Basic auth info
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingUser, setPendingUser] = useState(null);

  // Onboarding profile preferences
  const [nickname, setNickname] = useState('');
  const [hasExamDate, setHasExamDate] = useState(false);
  const [examDate, setExamDate] = useState('');
  const [targetScore, setTargetScore] = useState('7.5');
  const [selectedWeakPoints, setSelectedWeakPoints] = useState(['fluency', 'part2']);

  if (!isOpen) return null;

  const toggleWeakPoint = (wpId) => {
    if (selectedWeakPoints.includes(wpId)) {
      setSelectedWeakPoints(selectedWeakPoints.filter(id => id !== wpId));
    } else {
      setSelectedWeakPoints([...selectedWeakPoints, wpId]);
    }
  };

  const handleFirebaseGoogleAuth = async () => {
    setError('');
    setIsAuthenticating(true);
    try {
      const fbUser = await signInWithGoogle();
      if (fbUser) {
        setPendingUser({
          id: fbUser.uid,
          uid: fbUser.uid,
          name: fbUser.name,
          email: fbUser.email,
          avatar: fbUser.avatar,
          authMethod: 'google',
          isGuest: false,
          plan: fbUser.plan || 'free',
        });
        setNickname(fbUser.nickname || fbUser.name?.split(' ')[0] || 'Candidate');
        setStep('onboarding');
      }
    } catch (err) {
      console.warn("Firebase Google Sign-In error:", err);
      // Produce genuine, actionable error message — NEVER fabricate a fake Google account
      setError(formatAuthError(err));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setIsAuthenticating(true);
    try {
      let fbUser;
      if (isRegister) {
        fbUser = await registerWithEmail(email, password, nickname || email.split('@')[0]);
      } else {
        fbUser = await loginWithEmail(email, password);
      }

      // Clear password from component memory immediately!
      setPassword('');

      if (fbUser) {
        setPendingUser({
          id: fbUser.uid,
          uid: fbUser.uid,
          name: fbUser.name || email.split('@')[0],
          email: fbUser.email || email,
          avatar: fbUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          authMethod: 'email',
          isGuest: false,
          plan: fbUser.plan || 'free',
        });
        setNickname(fbUser.nickname || email.split('@')[0]);
        setStep('onboarding');
      }
    } catch (err) {
      console.warn("Firebase Email Auth error:", err);
      setError(formatAuthError(err));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGuestPractice = () => {
    setError('');
    const guestUid = 'guest_' + Date.now();
    const guestProfile = {
      id: guestUid,
      uid: guestUid,
      name: 'Guest Candidate',
      nickname: 'Guest',
      email: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      authMethod: 'guest',
      isGuest: true,
      plan: 'free',
    };
    setPendingUser(guestProfile);
    setNickname('Guest');
    setStep('onboarding');
  };

  const handleCompleteOnboarding = (e) => {
    e.preventDefault();
    if (!pendingUser) return;

    // Security check: NEVER include password in profile object
    const finalUser = {
      id: pendingUser.id,
      uid: pendingUser.uid,
      name: nickname.trim() || pendingUser.name,
      nickname: nickname.trim() || pendingUser.name,
      email: pendingUser.email || '',
      avatar: pendingUser.avatar,
      authMethod: pendingUser.authMethod,
      isGuest: Boolean(pendingUser.isGuest),
      plan: pendingUser.plan || 'free',
      examDate: hasExamDate ? examDate : null,
      targetScore: targetScore || '7.5',
      weakPoints: selectedWeakPoints,
      joinedAt: new Date().toISOString(),
      onboardingDone: true
    };

    // Store as untrusted cached preferences (password is strictly absent)
    localStorage.setItem('cishya_auth_user', JSON.stringify(finalUser));
    onLoginSuccess(finalUser);
  };

  return (
    <div className="modal-backdrop">
      <div 
        className="glass-panel" 
        style={{
          width: '100%',
          maxWidth: step === 'onboarding' ? '560px' : '480px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '2rem',
          position: 'relative',
          border: '1px solid var(--glass-border-strong)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 35px var(--glow-color)'
        }}
      >
        {/* Optional close button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              position: 'absolute',
              top: '1.1rem',
              right: '1.25rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '1.25rem',
              cursor: 'pointer',
              padding: '0.25rem 0.5rem',
              borderRadius: '0.4rem',
              zIndex: 10,
              lineHeight: 1
            }}
          >
            ✕
          </button>
        )}

        {/* Glow corner */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '120px',
          height: '120px',
          background: 'var(--liquid-gradient)',
          borderRadius: '50%',
          filter: 'blur(40px)',
          opacity: 0.35,
          pointerEvents: 'none'
        }} />

        {step === 'auth' ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <Logo size="lg" className="justify-center" />
              <h2 style={{ fontSize: '1.45rem', marginTop: '1.25rem', fontWeight: 700 }}>
                {t('auth.welcome')}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.35rem' }}>
                {t('auth.subtitle')}
              </p>
            </div>

            {/* Error Notification Banner with Instant Guest Fallback */}
            {error && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                padding: '0.85rem',
                borderRadius: '0.65rem',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                fontSize: '0.82rem',
                marginBottom: '1.25rem',
                lineHeight: 1.4
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{error}</span>
                </div>
                {(error.toLowerCase().includes('guest') || error.toLowerCase().includes('api key') || error.toLowerCase().includes('.env')) && (
                  <button
                    type="button"
                    onClick={handleGuestPractice}
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: '0.25rem',
                      background: 'rgba(239, 68, 68, 0.25)',
                      border: '1px solid rgba(239, 68, 68, 0.5)',
                      color: '#fff',
                      borderRadius: '0.4rem',
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}
                  >
                    <span>Continue as Guest instead</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            )}

            {/* Config guidance note if Firebase keys are not in .env */}
            {!isFirebaseConfigured && !error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '0.65rem',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                color: 'var(--accent-cyan)',
                fontSize: '0.78rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sparkles size={14} />
                  <span>Local practice ready · No Firebase login required</span>
                </div>
                <button
                  type="button"
                  onClick={handleGuestPractice}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    textDecoration: 'underline',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  Start as Guest &rarr;
                </button>
              </div>
            )}

            {/* Auth Method Selector */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem',
              background: 'rgba(0,0,0,0.25)',
              padding: '0.35rem',
              borderRadius: '0.85rem',
              marginBottom: '1.5rem',
              border: '1px solid rgba(255,255,255,0.06)'
            }}>
              <button
                type="button"
                onClick={() => { setTab('google'); setError(''); }}
                style={{
                  padding: '0.6rem',
                  borderRadius: '0.65rem',
                  border: 'none',
                  background: tab === 'google' ? 'var(--liquid-gradient)' : 'transparent',
                  color: tab === 'google' ? '#fff' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {t('auth.googleTab')}
              </button>
              <button
                type="button"
                onClick={() => { setTab('email'); setError(''); }}
                style={{
                  padding: '0.6rem',
                  borderRadius: '0.65rem',
                  border: 'none',
                  background: tab === 'email' ? 'var(--liquid-gradient)' : 'transparent',
                  color: tab === 'email' ? '#fff' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {t('auth.emailTab')}
              </button>
            </div>

            {tab === 'google' ? (
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', textAlign: 'center', marginBottom: '1.25rem' }}>
                  Sign in with your verified Google account. Session is securely authenticated with Firebase.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={handleFirebaseGoogleAuth}
                    disabled={isAuthenticating}
                    className="glass-button"
                    style={{
                      width: '100%',
                      justifyContent: 'flex-start',
                      padding: '0.85rem 1rem',
                      borderRadius: '1rem',
                      border: '1.5px solid var(--accent-cyan)',
                      background: 'rgba(56, 189, 248, 0.12)',
                      boxShadow: '0 0 20px rgba(56, 189, 248, 0.25)'
                    }}
                  >
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'left', flex: 1, marginLeft: '0.75rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.925rem', color: '#fff' }}>
                        {isAuthenticating ? 'Connecting Google Account...' : 'Sign in with Google Account'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                        Firebase Cloud Sync & Secure Authentication
                      </div>
                    </div>
                    <ArrowRight size={18} color="var(--accent-cyan)" />
                  </button>

                  <button
                    type="button"
                    onClick={handleGuestPractice}
                    className="glass-button"
                    style={{
                      width: '100%',
                      padding: '0.7rem',
                      border: '1px dashed var(--glass-border)',
                      color: 'var(--text-sub)',
                      fontSize: '0.82rem'
                    }}
                  >
                    {t('auth.continueAsGuest')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontWeight: 600 }}>
                    {isRegister ? (language === 'uz' ? "Yangi hisob yaratish" : "Create a new account") : (language === 'uz' ? "Mavjud hisobga kirish" : "Sign in to existing account")}
                  </span>
                  <button
                    type="button"
                    onClick={() => { setIsRegister(!isRegister); setError(''); }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-cyan)',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    {isRegister ? t('auth.alreadyHaveAccount') : t('auth.dontHaveAccount')}
                  </button>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="glass-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                    Password {isRegister && <span style={{ color: 'var(--text-muted)' }}>(min. 6 characters)</span>}
                  </label>
                  <input
                    type="password"
                    className="glass-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isAuthenticating}
                  className="glass-button glass-button-primary" 
                  style={{ padding: '0.85rem', marginTop: '0.5rem' }}
                >
                  {isAuthenticating 
                    ? 'Authenticating with Firebase...' 
                    : (isRegister ? 'Create Account & Continue' : 'Sign In & Continue')}
                </button>

                <button
                  type="button"
                  onClick={handleGuestPractice}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    marginTop: '0.2rem',
                    textAlign: 'center'
                  }}
                >
                  Or continue as Guest (No account needed)
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Step 2: First-Time Personalization Onboarding */
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                Step 2 of 2 · Personalized Profile Setup
              </span>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '0.4rem' }}>
                Customize Your IELTS Roadmap
              </h2>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                Tell us your target score and weak points so we can tune your practice.
              </p>
            </div>

            <form onSubmit={handleCompleteOnboarding} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Nickname */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)', marginBottom: '0.3rem' }}>
                  Candidate Nickname / Preferred Name
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="glass-input"
                    placeholder="e.g. Cishya"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    required
                  />
                  <User size={16} style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              {/* Test Date (Unselected unless explicitly chosen!) */}
              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)' }}>
                    Official Test Date
                  </label>
                  <label style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', color: 'var(--accent-cyan)' }}>
                    <input 
                      type="checkbox" 
                      checked={hasExamDate} 
                      onChange={(e) => setHasExamDate(e.target.checked)} 
                    />
                    <span>I have booked my date</span>
                  </label>
                </div>

                {hasExamDate ? (
                  <input
                    type="date"
                    className="glass-input"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    required={hasExamDate}
                  />
                ) : (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Exam date will remain <span style={{ color: 'var(--accent-amber)' }}>"Not Set"</span> on the main dashboard until you pick a date from your profile.
                  </div>
                )}
              </div>

              {/* Target Band Score */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)', marginBottom: '0.3rem' }}>
                  Target Speaking Band Score
                </label>
                <select
                  className="glass-input"
                  value={targetScore}
                  onChange={(e) => setTargetScore(e.target.value)}
                >
                  <option value="7.0">Band 7.0 (Good User)</option>
                  <option value="7.5">Band 7.5 (Advanced User · Recommended)</option>
                  <option value="8.0">Band 8.0 (Very Good User)</option>
                  <option value="8.5">Band 8.5 (Expert User)</option>
                  <option value="9.0">Band 9.0 (Native Mastery)</option>
                </select>
              </div>

              {/* Weak Points Multi-Select */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-sub)', marginBottom: '0.5rem' }}>
                  What are your main weak points? (Select all that apply)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  {WEAK_POINTS_LIST.map((wp) => {
                    const isChecked = selectedWeakPoints.includes(wp.id);
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => toggleWeakPoint(wp.id)}
                        style={{
                          padding: '0.65rem',
                          borderRadius: '0.75rem',
                          border: isChecked ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                          background: isChecked ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.03)',
                          color: isChecked ? '#fff' : 'var(--text-muted)',
                          fontSize: '0.75rem',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem'
                        }}
                      >
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '4px',
                          border: isChecked ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.3)',
                          background: isChecked ? 'var(--accent-cyan)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {isChecked && <Check size={10} color="#000" />}
                        </div>
                        <span>{wp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="glass-button glass-button-primary"
                style={{ width: '100%', padding: '0.95rem', fontSize: '0.95rem', marginTop: '0.5rem' }}
              >
                <span>{language === 'uz' ? "Profilni saqlash va platformaga kirish" : "Save Profile & Log into Platform"}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        )}

        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          color: 'var(--text-muted)',
          fontSize: '0.75rem'
        }}>
          <ShieldCheck size={14} color="var(--accent-emerald)" />
          <span>Secure Firebase Authentication · Passwords are never saved locally</span>
        </div>
      </div>
    </div>
  );
}
