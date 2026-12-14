import React, { useState, useRef, useEffect } from 'react';
import { X, Save, LogOut, Palette, User, Mail, Shield, Calendar, Award, Check, Camera, KeyRound, Languages, AlertCircle, Compass } from 'lucide-react';
import { resetPassword } from '../firebase';
import { useTranslation } from '../context/LanguageContext';

const WEAK_POINTS_LIST = [
  { id: 'fluency', label: 'Fluency & Hesitation Pauses', labelUz: 'Ravonlik va to‘xtalishlar' },
  { id: 'vocab', label: 'Lexical Variety & Natural Idioms', labelUz: 'Lug‘at boyligi va iboralar' },
  { id: 'grammar', label: 'Complex Sentences & Tense Accuracy', labelUz: 'Murakkab gaplar va grammatika' },
  { id: 'pronunciation', label: 'Pronunciation & Intonation Cadence', labelUz: 'Talaffuz va intonatsiya ohangi' },
  { id: 'part2', label: 'Part 2 Story Idea Generation', labelUz: '2-qism hikoya g‘oyalari' },
  { id: 'part3', label: 'Part 3 Abstract Deep Discussion', labelUz: '3-qism tahliliy chuqur suhbat' },
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
];

export default function ProfileModal({ 
  isOpen, 
  onClose, 
  user, 
  onUpdateUser, 
  currentTheme, 
  onThemeChange, 
  onLogout,
  onOpenPlans,
  onOpenAuth
}) {
  const { t, language, setLanguage, isUzbek } = useTranslation();

  const effectiveUser = {
    id: user?.id || user?.uid || 'guest_candidate',
    name: user?.name || 'Candidate',
    nickname: user?.nickname || user?.name || 'Candidate',
    email: user?.email || '',
    avatar: user?.avatar || PRESET_AVATARS[0],
    targetScore: user?.targetScore || '7.5',
    examDate: user?.examDate || '',
    weakPoints: user?.weakPoints || ['fluency'],
    plan: user?.plan || 'free',
    isGuest: user ? !!user.isGuest : true,
    language: user?.language || language || 'en'
  };

  const currentUser = user || effectiveUser;

  const [name, setName] = useState(currentUser.name);
  const [nickname, setNickname] = useState(currentUser.nickname);
  const [email, setEmail] = useState(currentUser.email);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [targetScore, setTargetScore] = useState(currentUser.targetScore);
  const [hasExamDate, setHasExamDate] = useState(!!currentUser.examDate);
  const [examDate, setExamDate] = useState(currentUser.examDate);
  const [weakPoints, setWeakPoints] = useState(currentUser.weakPoints);
  const [currentLang, setCurrentLang] = useState(currentUser.language);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState('');
  const fileInputRef = useRef(null);

  const isModalUzbek = isUzbek || language === 'uz' || currentLang === 'uz';

  useEffect(() => {
    const active = user || effectiveUser;
    setName(active.name || 'Candidate');
    setNickname(active.nickname || active.name || 'Candidate');
    setEmail(active.email || '');
    setAvatar(active.avatar || PRESET_AVATARS[0]);
    setTargetScore(active.targetScore || '7.5');
    setHasExamDate(!!active.examDate);
    setExamDate(active.examDate || '');
    setWeakPoints(active.weakPoints || ['fluency']);
    if (active.language) setCurrentLang(active.language);
  }, [user]);

  const handleLanguageChange = (langCode) => {
    setCurrentLang(langCode);
    setLanguage(langCode);
  };

  if (!isOpen) return null;

  const themes = [
    { id: 'liquid-glass', label: 'Pure Liquid Glass ✨', labelUz: 'Shaffof Suyuq Shisha ✨', preview: 'linear-gradient(135deg, #989898 0%, #7dd3fc 60%, #ffffff 100%)' },
    { id: 'midnight', label: 'Midnight Liquid', labelUz: 'Tungi Suyuqlik', preview: 'linear-gradient(135deg, #38bdf8, #818cf8)' },
    { id: 'oceanic', label: 'Oceanic Frost', labelUz: 'Ummon Muzligi', preview: 'linear-gradient(135deg, #2dd4bf, #0284c7)' },
    { id: 'amethyst', label: 'Amethyst Glow', labelUz: 'Ametist Nuri', preview: 'linear-gradient(135deg, #c084fc, #f43f5e)' },
    { id: 'emerald', label: 'Emerald Crystal', labelUz: 'Zumrad Billur', preview: 'linear-gradient(135deg, #34d399, #059669)' },
    { id: 'cyber', label: 'Cyber Luminous', labelUz: 'Kiber Porlash', preview: 'linear-gradient(135deg, #fb7185, #38bdf8)' },
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleWeakPoint = (wpId) => {
    if (weakPoints.includes(wpId)) {
      setWeakPoints(weakPoints.filter(id => id !== wpId));
    } else {
      setWeakPoints([...weakPoints, wpId]);
    }
  };

  const handlePasswordReset = async () => {
    setResetError('');
    if (!email) {
      setResetError('Email address is missing.');
      return;
    }
    try {
      await resetPassword(email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 4000);
    } catch (err) {
      setResetError(err.message || 'Failed to send reset link.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setCloudError('');
    const baseUser = user || effectiveUser;
    const { password: _p, ...cleanPrevUser } = baseUser;
    const updated = {
      ...cleanPrevUser,
      name: name.trim() || 'Candidate',
      nickname: nickname.trim() || name.trim() || 'Candidate',
      email: email.trim(),
      avatar,
      targetScore,
      examDate: hasExamDate ? examDate : null,
      weakPoints,
      language: currentLang,
    };
    try {
      await onUpdateUser(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      setCloudError(t('errors.cloudSyncFailed'));
    }
  };

  return (
    <div className="modal-backdrop">
      <div 
        className="glass-panel profile-modal-panel"
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '2.2rem',
          position: 'relative',
          borderRadius: '1.75rem',
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(240, 249, 255, 0.88) 40%, rgba(255, 255, 255, 0.92) 100%)',
          border: '2px solid #ffffff',
          boxShadow: 'inset 0 2px 3px 0 #ffffff, inset 0 -2px 3px 0 rgba(255, 255, 255, 0.5), inset 2px 0 3px rgba(255,255,255,0.8), inset -2px 0 3px rgba(255,255,255,0.8), 0 25px 60px -10px rgba(0, 0, 0, 0.18), 0 0 30px rgba(255, 255, 255, 0.5)',
          backdropFilter: 'blur(36px) saturate(190%)',
          WebkitBackdropFilter: 'blur(36px) saturate(190%)',
          color: '#090d16'
        }}
      >
        <button
          onClick={onClose}
          className="profile-modal-close-btn"
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.75)',
            border: '1.5px solid #ffffff',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#090d16',
            boxShadow: 'inset 0 1px 2px #fff, 0 2px 8px rgba(0,0,0,0.06)',
            transition: 'all 0.2s ease'
          }}
          title="Close profile"
        >
          <X size={18} />
        </button>

        {/* Profile Avatar Header with Upload Capability */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src={avatar} 
              alt="Avatar" 
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                border: '2.5px solid #ffffff',
                objectFit: 'cover',
                boxShadow: '0 4px 16px rgba(2, 132, 199, 0.35), inset 0 0 0 1px rgba(0,0,0,0.1)'
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                border: '1.8px solid #ffffff',
                borderRadius: '50%',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.4)'
              }}
              title="Upload new profile photo"
            >
              <Camera size={13} color="#fff" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              style={{ display: 'none' }} 
            />
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#090d16', letterSpacing: '-0.02em' }}>
              {nickname || name}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 600 }}>
              {email || (currentUser.isGuest ? (t('profile.guestMode') || 'Guest Mode') : '')}
            </p>
            
            {/* Quick avatar preset picker */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700 }}>{t('profile.presets')}</span>
              {PRESET_AVATARS.map((pr, i) => (
                <img
                  key={i}
                  src={pr}
                  alt={`preset-${i}`}
                  onClick={() => setAvatar(pr)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    border: avatar === pr ? '2px solid #0284c7' : '1.5px solid rgba(255, 255, 255, 0.95)',
                    boxShadow: avatar === pr ? '0 0 10px rgba(2, 132, 199, 0.5)' : '0 1px 3px rgba(0,0,0,0.1)',
                    objectFit: 'cover',
                    transition: 'all 0.2s'
                  }}
                />
              ))}
            </div>

            {/* Current Plan Badge & Upgrade Action */}
            <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                padding: '0.22rem 0.65rem',
                borderRadius: '9999px',
                background: currentUser.plan === 'pro' 
                  ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(168, 85, 247, 0.2))'
                  : currentUser.plan === 'plus'
                  ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(99, 102, 241, 0.2))'
                  : 'rgba(255, 255, 255, 0.65)',
                color: currentUser.plan === 'pro' ? '#9333ea' : currentUser.plan === 'plus' ? '#0284c7' : '#090d16',
                border: currentUser.plan === 'pro' ? '1.5px solid #d946ef' : currentUser.plan === 'plus' ? '1.5px solid #38bdf8' : '1.5px solid #ffffff',
                boxShadow: 'inset 0 1px 1.5px #ffffff, 0 2px 6px rgba(0,0,0,0.05)'
              }}>
                {currentUser.plan === 'pro' 
                  ? (isModalUzbek ? t('profile.proMastery') : '👑 Pro Mastery') 
                  : currentUser.plan === 'plus' 
                  ? (isModalUzbek ? t('profile.plusAccelerator') : '✨ Plus Accelerator') 
                  : (isModalUzbek ? t('profile.freeStarter') : '🌱 Free Starter')}
              </span>

              {onOpenPlans && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPlans();
                  }}
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: '#0284c7',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  {currentUser.plan === 'pro' ? t('profile.managePlan') : t('profile.upgradePlan')}
                </button>
              )}
            </div>

            {/* Quick Admin Tier Bypass in Profile */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.45rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 800 }}>{t('profile.bypassTitle')}</span>
              {['free', 'plus', 'pro'].map((pId) => {
                const isCurrent = (currentUser.plan || 'free') === pId;
                return (
                  <button
                    key={pId}
                    type="button"
                    onClick={async () => {
                      try {
                        await fetch('/api/billing/admin-bypass', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            planId: pId,
                            uid: currentUser.uid || currentUser.id || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('cishya_auth_user') || '{}').uid : null) || 'guest_admin',
                          }),
                        });
                        if (onUpdateUser) {
                          onUpdateUser({ ...currentUser, plan: pId });
                        }
                        setSavedSuccess(true);
                        setTimeout(() => setSavedSuccess(false), 2000);
                      } catch (err) {
                        console.warn('Admin bypass error:', err);
                        if (onUpdateUser) {
                          onUpdateUser({ ...currentUser, plan: pId });
                        }
                      }
                    }}
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '9999px',
                      border: isCurrent ? '1.5px solid #0284c7' : '1px solid rgba(0,0,0,0.1)',
                      background: isCurrent ? '#0284c7' : 'rgba(255,255,255,0.7)',
                      color: isCurrent ? '#fff' : '#475569',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title={`Admin switch to ${pId.toUpperCase()}`}
                  >
                    {pId === 'free' ? 'Free' : pId === 'plus' ? 'Plus' : 'Pro'} {isCurrent ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Guest Banner if not signed in */}
        {currentUser.isGuest && onOpenAuth && (
          <div style={{
            marginBottom: '1.25rem',
            padding: '0.75rem 1rem',
            borderRadius: '1rem',
            background: 'rgba(2, 132, 199, 0.08)',
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 600 }}>
              {t('profile.guestBanner')}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              style={{
                background: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
                color: '#ffffff',
                border: 'none',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
                fontWeight: 800,
                fontSize: '0.75rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.35)'
              }}
            >
              {t('profile.guestAction')}
            </button>
          </div>
        )}

        {savedSuccess && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            marginBottom: '1rem',
            borderRadius: '0.75rem',
            background: 'rgba(5, 150, 105, 0.15)',
            border: '1.5px solid #059669',
            color: '#065f46',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            <Check size={16} />
            <span>{t('profile.updatedSuccess')}</span>
          </div>
        )}

        {cloudError && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            marginBottom: '1rem',
            borderRadius: '0.75rem',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1.5px solid #ef4444',
            color: '#b91c1c',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={16} />
            <span>{cloudError}</span>
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Language / Til Selector */}
          <div>
            <label className="profile-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem', fontWeight: 800, color: '#090d16', marginBottom: '0.45rem' }}>
              <Languages size={16} color="#0284c7" />
              <span>{t('profile.languageTitle')}</span>
            </label>

            {/* IELTS Scope Boundary Explanation */}
            <div style={{
              padding: '0.65rem 0.85rem',
              borderRadius: '0.75rem',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1.5px solid rgba(56, 189, 248, 0.35)',
              fontSize: '0.78rem',
              color: '#0369a1',
              fontWeight: 600,
              lineHeight: 1.45,
              marginBottom: '0.65rem'
            }}>
              {t('profile.languageNotice')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              {[
                { code: 'en', label: 'English — en', flag: '🇬🇧' },
                { code: 'uz', label: 'O‘zbekcha — uz', flag: '🇺🇿' }
              ].map((lang) => {
                const isSelected = currentLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`profile-theme-card ${isSelected ? 'selected' : ''}`}
                    style={{
                      padding: '0.75rem 0.85rem',
                      borderRadius: '0.85rem',
                      border: isSelected ? '2px solid #0284c7' : '1.5px solid rgba(255, 255, 255, 0.85)',
                      background: isSelected 
                        ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(224, 242, 254, 0.9))' 
                        : 'rgba(255, 255, 255, 0.55)',
                      boxShadow: isSelected 
                        ? '0 4px 16px rgba(2, 132, 199, 0.25), inset 0 1px 2px #fff' 
                        : 'inset 0 1px 1.5px #ffffff, 0 2px 6px rgba(0, 0, 0, 0.04)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.1rem' }}>{lang.flag}</span>
                      <span style={{ fontSize: '0.82rem', color: isSelected ? '#0284c7' : '#090d16', fontWeight: isSelected ? 800 : 700 }}>
                        {lang.label}
                      </span>
                    </div>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? '1.5px solid #0284c7' : '1.5px solid rgba(0,0,0,0.25)',
                      background: isSelected ? '#0284c7' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {isSelected && <Check size={11} color="#ffffff" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <label className="profile-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.86rem', fontWeight: 800, color: '#090d16', marginBottom: '0.65rem' }}>
              <Palette size={16} color="#0284c7" />
              <span>{t('profile.themeTitle')}</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: '0.5rem' }}>
              {themes.map((th) => {
                const isSelected = currentTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => onThemeChange(th.id)}
                    className={`profile-theme-card ${isSelected ? 'selected' : ''}`}
                    style={{
                      padding: '0.6rem 0.5rem',
                      borderRadius: '0.85rem',
                      border: isSelected ? '2px solid #0284c7' : '1.5px solid rgba(255, 255, 255, 0.85)',
                      background: isSelected 
                        ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(224, 242, 254, 0.9))' 
                        : 'rgba(255, 255, 255, 0.55)',
                      boxShadow: isSelected 
                        ? '0 4px 16px rgba(2, 132, 199, 0.25), inset 0 1px 2px #fff' 
                        : 'inset 0 1px 1.5px #ffffff, 0 2px 6px rgba(0, 0, 0, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.4rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  >
                    <div style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: th.preview,
                      border: '1.5px solid #ffffff',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                    }} />
                    <span className="profile-theme-label" style={{ fontSize: '0.72rem', color: isSelected ? '#0284c7' : '#090d16', fontWeight: isSelected ? 800 : 700, textAlign: 'center', wordBreak: 'break-word', lineHeight: 1.2 }}>
                      {isModalUzbek ? (th.labelUz || th.label) : th.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Test Date Settings */}
          <div className="profile-divider" style={{ borderTop: '1.5px solid rgba(255, 255, 255, 0.7)', paddingTop: '1.1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="profile-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 800, color: '#090d16' }}>
                <Calendar size={15} color="#e11d48" />
                <span>{t('profile.testDateTitle')}</span>
              </label>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', color: '#0284c7' }}>
                <input 
                  type="checkbox" 
                  checked={hasExamDate} 
                  onChange={(e) => setHasExamDate(e.target.checked)} 
                />
                <span>{hasExamDate ? t('profile.dateBooked') : t('profile.notBookedYet')}</span>
              </label>
            </div>

            {hasExamDate ? (
              <div>
                <input
                  type="date"
                  className="glass-input"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  required={hasExamDate}
                  style={{
                    background: 'rgba(255, 255, 255, 0.85)',
                    border: '1.5px solid #ffffff',
                    color: '#090d16',
                    fontWeight: 700,
                    boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.06)'
                  }}
                />
              </div>
            ) : (
              <div style={{ padding: '0.65rem 0.85rem', borderRadius: '0.75rem', background: 'rgba(251, 191, 36, 0.15)', border: '1.5px solid rgba(245, 158, 11, 0.45)', fontSize: '0.78rem', color: '#92400e', fontWeight: 600 }}>
                {t('profile.dateNotSetNotice')}
              </div>
            )}
          </div>

          {/* Target Score & Weak Points */}
          <div className="profile-divider" style={{ borderTop: '1.5px solid rgba(255, 255, 255, 0.7)', paddingTop: '1.1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="profile-section-title" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#090d16', marginBottom: '0.35rem' }}>
                {t('profile.targetScoreTitle')}
              </label>
              <select
                className="glass-input"
                value={targetScore}
                onChange={(e) => setTargetScore(e.target.value)}
                style={{
                  background: 'rgba(255, 255, 255, 0.85)',
                  border: '1.5px solid #ffffff',
                  color: '#090d16',
                  fontWeight: 800,
                  boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.06)'
                }}
              >
                <option value="7.0">Band 7.0 ({isModalUzbek ? 'Yaxshi daraja' : 'Good User'})</option>
                <option value="7.5">Band 7.5 ({isModalUzbek ? 'Ilg‘or daraja' : 'Advanced User'})</option>
                <option value="8.0">Band 8.0 ({isModalUzbek ? 'Juda yaxshi daraja' : 'Very Good User'})</option>
                <option value="8.5">Band 8.5 ({isModalUzbek ? 'Ekspert daraja' : 'Expert User'})</option>
                <option value="9.0">Band 9.0 ({isModalUzbek ? 'Oliy mahorat' : 'Native Mastery'})</option>
              </select>
            </div>

            <div>
              <label className="profile-section-title" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#090d16', marginBottom: '0.45rem' }}>
                {t('profile.weakPointsTitle')}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem' }}>
                {WEAK_POINTS_LIST.map((wp) => {
                  const isChecked = weakPoints.includes(wp.id);
                  const labelText = isModalUzbek ? (wp.labelUz || wp.label) : wp.label;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => toggleWeakPoint(wp.id)}
                      className={`profile-weak-point-btn ${isChecked ? 'selected' : ''}`}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '0.75rem',
                        border: isChecked ? '1.5px solid #0284c7' : '1.5px solid rgba(255, 255, 255, 0.85)',
                        background: isChecked 
                          ? 'linear-gradient(135deg, rgba(224, 242, 254, 0.95), rgba(186, 230, 253, 0.85))' 
                          : 'rgba(255, 255, 255, 0.55)',
                        color: isChecked ? '#0369a1' : '#1e293b',
                        fontWeight: isChecked ? 800 : 600,
                        fontSize: '0.74rem',
                        lineHeight: 1.3,
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        minHeight: '44px',
                        boxShadow: isChecked 
                          ? '0 2px 10px rgba(2, 132, 199, 0.18), inset 0 1px 1.5px #fff' 
                          : 'inset 0 1px 1.5px #ffffff, 0 1px 3px rgba(0,0,0,0.03)',
                        transition: 'all 0.18s ease'
                      }}
                    >
                      <div style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '4px',
                        border: isChecked ? '1.5px solid #0284c7' : '1.5px solid rgba(0, 0, 0, 0.25)',
                        background: isChecked ? '#0284c7' : 'rgba(255, 255, 255, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {isChecked && <Check size={10} color="#ffffff" />}
                      </div>
                      <span style={{ wordBreak: 'break-word' }}>{labelText}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Account Identity & Security */}
          <div className="profile-divider" style={{ borderTop: '1.5px solid rgba(255, 255, 255, 0.7)', paddingTop: '1.1rem' }}>
            <h4 className="profile-section-title" style={{ fontSize: '0.86rem', fontWeight: 800, marginBottom: '0.75rem', color: '#090d16', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Shield size={16} color="#0284c7" />
              <span>{t('profile.accountTitle')}</span>
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: '#475569', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {t('profile.preferredName')}
                </label>
                <input
                  type="text"
                  className="glass-input"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  required
                  style={{
                    background: 'rgba(255, 255, 255, 0.85)',
                    border: '1.5px solid #ffffff',
                    color: '#090d16',
                    fontWeight: 700,
                    boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.06)'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: '#475569', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {t('profile.emailAddress')}
                </label>
                <input
                  type="email"
                  className="glass-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={currentUser.authMethod === 'google'}
                  style={{
                    background: 'rgba(255, 255, 255, 0.85)',
                    border: '1.5px solid #ffffff',
                    color: '#090d16',
                    fontWeight: 700,
                    boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.06)'
                  }}
                />
              </div>
            </div>

            {/* Authentication Provider Details & Password Reset Action */}
            <div style={{
              marginTop: '0.85rem',
              padding: '0.85rem',
              borderRadius: '0.85rem',
              background: 'rgba(255, 255, 255, 0.65)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#1e293b' }}>
                  {currentUser.authMethod === 'google' ? t('profile.googleConnected') : (currentUser.isGuest ? t('profile.guestAccess') : t('profile.emailAccount'))}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  {currentUser.authMethod === 'google' 
                    ? t('profile.googleSecurity') 
                    : (currentUser.isGuest ? t('profile.guestNotice') : t('profile.emailSecurity'))}
                </div>
              </div>

              {currentUser.authMethod === 'email' && email && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '0.65rem',
                    background: 'rgba(2, 132, 199, 0.1)',
                    border: '1px solid #0284c7',
                    color: '#0284c7',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <KeyRound size={13} />
                  <span>{t('profile.sendResetLink')}</span>
                </button>
              )}
            </div>

            {resetSent && (
              <div style={{ marginTop: '0.5rem', color: '#059669', fontSize: '0.75rem', fontWeight: 700 }}>
                {t('profile.resetSent')}
              </div>
            )}
            {resetError && (
              <div style={{ marginTop: '0.5rem', color: '#dc2626', fontSize: '0.75rem', fontWeight: 700 }}>
                {resetError}
              </div>
            )}
          </div>

            {/* Restart Interactive Navigation Tour */}
            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('cishya-restart-welcome-tour'));
                }, 60);
              }}
              className="glass-button"
              style={{
                width: '100%',
                padding: '0.72rem 1rem',
                borderRadius: '0.85rem',
                background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.85) 0%, rgba(186, 230, 253, 0.7) 100%)',
                color: '#0369a1',
                border: '1.2px solid rgba(56, 189, 248, 0.45)',
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                marginBottom: '0.25rem',
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.12)'
              }}
            >
              <Compass size={15} color="#0284c7" />
              <span>{isModalUzbek ? 'Platforma bilan tanishuv sayohatini boshlash' : 'Start interactive platform tour'}</span>
            </button>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              className="glass-button"
              style={{
                flex: '1 1 200px',
                padding: '0.85rem',
                borderRadius: '0.85rem',
                background: 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%)',
                color: '#ffffff',
                border: '1.5px solid #ffffff',
                fontWeight: 800,
                fontSize: '0.88rem',
                boxShadow: '0 4px 16px rgba(2, 132, 199, 0.4), inset 0 1.5px 2px rgba(255,255,255,0.4)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem'
              }}
            >
              <Save size={16} />
              <span>{t('profile.saveButton')}</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="glass-button"
              style={{
                padding: '0.85rem 1.35rem',
                borderRadius: '0.85rem',
                background: 'linear-gradient(135deg, rgba(254, 226, 226, 0.95), rgba(254, 202, 202, 0.85))',
                color: '#dc2626',
                border: '1.5px solid rgba(239, 68, 68, 0.35)',
                fontWeight: 800,
                fontSize: '0.88rem',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.15)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem'
              }}
            >
              <LogOut size={16} />
              <span>{t('profile.logoutButton')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
