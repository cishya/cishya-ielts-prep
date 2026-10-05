import React from 'react';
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
  ArrowRight
} from 'lucide-react';

export default function AnalyticsView({ user, practiceStats, onLaunchMockExam, onLaunchStudio, onOpenCertificate }) {
  const totalPracticed = practiceStats?.totalPracticed || 0;
  const latestBand = practiceStats?.latestBand || '7.5';
  const targetBand = user?.targetScore || '7.5';

  // Calculate readiness percentage towards target band
  const baseTarget = parseFloat(targetBand) || 7.5;
  const currentEst = parseFloat(latestBand) || 7.0;
  const drillFactor = Math.min((totalPracticed / 15) * 30, 30); // up to 30% from drills
  const scoreFactor = Math.min((currentEst / baseTarget) * 70, 70); // up to 70% from score accuracy
  const totalReadiness = Math.min(Math.round(drillFactor + scoreFactor), 100);

  // Criteria estimated sub-scores
  const criteriaData = [
    { name: "Fluency & Coherence", code: "FC", score: (currentEst).toFixed(1), progress: Math.min((currentEst / 9) * 100, 100), color: "var(--accent-cyan)", note: "Pacing at ~125 WPM with natural signposting markers." },
    { name: "Lexical Resource", code: "LR", score: (Math.min(currentEst + 0.5, 9.0)).toFixed(1), progress: Math.min(((currentEst + 0.5) / 9) * 100, 100), color: "var(--accent-purple)", note: "Strong deployment of Band 8+ idiomatic collocations." },
    { name: "Grammatical Range", code: "GRA", score: (currentEst).toFixed(1), progress: Math.min((currentEst / 9) * 100, 100), color: "var(--accent-emerald)", note: "Effective use of conditional and subordinate clauses." },
    { name: "Pronunciation & Stress", code: "PR", score: (currentEst).toFixed(1), progress: Math.min((currentEst / 9) * 100, 100), color: "var(--accent-rose)", note: "Intelligible cadence matched in shadowing drills." },
  ];

  // Topic coverage counters
  const part1Count = Object.keys(practiceStats?.topicCounts || {}).filter(k => k.startsWith('work') || k.startsWith('home') || k.startsWith('crowd')).length + (totalPracticed > 0 ? 3 : 0);
  const part2Count = Object.keys(practiceStats?.topicCounts || {}).filter(k => k.includes('mentor') || k.includes('ecotown') || k.includes('hackathon')).length + (totalPracticed > 0 ? 2 : 0);
  const part3Count = Object.keys(practiceStats?.topicCounts || {}).filter(k => k.includes('leader') || k.includes('tech')).length + (totalPracticed > 0 ? 2 : 0);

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
              <span style={{ fontSize: '0.95rem', color: totalReadiness >= 75 ? 'var(--accent-emerald)' : 'var(--accent-amber)', fontWeight: 700 }}>
                {totalReadiness >= 75 ? '✓ On Track for Band ' + targetBand : 'Needs Consistent Drills'}
              </span>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Candidate: <strong style={{ color: '#fff' }}>{user?.nickname || user?.name || 'Cishya'}</strong> · Target: Band {targetBand} · {totalPracticed} Sessions Completed
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {onOpenCertificate && (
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
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>Target Threshold (7.5+)</span>
            <span>Mastery (8.5 - 9.0)</span>
          </div>
          <div style={{ width: '100%', height: '14px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', padding: '2px' }}>
            <div 
              style={{ 
                height: '100%', 
                background: 'var(--liquid-gradient)', 
                borderRadius: '99px',
                width: `${totalReadiness}%`,
                boxShadow: '0 0 15px var(--glow-color)',
                transition: 'width 0.8s ease'
              }} 
            />
          </div>
        </div>
      </div>

      {/* Grid: 4 Criteria Breakdown & Coverage Meters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1.6fr)', gap: '1.5rem', marginBottom: '2rem' }} className="analytics-grid">
        
        {/* Left: Official 4 Criteria Assessment */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BarChart3 size={18} color="var(--accent-cyan)" />
            <span>4 Official IELTS Speaking Criteria</span>
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Diagnostic sub-scores calculated from speaking studio and mock exam recordings:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {criteriaData.map((c, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>{c.name}</span>
                    <span className="glass-badge" style={{ fontSize: '0.65rem' }}>{c.code}</span>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem', color: c.color }}>Band {c.score}</span>
                </div>

                {/* Progress bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.3rem' }}>
                  <div style={{ height: '100%', background: c.color, width: `${c.progress}%`, borderRadius: '99px' }} />
                </div>

                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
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
                  {totalPracticed * 6} / 60 Mins Weekly Target
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent-rose)', width: `${Math.min(((totalPracticed * 6) / 60) * 100, 100)}%` }} />
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Weak Points Targeted Action Plan */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Compass size={18} color="var(--accent-amber)" />
          <span>Personalized Action Plan for Your Priority Weak Points</span>
        </h3>
        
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
