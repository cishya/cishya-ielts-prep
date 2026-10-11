import React from 'react';
import DailyPlanWidget from './DailyPlanWidget';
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
  Waves
} from 'lucide-react';
import AiPartnerTrackingIcon from './AiPartnerTrackingIcon';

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
  const targetBand = user?.targetScore || '7.5';
  const totalDrilled = practiceStats?.totalPracticed || 0;

  const sections = [
    {
      id: 'ai-partner',
      title: 'Adaptive AI Partner',
      badge: 'Live Interactive AI',
      badgeColor: '#0284c7',
      description: 'Multi-turn conversational IELTS speaking practice with adaptive examiner follow-up questions and real-time voice feedback.',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      icon: Bot,
      actionText: 'Start Live Conversation',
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
      title: 'Find Speaking Partner',
      badge: '⚡ Coming Soon',
      badgeColor: '#fbbf24',
      description: 'Match live with fellow IELTS candidates worldwide for 1-on-1 peer mock interviews, timed cue-card exchanges, and mutual band score feedback.',
      image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&auto=format&fit=crop&q=80',
      icon: Users,
      actionText: 'Join Partner Waitlist',
      isComingSoon: true,
      onClick: () => {
        if (onShowToast) {
          onShowToast('✨ You are prioritized on the early access waitlist for Live Speaking Partner matching!');
        }
      }
    },
    {
      id: 'mock-exam',
      title: 'Full IELTS Mock Exam',
      badge: 'Official Simulation',
      badgeColor: 'var(--accent-rose)',
      description: 'Experience an authentic 14-minute IELTS speaking test across Parts 1, 2, and 3 with instant Band Score assessment.',
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
      icon: Award,
      actionText: 'Start Full Exam',
      onClick: () => setActiveTab('mock-exam'),
      highlight: true
    },
    {
      id: 'part1',
      title: 'Part 1 Topic Vault',
      badge: '25 Forecast Topics',
      badgeColor: 'var(--accent-cyan)',
      description: 'Drill all essential forecast topics including Work & Study, Hometown, and Accommodation with native Band 8+ model answers.',
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
      icon: MessageSquare,
      actionText: 'Explore Part 1 Topics',
      onClick: () => setActiveTab('part1')
    },
    {
      id: 'master-stories',
      title: 'Part 2 Master Stories',
      badge: '35+ Cue Cards & Archetypes',
      badgeColor: 'var(--accent-emerald)',
      description: 'Master universal story frameworks that adapt to any cue card with 1-minute planning notes and 2-minute timed delivery.',
      image: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=80',
      icon: BookOpen,
      actionText: 'Browse Story Bank',
      onClick: () => setActiveTab('master-stories')
    },
    {
      id: 'part3',
      title: 'Part 3 Deep Discussion',
      badge: 'PEEL Framework Hub',
      badgeColor: 'var(--accent-purple)',
      description: 'Elevate your critical thinking on complex societal themes using the PEEL method with Band 8+ transitional markers.',
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
      icon: Brain,
      actionText: 'Drill Discussion Themes',
      onClick: () => setActiveTab('part3')
    },
    {
      id: 'speaking-studio',
      title: 'Speaking Studio',
      badge: 'Live Fluency & Filler Radar',
      badgeColor: 'var(--accent-indigo)',
      description: 'Record your voice aloud with a real-time Fluency & Filler Velocity Meter (WPM pacing speedometer + filler detection), topic roulette, and examiner scoring.',
      image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&auto=format&fit=crop&q=80',
      icon: Mic,
      actionText: 'Open Speaking Studio',
      onClick: () => setActiveTab('speaking-studio')
    },
    {
      id: 'shadowing',
      title: 'Shadowing Lab',
      badge: 'Synchronized Speech Video',
      badgeColor: 'var(--accent-cyan)',
      description: 'Synchronize your speech sentence-by-sentence with native speakers (Huberman & TED) to train natural intonation and cadence.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      icon: Headphones,
      actionText: 'Start Shadowing Drill',
      onClick: () => setActiveTab('shadowing')
    },
    {
      id: 'analytics',
      title: 'Performance Analytics',
      badge: '4-Criteria Diagnostics',
      badgeColor: 'var(--accent-amber)',
      description: 'Track your sub-scores across Fluency & Coherence, Lexical Resource, Grammatical Range, and Pronunciation towards Band 7.5+.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
      icon: BarChart3,
      actionText: 'Inspect Analytics',
      onClick: () => setActiveTab('analytics')
    },
    {
      id: 'vocab-transformer',
      title: 'Band 6.5 ➔ 8.5 Vocab Transformer',
      badge: 'AI Lexical Upgrader',
      badgeColor: 'var(--accent-cyan)',
      description: 'Transform basic sentences into high-scoring native C2 collocations and idiomatic discourse with instant audio cadence comparison.',
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
      icon: Wand2,
      actionText: 'Launch Vocab Transformer',
      onClick: onOpenVocabTransformer,
      highlight: true
    },
    {
      id: 'scratchpad-simulator',
      title: '1-Min Part 2 Scratchpad',
      badge: 'Spidergram & Chimes',
      badgeColor: 'var(--accent-rose)',
      description: 'Simulate the official 60-second cue card preparation phase with live countdown chimes, 4-quadrant mind mapping, and power collocations.',
      image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80',
      icon: Clock,
      actionText: 'Open 60s Scratchpad',
      onClick: onOpenScratchpad
    },
    {
      id: 'diagnostic-certificate',
      title: 'Official Diagnostic Certificate',
      badge: 'Cambridge Certified Form',
      badgeColor: 'var(--accent-amber)',
      description: 'Generate, preview, and print your standardized IELTS Speaking Diagnostic Performance Certificate with official TRF tracking and CEFR rating.',
      image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=800&auto=format&fit=crop&q=80',
      icon: Printer,
      actionText: 'Print Diagnostic PDF',
      onClick: onOpenCertificate
    },
    {
      id: 'examiner-persona',
      title: 'Examiner Persona Gauntlet',
      badge: 'Audio Psychology',
      badgeColor: 'var(--accent-purple)',
      description: 'Choose who examines you: strict Cambridge Don Dr. Evelyn Reed, stone-faced Marcus Vance, deceptive Chloe Jenkins, or fast Scottish Alistair.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
      icon: Users,
      actionText: 'Select Examiner Persona',
      onClick: onOpenPersona,
      highlight: true
    },
    {
      id: 'fluency-survival',
      title: '60s Fluency Survival Arcade',
      badge: 'Vocal Stamina Arcade',
      badgeColor: 'var(--accent-rose)',
      description: 'Speak continuously with 100 HP. Pauses over 2 seconds drain health; crutch fillers deal -15 damage. Band 8.5 collocations heal +20 HP!',
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
      icon: Flame,
      actionText: 'Enter Survival Arcade',
      onClick: onOpenSurvival,
      highlight: true
    },
    {
      id: 'connected-speech',
      title: 'Connected Speech & Linking Gym',
      badge: 'British Cadence Trainer',
      badgeColor: 'var(--accent-cyan)',
      description: 'Master how native British and international speakers glide words together: Intrusive \'R\', consonant catenation, elision, and assimilation.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      icon: Waves,
      actionText: 'Train Native Linking',
      onClick: onOpenConnectedSpeech
    },
    {
      id: 'test-leak-radar',
      title: 'Global Test Leak Radar',
      badge: '⚡ Upcoming Feature',
      badgeColor: '#fbbf24',
      description: 'Live 24-hour real-exam forecast feed tracking actual IELTS speaking questions reported this morning from test centers in London, Tashkent, Hanoi, and New Delhi.',
      image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&auto=format&fit=crop&q=80',
      icon: Compass,
      actionText: 'Join Radar Early Access',
      isComingSoon: true,
      onClick: () => {
        if (onShowToast) {
          onShowToast('⚡ Global Test Leak Radar is currently in development for the next update!');
        }
      }
    },
    {
      id: 'notes',
      title: 'Saved Vocabulary & Notes',
      badge: notesCount > 0 ? `${notesCount} Saved Items` : 'Personal Notebook',
      badgeColor: 'var(--accent-emerald)',
      description: 'Access your saved high-scoring collocations, idiomatic phrases, cue-card scripts, and model sentences in one organized vault.',
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
      icon: Bookmark,
      actionText: 'Open Saved Notes',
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
          <span>IELTS Speaking Band 7.5+ Operating System</span>
        </div>

        <h1 style={{
          fontSize: '2.4rem',
          fontWeight: 800,
          letterSpacing: '-0.025em',
          lineHeight: 1.15,
          color: 'var(--text-main)'
        }}>
          Master Every Part of the <span className="gradient-text">IELTS Speaking</span> Test
        </h1>

        <p style={{
          fontSize: '0.95rem',
          color: 'var(--text-sub)',
          maxWidth: '680px',
          margin: '0.65rem auto 0',
          lineHeight: 1.5
        }}>
          Choose any module below to begin targeted training—from interactive 30-minute AI conversation partners and timed mock exams, to topic forecast vaults and audio shadowing drills.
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
