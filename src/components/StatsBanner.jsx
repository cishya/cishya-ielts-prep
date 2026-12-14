import React from 'react';
import { 
  Calendar, 
  Flame, 
  Award, 
  Zap, 
  ArrowRight, 
  Target, 
  Sparkles, 
  Bot, 
  TrendingUp,
  Clock
} from 'lucide-react';
import AiPartnerTrackingIcon from './AiPartnerTrackingIcon';
import { useTranslation } from '../context/LanguageContext';

export default function StatsBanner({ 
  user, 
  practiceStats, 
  onQuickLaunchStudio, 
  onOpenProfile, 
  onOpenAIPartner 
}) {
  const { t, isUzbek } = useTranslation();

  const calculateDaysLeft = () => {
    if (!user?.examDate) return null;
    const exam = new Date(user.examDate);
    const now = new Date();
    const diffTime = exam - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysLeft = calculateDaysLeft();
  const totalSessions = practiceStats?.totalPracticed || 0;
  const rawBand = practiceStats?.latestBand;
  const hasBaseline = totalSessions > 0 && rawBand != null && rawBand !== '' && rawBand !== '—';
  const latestScore = hasBaseline ? String(rawBand) : null;
  const targetBand = user?.targetScore || '7.5';

  // Calculate readiness percentage (honest 0% baseline until user conducts practice)
  const baseTarget = parseFloat(targetBand) || 7.5;
  const currentEst = hasBaseline ? (parseFloat(latestScore) || 0) : 0;
  const drillFactor = Math.min((totalSessions / 15) * 30, 30);
  const scoreFactor = hasBaseline ? Math.min((currentEst / baseTarget) * 70, 70) : 0;
  const readinessPercent = hasBaseline ? Math.min(Math.round(drillFactor + scoreFactor), 100) : 0;

  const candidateName = user?.nickname || user?.name || 'Cishya';

  return (
    <div className="container-max" style={{ paddingTop: '1.25rem' }}>
      <div 
        className="glass-panel stats-cockpit-banner" 
        style={{
          padding: '1.5rem',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(20, 24, 52, 0.75) 50%, rgba(15, 23, 42, 0.9) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.22)',
          boxShadow: '0 12px 35px -10px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '1.5rem'
        }}
      >
        {/* Subtle Ambient Radial Backdrops */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-50px',
          left: '10%',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }} />

        {/* Content Container */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          
          {/* Top Row: Candidate Header & CTAs */}
          <div 
            className="stats-banner-top-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem',
              marginBottom: '1.5rem',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            {/* Candidate Identity */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div 
                onClick={onOpenProfile}
                style={{ 
                  position: 'relative', 
                  width: '52px', 
                  height: '52px', 
                  borderRadius: '50%', 
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.35)'
                }}
                title="Open Profile Settings"
              >
                <img 
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'} 
                  alt="Candidate" 
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid var(--accent-cyan)'
                  }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: '1px',
                  right: '1px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#34d399',
                  border: '2px solid #0f172a',
                  boxShadow: '0 0 8px #34d399'
                }} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', color: '#ffffff', opacity: 0.85, fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)' }}>
                    {t('stats.welcomeBack')}
                  </span>
                  <span style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: 900, 
                    color: '#ffffff',
                    fontFamily: "'Outfit', sans-serif",
                    letterSpacing: '-0.01em',
                    textShadow: '0 1px 3px rgba(0, 0, 0, 0.7)'
                  }}>
                    {candidateName}
                  </span>
                  <span className="glass-badge" style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: 'var(--accent-cyan)',
                    background: 'rgba(56, 189, 248, 0.14)',
                    borderColor: 'rgba(56, 189, 248, 0.4)',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                  }}>
                    {isUzbek ? `Band ${targetBand}+ Maqsad` : `Band ${targetBand}+ Target`}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#ffffff', opacity: 0.9, marginTop: '0.2rem', fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)' }}>
                  {t('stats.cockpitSubtitle')}
                </div>
              </div>
            </div>

            {/* Quick Action CTAs */}
            <div className="stats-banner-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={onOpenAIPartner}
                className="glass-button"
                style={{
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.825rem',
                  fontWeight: 800,
                  borderRadius: '9999px',
                  border: '1.5px solid var(--accent-cyan)',
                  background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(129, 140, 248, 0.25))',
                  color: '#ffffff',
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                title="Adaptive AI Partner — Coming Soon"
              >
                <AiPartnerTrackingIcon size={22} color="var(--accent-cyan)" />
                <span style={{ color: '#ffffff', textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)' }}>
                  {isUzbek ? '⚡ AI Hamroh (Tez kunda)' : '⚡ AI Partner (Soon)'}
                </span>
              </button>

              <button
                onClick={onQuickLaunchStudio}
                className="glass-button glass-button-primary"
                style={{
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.825rem',
                  fontWeight: 800,
                  borderRadius: '9999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer'
                }}
              >
                <span>{t('stats.fullMockBtn')}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Bottom Row: 4 Rich, Symmetrical Glass Metric Tiles (Fills 100% of Width) */}
          <div 
            className="stats-tiles-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1rem',
              width: '100%'
            }}
          >
            {/* Tile 1: Exam Countdown */}
            <div 
              onClick={daysLeft === null ? onOpenProfile : undefined}
              className="stat-metric-card"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '1.15rem',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                cursor: daysLeft === null ? 'pointer' : 'default',
                minHeight: '100px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '0.6rem',
                  background: daysLeft !== null ? 'rgba(244, 63, 94, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                  border: daysLeft !== null ? '1px solid rgba(244, 63, 94, 0.35)' : '1px solid rgba(251, 191, 36, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Calendar size={17} color={daysLeft !== null ? "#fb7185" : "#fbbf24"} />
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 800, 
                  color: daysLeft !== null ? '#fda4af' : '#fde047',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)'
                }}>
                  {daysLeft !== null 
                    ? (isUzbek ? 'Ortga hisob' : 'Countdown') 
                    : (isUzbek ? 'Amal talab qilinadi' : 'Action Required')}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.15, fontFamily: "'Outfit', sans-serif", textShadow: '0 1px 3px rgba(0, 0, 0, 0.7)' }}>
                  {daysLeft !== null 
                    ? (isUzbek ? `${daysLeft} kun qoldi` : `${daysLeft} Days Left`) 
                    : (isUzbek ? 'Sana belgilanmagan' : 'Date Not Set')}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#ffffff', opacity: 0.9, marginTop: '0.25rem', fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}>
                  {daysLeft !== null 
                    ? (isUzbek ? `Maqsad: ${user?.examDate}` : `Target: ${user?.examDate}`) 
                    : (isUzbek ? 'Sana belgilash uchun bosing' : 'Tap here to set target date')}
                </div>
              </div>
            </div>

            {/* Tile 2: Drills Completed */}
            <div 
              className="stat-metric-card"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '1.15rem',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                minHeight: '100px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '0.6rem',
                  background: 'rgba(52, 211, 153, 0.15)',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Flame size={17} color="#34d399" />
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 800, 
                  color: '#6ee7b7',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)'
                }}>
                  {isUzbek ? 'Mashqlar sur‘ati' : 'Drill Momentum'}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.15, fontFamily: "'Outfit', sans-serif", textShadow: '0 1px 3px rgba(0, 0, 0, 0.7)' }}>
                  {isUzbek ? `${totalSessions} ta mashq bajarildi` : `${totalSessions} Drills Done`}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#ffffff', opacity: 0.9, marginTop: '0.25rem', fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}>
                  {isUzbek ? 'Yozib olingan mavzular' : 'Topics Practiced & Recorded'}
                </div>
              </div>
            </div>

            {/* Tile 3: Band Assessment */}
            <div 
              className="stat-metric-card"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '1.15rem',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                minHeight: '100px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '0.6rem',
                  background: 'rgba(192, 132, 252, 0.15)',
                  border: '1px solid rgba(192, 132, 252, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Award size={17} color="#c084fc" />
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 800, 
                  color: '#d8b4fe',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)'
                }}>
                  {isUzbek ? 'Amaldagi daraja' : 'Current Level'}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.15, fontFamily: "'Outfit', sans-serif", textShadow: hasBaseline ? '0 1px 3px rgba(0, 0, 0, 0.7), 0 0 14px rgba(192, 132, 252, 0.6)' : '0 1px 3px rgba(0, 0, 0, 0.7)' }}>
                  {hasBaseline ? `Band ${latestScore}` : 'Band —'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#ffffff', opacity: 0.9, marginTop: '0.25rem', fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}>
                  {hasBaseline 
                    ? (isUzbek ? 'Rasmiy 4 mezon standarti' : 'Official 4-Criteria Standard') 
                    : (isUzbek ? 'Boshlang‘ich daraja kutilmoqda · 1-mashqni bajaring' : 'Baseline Pending · Complete 1st Drill')}
                </div>
              </div>
            </div>

            {/* Tile 4: Exam Readiness & Fluency Progress */}
            <div 
              className="stat-metric-card"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '1.15rem',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                minHeight: '100px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '0.6rem',
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Sparkles size={17} color="var(--accent-cyan)" />
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 800, 
                  color: 'var(--accent-cyan)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)'
                }}>
                  {isUzbek ? 'Tayyorgarlik' : 'Readiness'}
                </span>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.15, fontFamily: "'Outfit', sans-serif", textShadow: hasBaseline ? '0 1px 3px rgba(0, 0, 0, 0.7), 0 0 14px rgba(56, 189, 248, 0.6)' : '0 1px 3px rgba(0, 0, 0, 0.7)' }}>
                    {readinessPercent}%
                  </span>
                  <span style={{ fontSize: '0.74rem', color: '#ffffff', opacity: 0.95, fontWeight: 600, textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}>
                    {hasBaseline 
                      ? (isUzbek ? `Band ${targetBand}+ Maqsad` : `Band ${targetBand}+ Target`) 
                      : (isUzbek ? 'Hisoblash uchun diagnostika qiling' : 'Take Diagnostic to Calculate')}
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div style={{
                  width: '100%',
                  height: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '9999px',
                  marginTop: '0.45rem',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${readinessPercent}%`,
                    height: '100%',
                    background: 'var(--liquid-gradient)',
                    borderRadius: '9999px',
                    boxShadow: hasBaseline ? '0 0 10px rgba(56, 189, 248, 0.5)' : 'none',
                    transition: 'width 0.5s ease-out'
                  }} />
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Responsive Styles */}
      <style>{`
        .stat-metric-card:hover {
          background: rgba(255, 255, 255, 0.06) !important;
          border-color: rgba(56, 189, 248, 0.4) !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.35);
        }
        @media (max-width: 1024px) {
          .stats-tiles-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 640px) {
          .stats-tiles-grid {
            grid-template-columns: 1fr !important;
          }
          .stats-banner-top-row {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .stats-banner-actions {
            width: 100% !important;
          }
          .stats-banner-actions button {
            flex: 1 !important;
            justify-content: center !important;
          }
        }
      `}</style>
    </div>
  );
}
