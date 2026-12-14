/**
 * src/components/listening/ListeningView.jsx
 *
 * Primary IELTS Listening Module for Cishya V1:
 * - Content catalog: Focused Part Drills vs Full 32-min Mock (Parts 1–4, 40 questions)
 * - British Council computer-delivered timing: preview time, single audio play, 2-min review time
 * - Integrated ListeningAudioPlayer with practice vs timed mock enforcement
 * - Section-grouped question display with instructions and word limits
 * - Question navigator with answered & flagged status
 * - Post-submission review with timestamp evidence intervals and transcripts
 */

import React, { useState, useEffect } from 'react';
import { useAttemptSession } from '../../hooks/useAttemptSession';
import { formatTimeDisplay } from '../../utils/sharedAssessmentSchema';
import ListeningAudioPlayer from './ListeningAudioPlayer';
import ListeningQuestionRenderer from './ListeningQuestionRenderer';
import QuestionNavigator from '../reading/QuestionNavigator';
import ListeningReviewModal from './ListeningReviewModal';
import SkillSidebarNav from '../common/SkillSidebarNav';
import CambridgeTestExplorer from '../common/CambridgeTestExplorer';
import ListeningPodcastsView from './ListeningPodcastsView';
import ListeningTranscribingView from './ListeningTranscribingView';
import ListeningAccentTrainer from './ListeningAccentTrainer';
import ListeningNumbersSpellingView from './ListeningNumbersSpellingView';
import { Headphones, Radio, Volume2, Globe, Hash, Play, CheckCircle2, Clock } from 'lucide-react';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function ListeningView({ user, onOpenPlans, onOpenFeatureLock }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [selectedMode, setSelectedMode] = useState('practice'); // 'practice' | 'timed_mock'
  const [activeMenu, setActiveMenu] = useState('tests'); // 'tests' | 'podcasts' | 'transcribing' | 'accents' | 'numbers_spelling'

  // Question review flags & active indicator
  const [flaggedIds, setFlaggedIds] = useState(new Set());
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  // Review & Submit confirmation modals
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [confirmSubmitModalOpen, setConfirmSubmitModalOpen] = useState(false);

  // Active attempt session hook
  const {
    attempt,
    contentSet,
    remainingSeconds,
    saveStatus,
    isSubmitting,
    result,
    error,
    startSession,
    updateAnswer,
    submitAttempt,
  } = useAttemptSession({
    skill: 'listening',
    contentSetId: selectedContentId,
    mode: selectedMode,
    user,
    onComplete: () => {
      setIsReviewOpen(true);
      setConfirmSubmitModalOpen(false);
    },
  });

  // Fetch available published listening content sets
  useEffect(() => {
    async function fetchCatalog() {
      setCatalogLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/content/listening`);
        const data = await res.json();
        if (data?.contentSets) {
          setCatalog(data.contentSets);
        }
      } catch (err) {
        console.warn('[ListeningView] Failed to fetch listening catalog:', err);
      } finally {
        setCatalogLoading(false);
      }
    }
    fetchCatalog();
  }, []);

  const handleStartExam = async (contentId, mode) => {
    setSelectedContentId(contentId);
    setSelectedMode(mode);
    setFlaggedIds(new Set());
    await startSession(contentId, mode);
  };

  const handleToggleFlag = (qId) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleJumpToQuestion = (qId) => {
    setActiveQuestionId(qId);
    const el = document.getElementById(`lis-question-${qId}`) || document.getElementById(`question-${qId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Flatten all questions across sections
  const allQuestions = contentSet?.sections?.flatMap((s) => s.questions || []) || [];

  // Count answered items
  const answeredCount = allQuestions.filter((q) => {
    const val = attempt?.answers?.[q.id]?.value !== undefined ? attempt?.answers?.[q.id].value : attempt?.answers?.[q.id];
    return val !== undefined && val !== null && String(val).trim() !== '';
  }).length;

  const unansweredCount = allQuestions.length - answeredCount;

  // Resolve active audio asset and timing manifest
  const audioAsset = contentSet?.audioAsset || contentSet?.assets?.find((a) => a.type === 'audio') || contentSet?.assets?.[0];
  const timingManifest = contentSet?.timingManifest || {
    previewSeconds: 30,
    playbackSeconds: 180,
    checkingSeconds: 120,
  };

  // ---------------------------------------------------------------------------
  // 1. CATALOG / SELECTION VIEW (When no active attempt)
  // ---------------------------------------------------------------------------
  if (!attempt || attempt.status === 'completed') {
    const LISTENING_NAV_ITEMS = [
      { id: 'tests', label: 'Practise Tests', sublabel: 'Cambridge Tests 1–16', icon: Headphones, badge: '1–16' },
      { id: 'podcasts', label: 'Podcast Training', sublabel: 'Academic Lectures', icon: Radio, badge: 'Audio' },
      { id: 'transcribing', label: 'Transcribing', sublabel: 'Micro-Dictation', icon: Volume2, badge: 'Trainer' },
      { id: 'accents', label: 'Accent Recognition', sublabel: 'RP, AU, US, Scottish', icon: Globe, badge: 'Intl' },
      { id: 'numbers_spelling', label: 'Number & Spelling', sublabel: 'Section 1 Speed Sprints', icon: Hash, badge: 'Sprint' },
    ];

    return (
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.25rem 1.5rem' }}>
        {/* 2-Column Responsive Layout: Fixed Sidebar on Left, Content View on Right */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', position: 'relative' }} className="skill-main-layout">
          <SkillSidebarNav
            title="Listening Hub"
            subtitle="Audio Modules"
            items={LISTENING_NAV_ITEMS}
            activeId={activeMenu}
            onSelect={(id) => setActiveMenu(id)}
            accentColor="#a855f7"
            accentRgba="168, 85, 247"
            collapsible={true}
            autoCollapseMs={5000}
          />

          <main style={{ flex: 1, minWidth: 0, contain: 'layout' }}>
            {activeMenu === 'tests' && (
              <div>
                <CambridgeTestExplorer
                  skill="listening"
                  onStartTest={(contentId, mode, meta) => handleStartExam(contentId, mode, meta)}
                  accentColor="#a855f7"
                  accentRgba="168, 85, 247"
                />

                {/* Optional Diagnostic Mocks Drawer */}
                {catalog.length > 0 && (
                  <div
                    style={{
                      marginTop: '2rem',
                      padding: '1.25rem 1.5rem',
                      borderRadius: '16px',
                      background: 'rgba(15, 23, 42, 0.45)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>
                        Additional Diagnostic Practice Forms ({catalog.length})
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #94a3b8)' }}>
                        Verified Cishya Audio Forms
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                      {catalog.map((cs) => {
                        const qCount = cs.sections?.reduce((sum, s) => sum + (s.questions?.length || 0), 0) || 0;
                        const duration = cs.timingPolicy?.durationMinutes || 30;

                        return (
                          <div
                            key={cs.id}
                            style={{
                              padding: '1.15rem',
                              borderRadius: '14px',
                              background: 'rgba(255, 255, 255, 0.02)',
                              border: '1px solid rgba(255, 255, 255, 0.06)',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.7rem', color: '#c084fc', fontWeight: 700 }}>
                                  {cs.scope === 'full_test' ? 'Full Mock' : 'Focused Drill'}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  {duration}m · {qCount} Qs
                                </span>
                              </div>
                              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.75rem' }}>
                                {cs.title}
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button
                                type="button"
                                onClick={() => handleStartExam(cs.id, 'practice')}
                                style={{
                                  flex: 1,
                                  padding: '0.45rem',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                  background: 'transparent',
                                  color: '#cbd5e1',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Practice
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartExam(cs.id, 'timed_mock')}
                                style={{
                                  flex: 1,
                                  padding: '0.45rem',
                                  borderRadius: '8px',
                                  border: 'none',
                                  background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                                  color: '#ffffff',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Strict Mock
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* View 2: Podcast Training */}
            {activeMenu === 'podcasts' && <ListeningPodcastsView />}

            {/* View 3: Transcribing */}
            {activeMenu === 'transcribing' && <ListeningTranscribingView />}

            {/* View 4: Accent Recognition */}
            {activeMenu === 'accents' && <ListeningAccentTrainer />}

            {/* View 5: Number & Spelling Drills */}
            {activeMenu === 'numbers_spelling' && <ListeningNumbersSpellingView />}
          </main>
        </div>

        {/* Post-submission Review Modal if opened */}
        {isReviewOpen && result && (
          <ListeningReviewModal
            result={result}
            contentSet={contentSet}
            onClose={() => setIsReviewOpen(false)}
            onRetry={() => handleStartExam(selectedContentId, selectedMode)}
          />
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. ACTIVE ATTEMPT SESSION VIEW
  // ---------------------------------------------------------------------------
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 75px)',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0.75rem 1rem',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.75rem 1.25rem',
          borderRadius: '16px',
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
          marginBottom: '0.75rem',
        }}
      >
        {/* Left: Title & Mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.25rem' }}>🎧</span>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
              {contentSet?.title || 'IELTS Listening'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
              {attempt.mode === 'timed_mock' ? 'Timed Exam Simulation' : 'Practice Drill'} · Autosave:{' '}
              <span style={{ color: saveStatus === 'saved' ? '#10b981' : saveStatus === 'saving' ? '#38bdf8' : '#f59e0b' }}>
                {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Cached Locally'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Timer & Submit Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {remainingSeconds !== null && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '12px',
                background: remainingSeconds < 180 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(168, 85, 247, 0.15)',
                border: remainingSeconds < 180 ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(168, 85, 247, 0.3)',
                color: remainingSeconds < 180 ? '#ef4444' : '#c084fc',
                fontWeight: 700,
                fontSize: '0.95rem',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span>⏱️</span>
              <span>{formatTimeDisplay(remainingSeconds)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmSubmitModalOpen(true)}
            disabled={isSubmitting}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
            }}
          >
            {isSubmitting ? 'Grading...' : 'Submit Test'}
          </button>
        </div>
      </div>

      {/* Audio Player Component */}
      <div style={{ marginBottom: '0.75rem' }}>
        <ListeningAudioPlayer
          audioAsset={audioAsset}
          timingManifest={timingManifest}
          mode={attempt.mode}
          onPlaybackEnd={() => {
            console.log('[ListeningView] Audio playback ended. Final checking stage active.');
          }}
        />
      </div>

      {/* Main Questions Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 280px',
          gap: '1rem',
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Left: Scrollable Questions Grouped by Section */}
        <div
          style={{
            height: '100%',
            overflowY: 'auto',
            padding: '1rem 1.25rem',
            background: 'rgba(15, 23, 42, 0.4)',
            borderRadius: '20px',
            border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
          }}
        >
          {(contentSet?.sections || []).map((sec, secIdx) => (
            <div key={sec.id || secIdx} style={{ marginBottom: '2.5rem' }}>
              {/* Section Header */}
              <div
                style={{
                  padding: '1rem 1.25rem',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  marginBottom: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      background: 'rgba(168, 85, 247, 0.2)',
                      color: '#c084fc',
                    }}
                  >
                    Part {secIdx + 1}
                  </span>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                    {sec.title}
                  </h2>
                </div>
                {sec.instructions && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-sub, #94a3b8)', margin: '0.5rem 0 0 0', lineHeight: 1.4 }}>
                    {sec.instructions}
                  </p>
                )}
              </div>

              {/* Questions inside Section */}
              {(sec.questions || []).map((q) => {
                const currentVal = attempt.answers?.[q.id]?.value !== undefined
                  ? attempt.answers?.[q.id].value
                  : attempt.answers?.[q.id];

                return (
                  <ListeningQuestionRenderer
                    key={q.id}
                    question={q}
                    value={currentVal}
                    onChange={(val) => updateAnswer(q.id, val)}
                    isFlagged={flaggedIds.has(q.id)}
                    onToggleFlag={() => handleToggleFlag(q.id)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Right: Question Navigator Bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <QuestionNavigator
            questions={allQuestions}
            answers={attempt.answers || {}}
            flaggedQuestionIds={flaggedIds}
            activeQuestionId={activeQuestionId}
            onSelectQuestion={handleJumpToQuestion}
          />

          {/* Tips card */}
          <div
            style={{
              padding: '1rem',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.5)',
              border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
              fontSize: '0.8rem',
              color: 'var(--text-sub, #94a3b8)',
              lineHeight: 1.5,
            }}
          >
            <div style={{ fontWeight: 600, color: '#ffffff', marginBottom: '0.4rem' }}>💡 Listening Strategy</div>
            <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
              <li>Read ahead during the preview window.</li>
              <li>Pay strict attention to word limits (e.g. ONE WORD ONLY).</li>
              <li>Answers appear in chronological order in the recording.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Confirmation Modal Before Submit */}
      {confirmSubmitModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1050,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(5, 8, 16, 0.8)',
            backdropFilter: 'blur(16px)',
            padding: '1rem',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '450px',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              padding: '1.75rem',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎧</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem' }}>
              Submit Listening Assessment
            </h3>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              You have answered <strong style={{ color: '#c084fc' }}>{answeredCount}</strong> of{' '}
              <strong style={{ color: '#ffffff' }}>{allQuestions.length}</strong> questions.
              {unansweredCount > 0 && (
                <span style={{ display: 'block', color: '#f59e0b', marginTop: '0.5rem' }}>
                  ⚠️ {unansweredCount} question{unansweredCount > 1 ? 's are' : ' is'} currently unanswered.
                </span>
              )}
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setConfirmSubmitModalOpen(false)}
                style={{
                  padding: '0.65rem 1.25rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Return to Audio
              </button>
              <button
                type="button"
                onClick={() => submitAttempt()}
                disabled={isSubmitting}
                style={{
                  padding: '0.65rem 1.5rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                {isSubmitting ? 'Grading...' : 'Confirm & Grade'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
