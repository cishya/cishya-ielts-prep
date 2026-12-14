import React, { useState } from 'react';
import { 
  BarChart3, 
  Award, 
  Flame, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  Clock, 
  Target, 
  Zap, 
  Activity,
  Compass,
  ArrowRight,
  History,
  Gauge,
  Lock,
  FileText,
  GitCompare,
  CalendarCheck,
  Copy,
  Check
} from 'lucide-react';
import CrossSkillPlanCard from './CrossSkillPlanCard';

export default function AnalyticsView({ 
  user, 
  practiceStats, 
  onLaunchMockExam, 
  onLaunchStudio, 
  onOpenCertificate,
  onOpenPlans,
  onOpenFeatureLock,
  onNavigateSkill,
}) {
  const totalPracticed = practiceStats?.totalPracticed || 0;
  const rawBand = practiceStats?.latestBand;
  const hasBaseline = totalPracticed > 0 && rawBand != null && rawBand !== '' && rawBand !== '—';
  const targetBand = user?.targetScore || '7.5';

  // Calculate readiness percentage towards target band (honest 0% if unpracticed)
  const baseTarget = parseFloat(targetBand) || 7.5;
  const currentEst = hasBaseline ? (parseFloat(rawBand) || 0) : 0;
  const drillFactor = Math.min((totalPracticed / 15) * 30, 30); // up to 30% from drills
  const scoreFactor = hasBaseline ? Math.min((currentEst / baseTarget) * 70, 70) : 0; // up to 70% from score accuracy
  const totalReadiness = hasBaseline ? Math.min(Math.round(drillFactor + scoreFactor), 100) : 0;

  // Criteria real sub-scores
  const cs = practiceStats?.criteriaScores || {};
  const getSubScore = (key, fallbackDelta = 0) => {
    if (!hasBaseline) return null;
    if (cs[key] != null && !isNaN(parseFloat(cs[key]))) {
      return parseFloat(cs[key]);
    }
    return Math.min(9.0, Math.max(1.0, currentEst + fallbackDelta));
  };

  const fcScore = getSubScore('fc', 0);
  const lrScore = getSubScore('lr', 0.5);
  const graScore = getSubScore('gra', 0);
  const prScore = getSubScore('pr', 0);

  const getCriterionNote = (code, score) => {
    if (score == null) {
      if (code === 'FC') return 'Assesses speaking at length without effort, speech rate (100–155 WPM), and cohesive discourse markers.';
      if (code === 'LR') return 'Assesses lexical flexibility, topic-specific vocabulary breadth, idiomatic collocations, and paraphrase precision.';
      if (code === 'GRA') return 'Assesses complex sentence structure variety, subordinate clause combinations, and grammatical accuracy.';
      if (code === 'PR') return 'Assesses acoustic speech clarity, syllable stress, sentence rhythm, intonation variation, and intelligibility.';
    }
    if (code === 'FC') {
      return score >= 7.5 ? 'Fluent delivery with natural signposting and minimal hesitation.' : score >= 6.0 ? 'Speaks at length with occasional hesitations and basic connectives.' : 'Short response length or frequent hesitations observed.';
    }
    if (code === 'LR') {
      return score >= 7.5 ? 'Strong deployment of Band 8+ idiomatic collocations and precise phrasing.' : score >= 6.0 ? 'Adequate vocabulary with occasional repetition or generic terms.' : 'Limited vocabulary range; relies heavily on basic descriptors.';
    }
    if (code === 'GRA') {
      return score >= 7.5 ? 'Effective use of conditional clauses, complex structures, and minimal errors.' : score >= 6.0 ? 'Mix of simple and complex sentences with occasional agreement slips.' : 'Predominantly simple sentences; complex structures contain errors.';
    }
    if (code === 'PR') {
      return score >= 7.5 ? 'Acoustic audio assessment confirms clear syllable stress and expressive intonation.' : score >= 6.0 ? 'Generally intelligible cadence; listener effort required on some phonemes.' : 'Pronunciation requires acoustic audio recording practice.';
    }
    return '';
  };

  const criteriaData = [
    { 
      name: "Fluency & Coherence", 
      code: "FC", 
      score: fcScore != null ? fcScore.toFixed(1) : '—', 
      progress: fcScore != null ? Math.min((fcScore / 9) * 100, 100) : 0, 
      color: "var(--accent-cyan)", 
      note: getCriterionNote('FC', fcScore)
    },
    { 
      name: "Lexical Resource", 
      code: "LR", 
      score: lrScore != null ? lrScore.toFixed(1) : '—', 
      progress: lrScore != null ? Math.min((lrScore / 9) * 100, 100) : 0, 
      color: "var(--accent-purple)", 
      note: getCriterionNote('LR', lrScore)
    },
    { 
      name: "Grammatical Range", 
      code: "GRA", 
      score: graScore != null ? graScore.toFixed(1) : '—', 
      progress: graScore != null ? Math.min((graScore / 9) * 100, 100) : 0, 
      color: "var(--accent-emerald)", 
      note: getCriterionNote('GRA', graScore)
    },
    { 
      name: "Pronunciation & Stress", 
      code: "PR", 
      score: prScore != null ? prScore.toFixed(1) : '—', 
      progress: prScore != null ? Math.min((prScore / 9) * 100, 100) : 0, 
      color: "var(--accent-rose)", 
      note: getCriterionNote('PR', prScore)
    },
  ];

  // Topic coverage counters (honest counting from actual practice)
  const topicCounts = practiceStats?.topicCounts || {};
  const part1Count = Object.keys(topicCounts).filter(k => k.startsWith('work') || k.startsWith('home') || k.startsWith('crowd') || k.startsWith('part1')).length;
  const part2Count = Object.keys(topicCounts).filter(k => k.includes('mentor') || k.includes('ecotown') || k.includes('hackathon') || k.startsWith('part2')).length;
  const part3Count = Object.keys(topicCounts).filter(k => k.includes('leader') || k.includes('tech') || k.startsWith('part3')).length;
  const shadowingCount = topicCounts['shadowing'] || 0;
  const shadowingMinutes = Math.min(shadowingCount * 15, 60);

  // Band Gap Analysis
  const bandGap = baseTarget - currentEst;
  const isTargetAchieved = hasBaseline && currentEst >= baseTarget;

  // Recent practice history
  const historyList = Array.isArray(practiceStats?.history) ? practiceStats.history : [];
  const planId = user?.plan || 'free';
  const isPlusOrPro = planId === 'plus' || planId === 'pro';
  const isPro = planId === 'pro';
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Exam Date calculation for study planning
  const examDateObj = user?.examDate ? new Date(user.examDate) : null;
  const daysUntilExam = examDateObj && !isNaN(examDateObj.getTime())
    ? Math.max(0, Math.ceil((examDateObj.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const handleCopyTeacherSummary = () => {
    const summaryText = `📊 IELTS Speaking Candidate Progress Summary
Candidate: ${user?.nickname || user?.name || 'Candidate'}
Plan: ${planId.toUpperCase()}
Exam Date: ${user?.examDate || 'Not set'} (${daysUntilExam != null ? `${daysUntilExam} days remaining` : 'TBD'})
Target Band: ${targetBand} | Current Estimate: ${hasBaseline ? `Band ${rawBand}` : 'Not enough data'}
Total Drills Completed: ${totalPracticed}
Criterion Profile:
• FC: ${fcScore != null ? fcScore.toFixed(1) : '—'}
• LR: ${lrScore != null ? lrScore.toFixed(1) : '—'}
• GRA: ${graScore != null ? graScore.toFixed(1) : '—'}
• PR: ${prScore != null ? prScore.toFixed(1) : '—'}
Priority Weak Areas: ${(user?.weakPoints || []).join(', ') || 'None recorded'}
Recent Attempts (last 3):
${historyList.slice(0, 3).map((h, i) => `  ${i + 1}. ${h.section || 'Drill'}: Band ${h.band || '—'} (${h.date ? new Date(h.date).toLocaleDateString() : 'Recent'})`).join('\n') || '  No attempts recorded'}
Generated via Cishya IELTS Prep`;

    navigator.clipboard.writeText(summaryText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  return (
    <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
          <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)' }}>
            <Activity size={13} /> Real-Time Candidate Analytics
          </span>
          <span className="glass-badge" style={{ color: 'var(--accent-emerald)' }}>
            Exam Readiness Diagnostic
          </span>
        </div>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 800 }}>Performance & Experience Analytics</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '640px', margin: '0.35rem auto 0' }}>
          Detailed breakdown of your speaking drills, mock exam trajectory, 4-criteria strengths, and syllabus coverage.
        </p>
      </div>

      {/* Stage 5: Cross-Skill Diagnostic Intelligence & 4-Skill Mock Status */}
      <CrossSkillPlanCard 
        user={user} 
        onNavigateSkill={onNavigateSkill || onLaunchStudio} 
      />

      {/* Baseline Callout Banner if user has not practiced yet */}
      {!hasBaseline && (
        <div 
          className="glass-panel" 
          style={{ 
            padding: '1.25rem 1.75rem', 
            marginBottom: '1.75rem', 
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(129, 140, 248, 0.08))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              width: '44px', 
              height: '44px', 
              borderRadius: '50%', 
              background: 'rgba(56, 189, 248, 0.2)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Gauge size={22} color="var(--accent-cyan)" />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginBottom: '0.2rem' }}>
                Baseline Diagnostic Pending
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-sub)', margin: 0 }}>
                You have not completed any evaluated speaking drills yet. Take your first practice recording or mock exam to generate your personalized 4-criteria score and readiness analysis.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              onClick={onLaunchMockExam}
              className="glass-button glass-button-primary"
              style={{ padding: '0.65rem 1.25rem', fontSize: '0.825rem' }}
            >
              <Award size={15} />
              <span>Take Diagnostic Exam</span>
            </button>
            <button
              onClick={onLaunchStudio}
              className="glass-button"
              style={{ padding: '0.65rem 1.15rem', fontSize: '0.825rem' }}
            >
              <Zap size={15} />
              <span>Practice Studio</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Readiness Gauge Card */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Overall Readiness Towards Band {targetBand}+
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginTop: '0.2rem' }}>
              <span style={{
                fontSize: '3.2rem',
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 800,
                background: 'var(--liquid-gradient)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1
              }}>
                {totalReadiness}%
              </span>
              <span style={{ 
                fontSize: '0.95rem', 
                color: !hasBaseline 
                  ? 'var(--text-muted)' 
                  : totalReadiness >= 75 
                  ? 'var(--accent-emerald)' 
                  : 'var(--accent-amber)', 
                fontWeight: 700 
              }}>
                {!hasBaseline ? 'Complete 1st drill to estimate' : totalReadiness >= 75 ? '✓ On Track for Band ' + targetBand : 'Needs Consistent Drills'}
              </span>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Candidate: <strong style={{ color: '#fff' }}>{user?.nickname || user?.name || 'Cishya'}</strong> · Target: Band {targetBand} · {totalPracticed} Sessions Completed
              {hasBaseline && ` · Current Estimate: Band ${rawBand}`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {onOpenCertificate && hasBaseline && (
              <button
                onClick={onOpenCertificate}
                className="glass-button"
                style={{
                  padding: '0.85rem 1.25rem',
                  borderColor: 'rgba(251, 191, 36, 0.45)',
                  color: '#fbbf24',
                  background: 'rgba(251, 191, 36, 0.12)',
                  fontWeight: 700
                }}
              >
                <Award size={16} />
                <span>Diagnostic Certificate</span>
              </button>
            )}
            <button
              onClick={onLaunchMockExam}
              className="glass-button glass-button-primary"
              style={{ padding: '0.85rem 1.4rem' }}
            >
              <Award size={16} />
              <span>Take Full Mock Exam</span>
            </button>
            <button
              onClick={onLaunchStudio}
              className="glass-button"
              style={{ padding: '0.85rem 1.4rem' }}
            >
              <Zap size={16} />
              <span>Practice Studio</span>
            </button>
          </div>
        </div>

        {/* Master Progress Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
            <span>Foundation (5.0 - 6.0)</span>
            <span>Proficient (6.5 - 7.0)</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>Target Threshold ({targetBand}+)</span>
            <span>Mastery (8.5 - 9.0)</span>
          </div>
          <div style={{ width: '100%', height: '14px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', padding: '2px' }}>
            <div 
              style={{ 
                height: '100%', 
                background: 'var(--liquid-gradient)', 
                borderRadius: '99px',
                width: `${totalReadiness}%`,
                boxShadow: hasBaseline ? '0 0 15px var(--glow-color)' : 'none',
                transition: 'width 0.8s ease'
              }} 
            />
          </div>
        </div>
      </div>

      {/* Target Band Gap Analysis (when user has baseline) */}
      {hasBaseline && (
        <div 
          className="glass-panel" 
          style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            border: '1px solid rgba(192, 132, 252, 0.25)',
            background: 'rgba(15, 23, 42, 0.65)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="var(--accent-purple)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                Target Band Gap Analysis
              </h3>
            </div>
            <span className="glass-badge" style={{ 
              color: isTargetAchieved ? 'var(--accent-emerald)' : 'var(--accent-amber)',
              borderColor: isTargetAchieved ? 'rgba(52, 211, 153, 0.4)' : 'rgba(251, 191, 36, 0.4)'
            }}>
              {isTargetAchieved ? '🎉 Target Threshold Achieved' : `Gap to Target: +${bandGap.toFixed(1)} Band`}
            </span>
          </div>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-sub)', margin: 0, lineHeight: 1.5 }}>
            {isTargetAchieved ? (
              <span>Your current estimate of <strong>Band {rawBand}</strong> meets or exceeds your goal of Band {targetBand}. Focus on maintaining speaking consistency across unfamiliar topics and sustaining a natural 125–150 WPM cadence.</span>
            ) : (
              <span>To advance from <strong>Band {rawBand}</strong> to <strong>Band {targetBand}</strong> (+{bandGap.toFixed(1)} band gap), focus your drills on: <strong>1)</strong> Extending Part 2 cue cards to a full 100–120 seconds, <strong>2)</strong> Replacing generic words with topic collocations, and <strong>3)</strong> Connecting complex clauses with cohesive discourse markers.</span>
            )}
          </p>
        </div>
      )}

      {/* Grid: 4 Criteria Breakdown & Coverage Meters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1.6fr)', gap: '1.5rem', marginBottom: '2rem' }} className="analytics-grid">
        
        {/* Left: Official 4 Criteria Assessment */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BarChart3 size={18} color="var(--accent-cyan)" />
            <span>4 Official IELTS Speaking Criteria</span>
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            {hasBaseline 
              ? 'Diagnostic sub-scores calculated from speaking studio and mock exam recordings:' 
              : 'Official IELTS scoring dimensions (evaluated on your first speaking recording):'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {criteriaData.map((c, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>{c.name}</span>
                    <span className="glass-badge" style={{ fontSize: '0.65rem' }}>{c.code}</span>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem', color: c.color }}>
                    {c.score !== '—' ? `Band ${c.score}` : 'Band —'}
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.3rem' }}>
                  <div style={{ height: '100%', background: c.color, width: `${c.progress}%`, borderRadius: '99px', transition: 'width 0.6s ease' }} />
                </div>

                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  {c.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Syllabus Coverage & Practice Volume */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Target size={18} color="var(--accent-purple)" />
            <span>Syllabus Coverage Progress</span>
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Track how many forecast topics and cue cards you have successfully drilled:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Part 1 Coverage */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Part 1 Forecast Topics</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  {Math.min(part1Count, 25)} / 25 Topics Drilled
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent-cyan)', width: `${Math.min((part1Count / 25) * 100, 100)}%` }} />
              </div>
            </div>

            {/* Part 2 Coverage */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Part 2 Chameleon Cue Cards</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-purple)', fontWeight: 700 }}>
                  {Math.min(part2Count * 4, 35)} / 35+ Cue Cards Mapped
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent-purple)', width: `${Math.min(((part2Count * 4) / 35) * 100, 100)}%` }} />
              </div>
            </div>

            {/* Part 3 Coverage */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Part 3 Abstract PEEL Frameworks</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                  {Math.min(part3Count * 2, 15)} / 15 Categories Explored
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent-emerald)', width: `${Math.min(((part3Count * 2) / 15) * 100, 100)}%` }} />
              </div>
            </div>

            {/* Podcaster Shadowing Minutes */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Podcaster Shadowing Log</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-rose)', fontWeight: 700 }}>
                  {shadowingMinutes} / 60 Mins Weekly Target
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent-rose)', width: `${Math.min((shadowingMinutes / 60) * 100, 100)}%` }} />
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Recent Session History Trajectory Log (if any practice done) */}
      {historyList.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <History size={18} color="var(--accent-cyan)" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                Recent Practice Session History
              </h3>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Showing {historyList.slice(0, 6).length} most recent recordings
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {historyList.slice(0, 6).map((item, idx) => {
              const formattedDate = item.date ? new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent';
              return (
                <div 
                  key={idx}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '0.75rem',
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ 
                      width: '32px', 
                      height: '32px', 
                      borderRadius: '0.5rem', 
                      background: 'rgba(56, 189, 248, 0.15)',
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      <Clock size={16} color="var(--accent-cyan)" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>
                        {item.section || 'Speaking Drill'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {formattedDate} {item.wpm ? `· ${item.wpm} WPM` : ''}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {item.band != null && (
                      <span className="glass-badge" style={{ 
                        fontWeight: 800, 
                        fontSize: '0.78rem',
                        color: parseFloat(item.band) >= 7.0 ? 'var(--accent-emerald)' : 'var(--accent-cyan)' 
                      }}>
                        Band {item.band}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weak Points Targeted Action Plan */}
      <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Compass size={18} color="var(--accent-amber)" />
            <span>Personalized Action Plan for Your Priority Weak Points</span>
          </h3>
          {!isPlusOrPro && (
            <button
              onClick={() => onOpenFeatureLock ? onOpenFeatureLock('criterion-trends') : onOpenPlans?.('plus')}
              className="glass-badge"
              style={{
                fontSize: '0.68rem',
                borderColor: 'rgba(56, 189, 248, 0.4)',
                color: 'var(--accent-cyan)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(56, 189, 248, 0.1)',
                cursor: 'pointer'
              }}
              title="Criterion Trends & Recurring Weaknesses — Included in Plus and Pro"
            >
              <Lock size={10} /> Included in Plus
            </button>
          )}
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {(user?.weakPoints || ['fluency', 'part2']).map((wpId, idx) => (
            <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.85rem', border: '1px solid rgba(251, 191, 36, 0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <AlertTriangle size={15} color="var(--accent-amber)" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff', textTransform: 'capitalize' }}>
                  Target Area: {wpId}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
                {wpId === 'fluency' && 'Drill 1-minute Huberman and Rogan clips on loop mode. Focus on linking vowel sounds to reduce mid-sentence hesitation.'}
                {wpId === 'vocab' && 'Stash at least 3 collocations daily from the Master Stories into your Golden Notes. Review in Flashcard mode before bed.'}
                {wpId === 'grammar' && 'Integrate concessive clauses: "While conventional wisdom dictates X, in reality Y..." into Part 3 discussions.'}
                {wpId === 'pronunciation' && 'Use the Shadow & Compare mic in the Shadowing Lab to record your voice and match the speaker cadence.'}
                {wpId === 'part2' && 'Anchor your responses in the 6 Master Stories. Customize your story pipeline to quickly recall personal details.'}
                {wpId === 'part3' && 'Structure your answers using the PEEL method: Point, Explanation, Example, and Nuanced Link.'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Feature: Comparisons Across Assessed Attempts */}
      <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <GitCompare size={18} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#fff' }}>
              Comparisons Across Assessed Attempts
            </h3>
          </div>
          {!isPro ? (
            <button
              onClick={() => onOpenFeatureLock ? onOpenFeatureLock('attempt-comparisons') : onOpenPlans?.('pro')}
              className="glass-badge"
              style={{
                fontSize: '0.68rem',
                borderColor: 'rgba(168, 85, 247, 0.4)',
                color: 'var(--accent-purple)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(168, 85, 247, 0.1)',
                cursor: 'pointer'
              }}
              title="Comparisons Across Assessed Attempts — Included in Pro"
            >
              <Lock size={11} /> Included in Pro
            </button>
          ) : (
            <span className="glass-badge" style={{ fontSize: '0.68rem', borderColor: 'rgba(52, 211, 153, 0.4)', color: 'var(--accent-emerald)' }}>
              Active Pro Comparison
            </span>
          )}
        </div>

        {!isPro ? (
          <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(255, 255, 255, 0.1)', borderRadius: '0.85rem', padding: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginBottom: '0.85rem' }}>
              Side-by-side attempt comparisons track speech rate, vocabulary diversity, and criterion movement across consecutive attempts.
            </p>
            <button
              onClick={() => onOpenFeatureLock ? onOpenFeatureLock('attempt-comparisons') : onOpenPlans?.('pro')}
              className="glass-button"
              style={{ padding: '0.55rem 1.25rem', fontSize: '0.8rem', color: 'var(--accent-purple)', borderColor: 'var(--accent-purple)' }}
            >
              <Lock size={13} />
              <span>Included in Pro · View Details</span>
            </button>
          </div>
        ) : historyList.length < 2 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Complete at least two speaking sessions to view side-by-side attempt comparisons.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '0.85rem', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Previous Attempt</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#fff' }}>{historyList[1]?.section || 'Speaking Drill'}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', marginTop: '0.2rem' }}>Band {historyList[1]?.band || '—'} {historyList[1]?.wpm ? `· ${historyList[1].wpm} WPM` : ''}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{historyList[1]?.date ? new Date(historyList[1].date).toLocaleDateString() : 'Earlier'}</div>
            </div>
            <div style={{ background: 'rgba(56, 189, 248, 0.08)', border: '1.5px solid var(--accent-cyan)', borderRadius: '0.85rem', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>Latest Attempt</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#fff' }}>{historyList[0]?.section || 'Speaking Drill'}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--accent-emerald)', marginTop: '0.2rem' }}>Band {historyList[0]?.band || '—'} {historyList[0]?.wpm ? `· ${historyList[0].wpm} WPM` : ''}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{historyList[0]?.date ? new Date(historyList[0].date).toLocaleDateString() : 'Latest'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Pro Feature: Teacher Progress Summary & Test-Day Study Plan */}
      <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--accent-cyan)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#fff' }}>
              Progress Summaries for Sharing with a Teacher & Study Planning
            </h3>
          </div>
          {!isPro ? (
            <button
              onClick={() => onOpenFeatureLock ? onOpenFeatureLock('teacher-summaries') : onOpenPlans?.('pro')}
              className="glass-badge"
              style={{
                fontSize: '0.68rem',
                borderColor: 'rgba(168, 85, 247, 0.4)',
                color: 'var(--accent-purple)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(168, 85, 247, 0.1)',
                cursor: 'pointer'
              }}
              title="Teacher Progress Summaries & Study Planning — Included in Pro"
            >
              <Lock size={11} /> Included in Pro
            </button>
          ) : (
            <span className="glass-badge" style={{ fontSize: '0.68rem', borderColor: 'rgba(52, 211, 153, 0.4)', color: 'var(--accent-emerald)' }}>
              Active Pro Tool
            </span>
          )}
        </div>

        {!isPro ? (
          <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(255, 255, 255, 0.1)', borderRadius: '0.85rem', padding: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginBottom: '0.85rem' }}>
              Export one-click structured progress reports ready to share directly with your speaking teacher or IELTS coach, complete with test-day pacing.
            </p>
            <button
              onClick={() => onOpenFeatureLock ? onOpenFeatureLock('teacher-summaries') : onOpenPlans?.('pro')}
              className="glass-button"
              style={{ padding: '0.55rem 1.25rem', fontSize: '0.8rem', color: 'var(--accent-cyan)', borderColor: 'var(--accent-cyan)' }}
            >
              <Lock size={13} />
              <span>Included in Pro · View Details</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '0.85rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff' }}>Exam Date Pacing & Milestones</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {daysUntilExam != null ? `${daysUntilExam} days remaining until exam (${user?.examDate})` : 'Set your test date in profile settings to activate calendar pacing'}
                  </div>
                </div>
                <button
                  onClick={handleCopyTeacherSummary}
                  className="glass-button glass-button-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.78rem' }}
                >
                  {copiedSummary ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedSummary ? 'Copied to Clipboard!' : 'Copy Teacher Summary'}</span>
                </button>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: 1.5, margin: 0 }}>
                Target: Band {targetBand}+ · Readiness: {totalReadiness}% · Focus: {(user?.weakPoints || []).join(', ') || 'General fluency & lexical expansion'}.
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .analytics-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
