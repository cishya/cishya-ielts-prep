import React from 'react';
import { CheckCircle2, Circle, ArrowRight, Flame, AlertTriangle, Calendar } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

function daysBetweenNow(examDate) {
  if (!examDate) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((new Date(examDate) - now) / 86400000));
}

export default function DailyPlanWidget({
  dailyPlan,
  streak,
  user,
  completedCount,
  totalCount,
  progressPct,
  onMarkDone,
  onNavigateTask,
  onOpenGrammarCoach,
  onOpenSurvival,
  onOpenConnectedSpeech,
  onOpenAIPartner,
  onOpenVocabTransformer
}) {
  const { t, isUzbek } = useTranslation();

  const phaseLabels = {
    foundation: { label: isUzbek ? t('home.foundationPhase') : 'Foundation Phase', color: 'var(--accent-cyan)' },
    intensive:  { label: isUzbek ? t('home.intensivePhase') : 'Intensive Phase',  color: 'var(--accent-amber)' },
    sprint:     { label: isUzbek ? t('home.sprintPhase') : 'Final Sprint',     color: 'var(--accent-rose)' }
  };

  if (!user?.onboardingDone || !dailyPlan?.tasks?.length) return null;

  const daysLeft = daysBetweenNow(user.examDate);
  const phaseInfo = phaseLabels[dailyPlan.phase] || phaseLabels.foundation;

  const handleGo = (task) => {
    if (task.nav?.tab)               onNavigateTask(task.nav.tab);
    else if (task.nav?.modal === 'grammar')    onOpenGrammarCoach?.();
    else if (task.nav?.modal === 'survival')   onOpenSurvival?.();
    else if (task.nav?.modal === 'connected')  onOpenConnectedSpeech?.();
    else if (task.nav?.modal === 'ai-partner') onOpenAIPartner?.();
    else if (task.nav?.modal === 'vocab')      onOpenVocabTransformer?.();
  };

  return (
    <div style={{ marginBottom: '2.5rem' }}>
      <div className="glass-panel" style={{
        borderRadius: '1.5rem',
        border: '1.5px solid rgba(56, 189, 248, 0.22)',
        overflow: 'hidden',
        boxShadow: '0 0 40px rgba(56,189,248,0.07), 0 20px 50px rgba(0,0,0,0.4)'
      }}>

        {/* Header Row */}
        <div style={{
          padding: '1.15rem 1.5rem',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.22) 100%)',
          borderBottom: '1.5px solid rgba(255, 255, 255, 0.65)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span className="glass-badge" style={{ color: phaseInfo.color, borderColor: phaseInfo.color, fontSize: '0.68rem', fontWeight: 700 }}>
              {phaseInfo.label}
            </span>
            {daysLeft !== null && (
              <span style={{ fontSize: '0.76rem', color: 'var(--text-sub)', display: 'flex', alignItems: 'center', gap: '0.28rem', fontWeight: 600 }}>
                <Calendar size={11} /> {isUzbek ? `Imtihongacha ${daysLeft} kun qoldi` : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} until exam`}
              </span>
            )}
            {user.targetScore && (
              <span style={{ fontSize: '0.76rem', color: '#0369a1', fontWeight: 700 }}>
                🎯 Band {user.targetScore}
              </span>
            )}
          </div>
          {streak?.count > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 700, color: '#ea580c' }}>
              <Flame size={14} color="#ea580c" /> {isUzbek ? `${streak.count} kunlik seriya` : `${streak.count}-day streak`}
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div style={{ padding: '1.15rem 1.5rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: "'Outfit',sans-serif" }}>
              {t('home.todaysMission')}
            </span>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: progressPct === 100 ? '#059669' : '#0284c7' }}>
              {isUzbek ? `${completedCount}/${totalCount} bajarildi · ${progressPct}%` : `${completedCount}/${totalCount} done · ${progressPct}%`}
            </span>
          </div>
          <div style={{ height: '5px', borderRadius: '9999px', background: 'rgba(0, 0, 0, 0.08)', marginBottom: '1.15rem', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '9999px', width: `${progressPct}%`,
              background: progressPct === 100
                ? 'linear-gradient(90deg, #10b981, #34d399)'
                : 'linear-gradient(90deg, #0284c7, #38bdf8)',
              transition: 'width 0.5s cubic-bezier(0.16,1,0.3,1)',
              boxShadow: progressPct === 100 ? '0 0 12px rgba(16, 185, 129, 0.4)' : '0 0 12px rgba(2, 132, 199, 0.4)'
            }} />
          </div>
        </div>

        {/* Task List */}
        <div style={{ padding: '0.4rem 0' }}>
          {dailyPlan.tasks.map((task, i) => (
            <div key={task.id} style={{
              display: 'flex', alignItems: 'center', gap: '0.8rem',
              padding: '0.65rem 1.5rem',
              borderBottom: i < dailyPlan.tasks.length - 1 ? '1px solid rgba(255, 255, 255, 0.35)' : 'none',
              background: task.done ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
              transition: 'background 0.2s ease'
            }}>
              {/* Checkbox */}
              <button
                onClick={() => !task.done && onMarkDone(task.id)}
                style={{ background: 'none', border: 'none', padding: 0, cursor: task.done ? 'default' : 'pointer', flexShrink: 0 }}>
                {task.done
                  ? <CheckCircle2 size={19} color="#059669" />
                  : <Circle size={19} color="var(--glass-border-strong)" />}
              </button>

              {/* Label + Badges */}
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: '0.83rem', fontWeight: 600,
                  color: task.done ? '#64748b' : 'var(--text-main)',
                  textDecoration: task.done ? 'line-through' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {task.label}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>{task.duration} {isUzbek ? 'daq' : 'min'}</span>
                {task.badge === 'weak' && !task.done && (
                  <span style={{
                    fontSize: '0.6rem', fontWeight: 700, padding: '0.12rem 0.4rem',
                    borderRadius: '9999px', background: 'rgba(251,191,36,0.1)',
                    border: '1px solid rgba(251,191,36,0.28)', color: '#fbbf24',
                    display: 'flex', alignItems: 'center', gap: '0.22rem'
                  }}>
                    <AlertTriangle size={8} /> {t('home.weakArea')}
                  </span>
                )}
                {task.badge === 'weekly' && !task.done && (
                  <span style={{
                    fontSize: '0.6rem', fontWeight: 700, padding: '0.12rem 0.4rem',
                    borderRadius: '9999px', background: 'rgba(56,189,248,0.09)',
                    border: '1px solid rgba(56,189,248,0.22)', color: 'var(--accent-cyan)',
                    display: 'flex', alignItems: 'center', gap: '0.22rem'
                  }}>
                    <Calendar size={8} /> {t('home.weekly')}
                  </span>
                )}
              </div>

              {/* Go Button */}
              {!task.done && (
                <button
                  onClick={() => handleGo(task)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.28rem',
                    padding: '0.32rem 0.7rem', borderRadius: '9999px',
                    background: 'rgba(56,189,248,0.11)', border: '1px solid rgba(56,189,248,0.28)',
                    color: 'var(--accent-cyan)', fontSize: '0.7rem', fontWeight: 700,
                    cursor: 'pointer', flexShrink: 0, transition: 'all 0.18s ease'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(56,189,248,0.22)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(56,189,248,0.11)'; }}
                >
                  {t('home.goButton')} <ArrowRight size={10} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Footer Row */}
        <div style={{
          padding: '0.85rem 1.5rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.45)',
          background: 'rgba(255, 255, 255, 0.2)',
          display: 'flex', alignItems: 'center', gap: '1.15rem', flexWrap: 'wrap'
        }}>
          {streak?.weeklyMocks && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.38rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: 600 }}>{t('home.weeklyMocks')}</span>
              {streak.weeklyMocks.map((done, i) => (
                <span key={i} style={{ color: done ? '#059669' : 'var(--glass-border-strong)', fontSize: '0.85rem' }}>
                  {done ? '●' : '○'}
                </span>
              ))}
            </div>
          )}
          {streak?.longestStreak > 0 && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {isUzbek ? `Eng yaxshi: ${streak.longestStreak} kun` : `Best: ${streak.longestStreak} days`}
            </span>
          )}
          <span style={{ fontSize: '0.72rem', color: phaseInfo.color, fontWeight: 700, marginLeft: 'auto' }}>
            {phaseInfo.label}
          </span>
        </div>
      </div>
    </div>
  );
}
