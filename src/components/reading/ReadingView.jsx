/**
 * src/components/reading/ReadingView.jsx
 *
 * Primary IELTS Academic Reading Module for Cishya V1:
 * - Content catalog: Practice drills vs Timed Academic mocks
 * - Split-screen responsive layout (passage on left, questions on right)
 * - Highlighter & font scale tools
 * - Server-enforced persistent countdown timer for timed mocks
 * - Versioned debounced autosave
 * - Question navigator with answered & flagged status
 * - Post-submission review with passage evidence & explanations
 */

import React, { useState, useEffect } from 'react';
import { useAttemptSession } from '../../hooks/useAttemptSession';
import { formatTimeDisplay } from '../../utils/sharedAssessmentSchema';
import ReadingPassageView from './ReadingPassageView';
import ReadingQuestionRenderer from './ReadingQuestionRenderer';
import QuestionNavigator from './QuestionNavigator';
import ReadingReviewModal from './ReadingReviewModal';
import SkillSidebarNav from '../common/SkillSidebarNav';
import ReadingArticlesView from './ReadingArticlesView';
import ReadingSpeedTrainer from './ReadingSpeedTrainer';
import ReadingGuessMeaning from './ReadingGuessMeaning';
import ReadingSkimmingTrainer from './ReadingSkimmingTrainer';
import ReadingVocabContext from './ReadingVocabContext';
import CambridgeTestExplorer from '../common/CambridgeTestExplorer';
import { BookOpen, FileText, Zap, Brain, Eye, Bookmark, Play, CheckCircle2, Award, Clock } from 'lucide-react';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function ReadingView({ user, onOpenPlans, onOpenFeatureLock }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [selectedMode, setSelectedMode] = useState('practice'); // 'practice' | 'timed_mock'
  const [activeMenu, setActiveMenu] = useState('tests'); // 'tests' | 'articles' | 'speed_reading' | 'guess_meaning' | 'skimming' | 'vocab_context'

  // Mobile tab toggle ('passage' | 'questions')
  const [mobileTab, setMobileTab] = useState('passage');

  // Question review flags
  const [flaggedIds, setFlaggedIds] = useState(new Set());
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  // Review modal open state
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
    skill: 'reading',
    contentSetId: selectedContentId,
    mode: selectedMode,
    user,
    onComplete: () => {
      setIsReviewOpen(true);
      setConfirmSubmitModalOpen(false);
    },
  });

  // Fetch available published reading content sets on load
  useEffect(() => {
    async function fetchCatalog() {
      setCatalogLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/content/reading`);
        const data = await res.json();
        if (data?.contentSets) {
          setCatalog(data.contentSets);
        }
      } catch (err) {
        console.warn('[ReadingView] Failed to fetch reading catalog:', err);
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
    setMobileTab('questions');
    const el = document.getElementById(`question-${qId}`);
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

  // ---------------------------------------------------------------------------
  // 1. CATALOG / SELECTION VIEW (When no active attempt)
  // ---------------------------------------------------------------------------
  if (!attempt || attempt.status === 'completed') {
    const READING_NAV_ITEMS = [
      { id: 'tests', label: 'Practise Tests', sublabel: 'Cambridge Tests 1–16', icon: BookOpen, badge: '1–16' },
      { id: 'articles', label: 'Articles', sublabel: 'Academic Reader', icon: FileText, badge: 'Hot' },
      { id: 'speed_reading', label: 'Speed Reading', sublabel: 'WPM RSVP Pacer', icon: Zap, badge: 'Trainer' },
      { id: 'guess_meaning', label: 'Guess Meaning', sublabel: 'Context Clues Quiz', icon: Brain, badge: 'Vocab' },
      { id: 'skimming', label: 'Skimming & Scanning', sublabel: 'Timed Fact Sprint', icon: Eye, badge: 'Drill' },
      { id: 'vocab_context', label: 'Vocabulary in Context', sublabel: 'Band 8+ Collocations', icon: Bookmark, badge: 'Bank' },
    ];

    return (
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.25rem 1.5rem' }}>
        {/* 2-Column Responsive Layout: Fixed Sidebar on Left, Content View on Right */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', position: 'relative' }} className="skill-main-layout">
          <SkillSidebarNav
            title="Reading Hub"
            subtitle="Practice Modules"
            items={READING_NAV_ITEMS}
            activeId={activeMenu}
            onSelect={(id) => setActiveMenu(id)}
            accentColor="#06b6d4"
            accentRgba="6, 182, 212"
            collapsible={true}
            autoCollapseMs={5000}
          />

          <main style={{ flex: 1, minWidth: 0, contain: 'layout' }}>
            {/* View 1: Practise Tests (Cambridge Tests 1–16 with Strict Mode, Practice Mode & Separate Section Drills) */}
            {activeMenu === 'tests' && (
              <div>
                <CambridgeTestExplorer
                  skill="reading"
                  onStartTest={(contentId, mode, meta) => handleStartExam(contentId, mode, meta)}
                  accentColor="#06b6d4"
                  accentRgba="6, 182, 212"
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
                        Verified Cishya Academic Forms
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                      {catalog.map((cs) => {
                        const qCount = cs.sections?.reduce((sum, s) => sum + (s.questions?.length || 0), 0) || 0;
                        const duration = cs.timingPolicy?.durationMinutes || 20;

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
                                <span style={{ fontSize: '0.7rem', color: '#06b6d4', fontWeight: 700 }}>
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
                                  background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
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

            {/* View 2: Articles */}
            {activeMenu === 'articles' && <ReadingArticlesView />}

            {/* View 3: Speed Reading */}
            {activeMenu === 'speed_reading' && <ReadingSpeedTrainer />}

            {/* View 4: Guess Meaning */}
            {activeMenu === 'guess_meaning' && <ReadingGuessMeaning />}

            {/* View 5: Skimming & Scanning */}
            {activeMenu === 'skimming' && <ReadingSkimmingTrainer />}

            {/* View 6: Vocabulary in Context */}
            {activeMenu === 'vocab_context' && <ReadingVocabContext />}
          </main>
        </div>

        {/* Post-submission Review Modal if opened */}
        {isReviewOpen && result && (
          <ReadingReviewModal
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
  // 2. ACTIVE ATTEMPT SESSION VIEW (Split View Desktop, Tabs on Mobile)
  // ---------------------------------------------------------------------------
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 75px)',
        padding: '0.75rem 1.25rem',
        boxSizing: 'border-box',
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
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
          marginBottom: '0.75rem',
        }}
      >
        {/* Left: Title & Mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.2rem' }}>📖</span>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
              {contentSet?.title || 'Academic Reading'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
              {attempt.mode === 'timed_mock' ? 'Timed Exam Simulation' : 'Practice Drill'} · Autosave:{' '}
              <span style={{ color: saveStatus === 'saved' ? '#10b981' : saveStatus === 'saving' ? '#38bdf8' : '#f59e0b' }}>
                {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Cached Locally'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Mobile Switcher (hidden on desktop) */}
        <div className="mobile-only-tab-switch" style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setMobileTab('passage')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: mobileTab === 'passage' ? '1px solid #06b6d4' : '1px solid rgba(255,255,255,0.08)',
              background: mobileTab === 'passage' ? 'rgba(6,182,212,0.2)' : 'transparent',
              color: mobileTab === 'passage' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Passage
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('questions')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: mobileTab === 'questions' ? '1px solid #06b6d4' : '1px solid rgba(255,255,255,0.08)',
              background: mobileTab === 'questions' ? 'rgba(6,182,212,0.2)' : 'transparent',
              color: mobileTab === 'questions' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Questions ({answeredCount}/{allQuestions.length})
          </button>
        </div>

        {/* Right: Timer & Submit Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Persistent countdown timer for timed mock */}
          {remainingSeconds !== null && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '12px',
                background: remainingSeconds < 300 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(6, 182, 212, 0.1)',
                border: remainingSeconds < 300 ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(6, 182, 212, 0.3)',
                color: remainingSeconds < 300 ? '#ef4444' : '#06b6d4',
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

      {/* Main Split Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem',
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Left Column: Passage View */}
        <div
          style={{
            height: '100%',
            minHeight: 0,
          }}
        >
          <ReadingPassageView
            title={contentSet?.sections?.[0]?.title}
            passageText={contentSet?.sections?.[0]?.passage}
          />
        </div>

        {/* Right Column: Questions & Navigator */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minHeight: 0,
            gap: '0.75rem',
          }}
        >
          {/* Question Navigator Bar */}
          <QuestionNavigator
            questions={allQuestions}
            answers={attempt.answers || {}}
            flaggedQuestionIds={flaggedIds}
            activeQuestionId={activeQuestionId}
            onSelectQuestion={handleJumpToQuestion}
          />

          {/* Scrollable Questions List */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1rem',
              background: 'rgba(15, 23, 42, 0.4)',
              borderRadius: '20px',
              border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
            }}
          >
            {allQuestions.map((q) => {
              const currentVal = attempt.answers?.[q.id]?.value !== undefined
                ? attempt.answers?.[q.id].value
                : attempt.answers?.[q.id];

              return (
                <ReadingQuestionRenderer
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
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem' }}>
              Confirm Test Submission
            </h3>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              You have answered <strong style={{ color: '#06b6d4' }}>{answeredCount}</strong> of{' '}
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
                Return to Test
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
