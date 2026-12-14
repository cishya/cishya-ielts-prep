import DailyPlanWidget from './DailyPlanWidget';
import CrossSkillPlanCard from './CrossSkillPlanCard';
import { 
  Award, 
  Bot, 
  Users,
  Lock,
  MessageSquare, 
  BookOpen, 
  Brain, 
  Mic, 
  Headphones, 
  BarChart3, 
  Bookmark, 
  ArrowRight, 
  Sparkles,
  Zap,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  Compass,
  Wand2,
  Clock,
  Printer,
  Flame,
  Waves,
  PenTool
} from 'lucide-react';
import AiPartnerTrackingIcon from './AiPartnerTrackingIcon';
import { useTranslation } from '../context/LanguageContext';

export default function HomeView({ 
  setActiveTab, 
  onOpenAIPartner, 
  onOpenVocabTransformer,
  onOpenScratchpad,
  onOpenCertificate,
  onOpenPersona,
  onOpenSurvival,
  onOpenConnectedSpeech,
  onOpenGrammarCoach,
  user, 
  practiceStats, 
  notesCount,
  onShowToast,
  dailyPlan,
  streak,
  completedCount,
  totalCount,
  progressPct,
  onMarkTaskDone,
  onOpenFeatureLock,
}) {
  const { t, isUzbek } = useTranslation();
  const targetBand = user?.targetScore || '7.5';
  const totalDrilled = practiceStats?.totalPracticed || 0;

  const sections = [
    {
      id: 'ai-partner',
      title: t('home.aiPartnerTitle'),
      badge: t('home.aiPartnerBadge'),
      badgeColor: '#0284c7',
      description: t('home.aiPartnerDesc'),
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      icon: Bot,
      actionText: t('home.aiPartnerAction'),
      onClick: () => {
        if (onOpenAIPartner) {
          onOpenAIPartner();
        }
      },
      isComingSoon: false,
      highlight: true
    },
    {
      id: 'speaking-partner-peer',
      title: t('home.speakingPartnerTitle'),
      badge: t('home.speakingPartnerBadge'),
      badgeColor: '#fbbf24',
      description: t('home.speakingPartnerDesc'),
      image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&auto=format&fit=crop&q=80',
      icon: Users,
      actionText: t('home.speakingPartnerAction'),
      isComingSoon: true,
      onClick: () => {
        if (onShowToast) {
          onShowToast(isUzbek ? '✨ Jonli Speaking Hamrohi kutish ro‘yxatiga muvaffaqiyatli kiritildingiz!' : '✨ You are prioritized on the early access waitlist for Live Speaking Partner matching!');
        }
      }
    },
    {
      id: 'reading-module',
      title: t('home.readingModuleTitle'),
      badge: t('home.readingModuleBadge'),
      badgeColor: '#06b6d4',
      description: t('home.readingModuleDesc'),
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
      icon: BookOpen,
      actionText: t('home.readingModuleAction'),
      onClick: () => setActiveTab('reading'),
      highlight: true
    },
    {
      id: 'listening-module',
      title: t('home.listeningModuleTitle'),
      badge: t('home.listeningModuleBadge'),
      badgeColor: '#a855f7',
      description: t('home.listeningModuleDesc'),
      image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
      icon: Headphones,
      actionText: t('home.listeningModuleAction'),
      onClick: () => setActiveTab('listening'),
      highlight: true
    },
    {
      id: 'writing-module',
      title: t('home.writingModuleTitle'),
      badge: t('home.writingModuleBadge'),
      badgeColor: '#10b981',
      description: t('home.writingModuleDesc'),
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
      icon: PenTool,
      actionText: t('home.writingModuleAction'),
      onClick: () => setActiveTab('writing'),
      highlight: true
    },
    {
      id: 'mock-exam',
      title: t('home.mockExamTitle'),
      badge: t('home.mockExamBadge'),
      badgeColor: 'var(--accent-rose)',
      description: t('home.mockExamDesc'),
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
      icon: Award,
      actionText: t('home.mockExamAction'),
      onClick: () => setActiveTab('mock-exam'),
      highlight: true
    },
    {
      id: 'part1',
      title: t('home.part1Title'),
      badge: t('home.part1Badge'),
      badgeColor: 'var(--accent-cyan)',
      description: t('home.part1Desc'),
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
      icon: MessageSquare,
      actionText: t('home.part1Action'),
      onClick: () => setActiveTab('part1')
    },
    {
      id: 'master-stories',
      title: t('home.part2Title'),
      badge: t('home.part2Badge'),
      badgeColor: 'var(--accent-emerald)',
      description: t('home.part2Desc'),
      image: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=80',
      icon: BookOpen,
      actionText: t('home.part2Action'),
      onClick: () => setActiveTab('master-stories')
    },
    {
      id: 'part3',
      title: t('home.part3Title'),
      badge: t('home.part3Badge'),
      badgeColor: 'var(--accent-purple)',
      description: t('home.part3Desc'),
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
      icon: Brain,
      actionText: t('home.part3Action'),
      onClick: () => setActiveTab('part3')
    },
    {
      id: 'speaking-studio',
      title: t('home.studioTitle'),
      badge: t('home.studioBadge'),
      badgeColor: 'var(--accent-indigo)',
      description: t('home.studioDesc'),
      image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&auto=format&fit=crop&q=80',
      icon: Mic,
      actionText: t('home.studioAction'),
      onClick: () => setActiveTab('speaking-studio')
    },
    {
      id: 'shadowing',
      title: t('home.shadowingTitle'),
      badge: t('home.shadowingBadge'),
      badgeColor: 'var(--accent-cyan)',
      description: t('home.shadowingDesc'),
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      icon: Headphones,
      actionText: t('home.shadowingAction'),
      onClick: () => setActiveTab('shadowing')
    },
    {
      id: 'analytics',
      title: t('home.analyticsTitle'),
      badge: t('home.analyticsBadge'),
      badgeColor: 'var(--accent-amber)',
      description: t('home.analyticsDesc'),
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
      icon: BarChart3,
      actionText: t('home.analyticsAction'),
      onClick: () => setActiveTab('analytics')
    },
    {
      id: 'vocab-transformer',
      title: t('home.vocabTransformerTitle'),
      badge: t('home.vocabTransformerBadge'),
      badgeColor: 'var(--accent-cyan)',
      description: t('home.vocabTransformerDesc'),
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
      icon: Wand2,
      actionText: t('home.vocabTransformerAction'),
      onClick: onOpenVocabTransformer,
      highlight: true
    },
    {
      id: 'scratchpad-simulator',
      title: t('home.scratchpadTitle'),
      badge: t('home.scratchpadBadge'),
      badgeColor: 'var(--accent-rose)',
      description: t('home.scratchpadDesc'),
      image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80',
      icon: Clock,
      actionText: t('home.scratchpadAction'),
      onClick: onOpenScratchpad
    },
    {
      id: 'diagnostic-certificate',
      title: t('home.certificateTitle'),
      badge: t('home.certificateBadge'),
      badgeColor: 'var(--accent-amber)',
      description: t('home.certificateDesc'),
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=800&auto=format&fit=crop&q=80',
      icon: Printer,
      actionText: t('home.certificateAction'),
      onClick: onOpenCertificate
    },
    {
      id: 'examiner-persona',
      title: t('home.personaTitle'),
      badge: t('home.personaBadge'),
      badgeColor: 'var(--accent-purple)',
      description: t('home.personaDesc'),
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
      icon: Users,
      actionText: t('home.personaAction'),
      onClick: onOpenPersona,
      highlight: true
    },
    {
      id: 'fluency-survival',
      title: t('home.survivalTitle'),
      badge: t('home.survivalBadge'),
      badgeColor: 'var(--accent-rose)',
      description: t('home.survivalDesc'),
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
      icon: Flame,
      actionText: t('home.survivalAction'),
      onClick: onOpenSurvival,
      highlight: true
    },
    {
      id: 'connected-speech',
      title: t('home.connectedSpeechTitle'),
      badge: t('home.connectedSpeechBadge'),
      badgeColor: 'var(--accent-cyan)',
      description: t('home.connectedSpeechDesc'),
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      icon: Waves,
      actionText: t('home.connectedSpeechAction'),
      onClick: onOpenConnectedSpeech
    },
    {
      id: 'test-leak-radar',
      title: t('home.radarTitle'),
      badge: t('home.radarBadge'),
      badgeColor: '#fbbf24',
      description: t('home.radarDesc'),
      image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&auto=format&fit=crop&q=80',
      icon: Compass,
      actionText: t('home.radarAction'),
      isComingSoon: true,
      onClick: () => {
        if (onShowToast) {
          onShowToast(isUzbek ? '⚡ Global Imtihon Savollari Radari keyingi yangilanishda taqdim etiladi!' : '⚡ Global Test Leak Radar is currently in development for the next update!');
        }
      }
    },
    {
      id: 'notes',
      title: t('home.notesTitle'),
      badge: notesCount > 0 ? (isUzbek ? `${notesCount} ta Saqlangan Qayd` : `${notesCount} Saved Items`) : (isUzbek ? 'Shaxsiy Daftar' : 'Personal Notebook'),
      badgeColor: 'var(--accent-emerald)',
      description: t('home.notesDesc'),
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
      icon: Bookmark,
      actionText: t('home.notesAction'),
      onClick: () => setActiveTab('notes')
    }
  ];

  return (
    <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '4.5rem' }}>
      
      {/* Daily Plan Widget — shown when user has completed onboarding */}
      <DailyPlanWidget
        dailyPlan={dailyPlan}
        streak={streak}
        user={user}
        completedCount={completedCount}
        totalCount={totalCount}
        progressPct={progressPct}
        onMarkDone={onMarkTaskDone}
        onNavigateTask={setActiveTab}
        onOpenGrammarCoach={onOpenGrammarCoach}
        onOpenSurvival={onOpenSurvival}
        onOpenConnectedSpeech={onOpenConnectedSpeech}
        onOpenAIPartner={onOpenAIPartner}
        onOpenVocabTransformer={onOpenVocabTransformer}
      />

      {/* Stage 5: Cross-Skill Diagnostic Intelligence & 4-Skill Mock Status */}
      <CrossSkillPlanCard 
        user={user} 
        onNavigateSkill={(tab) => setActiveTab(tab)} 
      />

      {/* Hero Welcome Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div 
          className="glass-badge home-hero-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '0.85rem'
          }}
        >
          <Sparkles size={14} color="var(--accent-cyan)" />
          <span>{t('home.systemTitle')}</span>
        </div>

        <h1 style={{
          fontSize: '2.4rem',
          fontWeight: 800,
          letterSpacing: '-0.025em',
          lineHeight: 1.15,
          color: 'var(--text-main)'
        }}>
          {isUzbek ? (
            <>IELTS Speaking Imtihonining <span className="gradient-text">Har Bir Qismini</span> Mukammal Egallang</>
          ) : (
            <>Master Every Part of the <span className="gradient-text">IELTS Speaking</span> Test</>
          )}
        </h1>

        <p style={{
          fontSize: '0.98rem',
          color: 'var(--text-sub)',
          maxWidth: '680px',
          margin: '0.65rem auto 0',
          lineHeight: 1.5
        }}>
          {t('home.heroSubtitle')}
        </p>
      </div>

      {/* Grid of Interactive Section Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.5rem',
        width: '100%'
      }}>
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <div
              key={section.id}
              onClick={section.onClick}
              className="home-section-card glass-panel"
              style={{
                borderRadius: '1.35rem',
                border: section.highlight 
                  ? '1.5px solid rgba(2, 132, 199, 0.65)' 
                  : '1.5px solid rgba(255, 255, 255, 0.75)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                position: 'relative'
              }}
            >
              {/* Card Image Header with Luminous Refraction */}
              <div style={{
                position: 'relative',
                height: '145px',
                width: '100%',
                overflow: 'hidden',
                backgroundColor: 'transparent'
              }}>
                <img 
                  src={section.image} 
                  alt={section.title}
                  className="home-card-img"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease'
                  }}
                  loading="lazy"
                />
                
                {/* Luminous Frosted Gradient Scrim */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.15) 55%, transparent 100%)'
                }} />

                {/* Floating Category Badge */}
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  zIndex: 2
                }}>
                  <span className="glass-badge" style={{
                    color: section.badgeColor,
                    borderColor: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    background: 'rgba(255, 255, 255, 0.88)',
                    backdropFilter: 'blur(12px)',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)'
                  }}>
                    {section.badge}
                  </span>
                </div>

                {/* Floating Icon Pill */}
                <div style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  width: '38px',
                  height: '38px',
                  borderRadius: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1.5px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.12)',
                  backdropFilter: 'blur(8px)',
                  zIndex: 2
                }}>
                  {section.id === 'ai-partner' ? (
                  <AiPartnerTrackingIcon size={20} color={section.badgeColor} />
                ) : (
                  <Icon size={19} color={section.badgeColor} />
                )}
                </div>
              </div>

              {/* Card Body Content */}
              <div style={{
                padding: '1.25rem 1.35rem 1.35rem',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                justifyContent: 'space-between'
              }}>
                <div>
                  <h3 style={{
                    fontSize: '1.18rem',
                    fontWeight: 800,
                    color: 'var(--text-main)',
                    fontFamily: "'Outfit', sans-serif",
                    letterSpacing: '-0.01em',
                    lineHeight: 1.25,
                    marginBottom: '0.45rem'
                  }}>
                    {section.title}
                  </h3>

                  <p style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-sub)',
                    lineHeight: 1.5,
                    margin: 0
                  }}>
                    {section.description}
                  </p>
                </div>

                {/* Card Action Footer */}
                <div style={{
                  marginTop: '1.25rem',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid rgba(255, 255, 255, 0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: section.badgeColor,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}>
                    {section.isComingSoon && <Lock size={12} color={section.badgeColor} />}
                    {section.actionText}
                  </span>
                  <div className="home-action-arrow" style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}>
                    <ArrowRight size={14} color="#ffffff" />
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Hover & Blowing Animation Styles */}
      <style>{`
        @keyframes cardBlowingAura {
          0% {
            box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.7), 0 0 0 0 rgba(56, 189, 248, 0.6);
          }
          50% {
            box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.9), 0 0 0 8px rgba(56, 189, 248, 0), 0 0 35px rgba(56, 189, 248, 0.45);
          }
          100% {
            box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.7), 0 0 0 0 rgba(56, 189, 248, 0);
          }
        }

        .home-section-card:hover {
          transform: translateY(-5px);
          border-color: var(--accent-cyan) !important;
          animation: cardBlowingAura 1.4s infinite ease-in-out;
        }
        .home-section-card:hover .home-card-img {
          transform: scale(1.06);
        }
        .home-section-card:hover .home-action-arrow {
          background: var(--accent-cyan) !important;
          transform: translateX(4px);
        }
        .home-section-card:hover .home-action-arrow svg {
          color: #0f172a !important;
        }
        .home-section-card:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}
