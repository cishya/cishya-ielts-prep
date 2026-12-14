/**
 * src/components/CrossSkillPlanCard.jsx
 *
 * Stage 5: Cishya Cross-Skill Diagnostic Intelligence & Unified Study Plan Component
 * - Surfaces verified evidence-grounded recommendations across all 4 skills
 * - Displays 4-Skill Mock Exam Bundle Status with official IELTS overall band rounding
 * - Direct navigation to targeted published practice drills
 * Styled with native Cishya luxury optical glass design language.
 */

import React from 'react';
import {
  Brain,
  Award,
  Sparkles,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import { useCrossSkillIntelligence } from '../hooks/useCrossSkillIntelligence';
import { useTranslation } from '../context/LanguageContext';

export default function CrossSkillPlanCard({
  user = null,
  onNavigateSkill, // (skillTab, contentSetId) => void
}) {
  const { t, isUzbek } = useTranslation();
  const { prioritizedActions, bundleScore, isLoading, refreshIntelligence } = useCrossSkillIntelligence(user);

  const getSkillIcon = (skill) => {
    switch (skill) {
      case 'reading': return <BookOpen size={16} color="#06b6d4" />;
      case 'listening': return <Headphones size={16} color="#a855f7" />;
      case 'writing': return <PenTool size={16} color="#10b981" />;
      case 'speaking': return <Mic size={16} color="#f43f5e" />;
      default: return <Brain size={16} color="#38bdf8" />;
    }
  };

  const getSkillColor = (skill) => {
    switch (skill) {
      case 'reading': return '#06b6d4';
      case 'listening': return '#a855f7';
      case 'writing': return '#10b981';
      case 'speaking': return '#f43f5e';
      default: return '#38bdf8';
    }
  };

  const skillsData = [
    { id: 'listening', label: isUzbek ? 'Listening (Tinglash)' : 'Listening', score: bundleScore?.skills?.listening, icon: Headphones, color: '#a855f7' },
    { id: 'reading', label: isUzbek ? 'Reading (O‘qish)' : 'Reading', score: bundleScore?.skills?.reading, icon: BookOpen, color: '#06b6d4' },
    { id: 'writing', label: isUzbek ? 'Writing (Yozish)' : 'Writing', score: bundleScore?.skills?.writing, icon: PenTool, color: '#10b981' },
    { id: 'speaking', label: isUzbek ? 'Speaking (Nutq)' : 'Speaking', score: bundleScore?.skills?.speaking, icon: Mic, color: '#f43f5e' },
  ];

  const completedSkillsCount = skillsData.filter((s) => s.score !== null && s.score !== undefined).length;

  return (
    <div
      style={{
        borderRadius: '24px',
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(20px)',
        border: '1.5px solid rgba(56, 189, 248, 0.22)',
        padding: '1.75rem',
        boxShadow: '0 0 40px rgba(56, 189, 248, 0.06), 0 20px 50px rgba(0, 0, 0, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        color: '#ffffff',
        marginBottom: '2rem',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '14px',
              background: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Brain size={22} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#38bdf8',
                }}
              >
                {isUzbek ? 'Cishya Intellekt Tizimi' : 'Cishya Intelligence Engine'}
              </span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  color: '#38bdf8',
                }}
              >
                {isUzbek ? '5-bosqich faol' : 'Stage 5 Active'}
              </span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '2px 0 0 0' }}>
              {isUzbek ? 'Ko‘p Ko‘nikmali Diagnostik Reja va 4 Ko‘nikmali Mock Holati' : 'Cross-Skill Diagnostic Plan & Full 4-Skill Mock Status'}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshIntelligence}
          disabled={isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#94a3b8',
            fontSize: '0.76rem',
            fontWeight: 600,
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={13} style={{ animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
          <span>{isUzbek ? 'Tahlilni yangilash' : 'Refresh Intelligence'}</span>
        </button>
      </div>

      {/* 4-Skill Mock Exam Bundle Overview Card */}
      <div
        style={{
          borderRadius: '20px',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700 }}>
              {isUzbek ? 'Rasmiy 4 Ko‘nikmali Mock Imtihon Simulyatsiyasi' : 'Official 4-Skill Mock Exam Simulation'}
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
              {isUzbek 
                ? (bundleScore?.isComplete ? 'To‘liq Mock Imtihon Profili' : 'Ko‘p ko‘nikmali mashq tayyorgarligi')
                : (bundleScore?.isComplete ? 'Complete Full Mock Exam Profile' : 'Multi-Skill Practice Readiness')}
            </div>
          </div>

          {/* Overall Band or Completion Badge */}
          {bundleScore?.isComplete ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 1.25rem',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)',
                border: '1.5px solid rgba(16, 185, 129, 0.4)',
              }}
            >
              <Award size={24} color="#34d399" />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#a7f3d0', fontWeight: 700, textTransform: 'uppercase' }}>
                  {isUzbek ? 'Umumiy Mock Bali' : 'Overall Practice Band'}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#ffffff', lineHeight: 1 }}>
                  Band {Number(bundleScore.overallBand).toFixed(1)}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '12px',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                fontSize: '0.78rem',
                color: '#fbbf24',
                fontWeight: 600,
              }}
            >
              {isUzbek ? `4 ko‘nikmadan ${completedSkillsCount} tasi bajarildi` : `${completedSkillsCount} of 4 skills completed`}
            </div>
          )}
        </div>

        {/* 4 Skill Quadrants */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem',
          }}
        >
          {skillsData.map((item) => {
            const Icon = item.icon;
            const hasScore = item.score !== null && item.score !== undefined;

            return (
              <div
                key={item.id}
                style={{
                  padding: '1rem',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      background: `rgba(${item.color === '#06b6d4' ? '6,182,212' : item.color === '#a855f7' ? '168,85,247' : item.color === '#10b981' ? '16,185,129' : '244,63,94'}, 0.15)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={18} color={item.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#f1f5f9' }}>{item.label}</div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      {hasScore ? (isUzbek ? 'Baholangan' : 'Assessed') : (isUzbek ? 'Bajarilmagan' : 'Not completed')}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      color: hasScore ? item.color : '#475569',
                    }}
                  >
                    {hasScore ? Number(item.score).toFixed(1) : '—'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Rounding Explanation or Guidance */}
        {bundleScore?.isComplete ? (
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', fontStyle: 'italic', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '0.65rem' }}>
            ℹ️ {bundleScore.roundingExplanation}
          </div>
        ) : (
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '0.65rem' }}>
            {isUzbek 
              ? '💡 Birlashtirilgan rasmiy IELTS umumiy ballingizni hisoblash uchun to‘rttala modul bo‘yicha mashqlarni bajaring.'
              : '💡 To compute your official combined IELTS Overall Band, complete practice papers in each of the four modules.'}
          </div>
        )}
      </div>

      {/* Cross-Skill Prioritized Action Plan */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3
            style={{
              fontSize: '0.92rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#38bdf8',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <TrendingUp size={16} color="#38bdf8" />
            {isUzbek ? 'Balingizni oshirish uchun 3 ta ustuvor yo‘nalish' : 'Top 3 Actionable Priorities to Lift Your Score'}
          </h3>
          <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
            {isUzbek ? 'Tasdiqlangan amaliy kuzatuvlar asosida' : 'Derived from verified observations'}
          </span>
        </div>

        {prioritizedActions.length === 0 ? (
          <div
            style={{
              padding: '1.5rem',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              textAlign: 'center',
              color: '#94a3b8',
              fontSize: '0.85rem',
            }}
          >
            {isUzbek 
              ? 'Moslashtirilgan AI tavsiyalarini shakllantirish uchun Reading, Listening, Writing yoki Speaking bo‘yicha birinchi mashqingizni bajaring.'
              : 'Take your first Reading, Listening, Writing, or Speaking mock to generate customized AI recommendations.'}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1rem',
            }}
          >
            {prioritizedActions.map((action, idx) => {
              const skillColor = getSkillColor(action.skill);

              return (
                <div
                  key={action.id || idx}
                  style={{
                    borderRadius: '18px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '3px 9px',
                          borderRadius: '8px',
                          background: `rgba(${skillColor === '#06b6d4' ? '6,182,212' : skillColor === '#a855f7' ? '168,85,247' : skillColor === '#10b981' ? '16,185,129' : '244,63,94'}, 0.15)`,
                          border: `1px solid rgba(${skillColor === '#06b6d4' ? '6,182,212' : skillColor === '#a855f7' ? '168,85,247' : skillColor === '#10b981' ? '16,185,129' : '244,63,94'}, 0.35)`,
                          color: skillColor,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}
                      >
                        {getSkillIcon(action.skill)}
                        {action.skill}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Clock size={12} />
                        ~{action.estimatedMinutes}m
                      </span>
                    </div>

                    <h4
                      style={{
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        color: '#f8fafc',
                        margin: 0,
                        lineHeight: 1.35,
                      }}
                    >
                      {action.title}
                    </h4>

                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: '#cbd5e1',
                        lineHeight: 1.5,
                        margin: 0,
                      }}
                    >
                      {action.reason}
                    </p>

                    {action.hypothesisOnly && (
                      <div
                        style={{
                          fontSize: '0.7rem',
                          color: '#fbbf24',
                          background: 'rgba(245, 158, 11, 0.1)',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          width: 'fit-content',
                          border: '1px solid rgba(245, 158, 11, 0.2)',
                        }}
                      >
                        {isUzbek ? '⚠️ Dastlabki taxmin · Aniq mashq orqali tekshiring' : '⚠️ Preliminary hypothesis · Verify with targeted drill'}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateSkill && action.navTarget?.tab) {
                        onNavigateSkill(action.navTarget.tab, action.targetContentSetId);
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '0.6rem 1rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{isUzbek ? 'Tavsiya etilgan mashqni boshlash' : 'Start Recommended Drill'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
