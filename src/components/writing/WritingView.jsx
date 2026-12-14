/**
 * src/components/writing/WritingView.jsx
 *
 * Primary IELTS Academic Writing Module for Cishya V1:
 * - Content catalog: Task 1 Drills (20m), Task 2 Drills (40m), and Full 60m Mocks
 * - Responsive split-screen workspace: Prompt & Data on left, Distraction-Free Editor on right
 * - Server-enforced persistent countdown timer for timed mocks
 * - Real-time word counter with underlength alert badges (150w / 250w)
 * - Versioned debounced autosave with local draft fallback
 * - Comprehensive confirmation modal before submit
 * - Post-submission review modal with official 1:2 weighting transparency
 * Styled with native Cishya luxury optical glass design language.
 */

import React, { useState, useEffect } from 'react';
import { useAttemptSession } from '../../hooks/useAttemptSession';
import { formatTimeDisplay } from '../../utils/sharedAssessmentSchema';
import WritingPromptView from './WritingPromptView';
import WritingEditor from './WritingEditor';
import WritingReviewModal from './WritingReviewModal';
import SkillSidebarNav from '../common/SkillSidebarNav';
import WritingModelEssaysView from './WritingModelEssaysView';
import WritingTypingExercise from './WritingTypingExercise';
import WritingEssayChecker from './WritingEssayChecker';
import CambridgeTestExplorer from '../common/CambridgeTestExplorer';
import {
  PenTool,
  Clock,
  Award,
  AlertTriangle,
  Send,
  BookOpen,
  Keyboard,
  BarChart2,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Play,
} from 'lucide-react';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function WritingView({ user, onOpenPlans, onOpenFeatureLock }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [selectedMode, setSelectedMode] = useState('practice'); // 'practice' | 'timed_mock'
  const [catalogFilter, setCatalogFilter] = useState('all'); // 'all' | 'mock' | 'task1' | 'task2'
  const [activeMenu, setActiveMenu] = useState('model_essays'); // 'model_essays' | 'typing' | 'task1' | 'task2' | 'exam' | 'checker'

  // Active task tab for full mock session ('task1' | 'task2')
  const [activeTaskTab, setActiveTaskTab] = useState('task1');

  // Mobile view toggle ('prompt' | 'editor')
  const [mobileTab, setMobileTab] = useState('editor');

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
    updateEssay,
    submitAttempt,
  } = useAttemptSession({
    skill: 'writing',
    contentSetId: selectedContentId,
    mode: selectedMode,
    user,
    onComplete: () => {
      setIsReviewOpen(true);
      setConfirmSubmitModalOpen(false);
    },
  });

  // Fetch available published writing content sets
  useEffect(() => {
    async function fetchCatalog() {
      setCatalogLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/content/writing`);
        const data = await res.json();
        if (data?.contentSets) {
          setCatalog(data.contentSets);
        }
      } catch (err) {
        console.warn('[WritingView] Failed to fetch writing catalog:', err);
      } finally {
        setCatalogLoading(false);
      }
    }
    fetchCatalog();
  }, []);

  // When a contentSet loads, determine default active task tab
  useEffect(() => {
    if (contentSet) {
      const hasTask1 = contentSet.sections?.some(
        (s) => s.taskType === 'task1' || s.questions?.some((q) => q.type === 'writing_task1')
      );
      if (hasTask1) {
        setActiveTaskTab('task1');
      } else {
        setActiveTaskTab('task2');
      }
    }
  }, [contentSet]);

  const handleStartExam = async (contentId, mode) => {
    setSelectedContentId(contentId);
    setSelectedMode(mode);
    await startSession(contentId, mode);
  };

  // Resolve active section and prompt details
  const sections = contentSet?.sections || [];
  const task1Section = sections.find(
    (s) => s.taskType === 'task1' || s.questions?.some((q) => q.type === 'writing_task1')
  );
  const task2Section = sections.find(
    (s) => s.taskType === 'task2' || s.questions?.some((q) => q.type === 'writing_task2')
  );

  const isFullMock = Boolean(task1Section && task2Section);

  const currentSection = activeTaskTab === 'task1' ? (task1Section || sections[0]) : (task2Section || sections[0]);
  const currentQuestion = currentSection?.questions?.[0] || null;

  const task1Text = attempt?.essayRevision?.task1Text || '';
  const task2Text = attempt?.essayRevision?.task2Text || '';

  const countWords = (txt) => (txt || '').trim().split(/\s+/).filter(Boolean).length;
  const t1Words = countWords(task1Text);
  const t2Words = countWords(task2Text);

  const isT1Underlength = t1Words < 150;
  const isT2Underlength = t2Words < 250;

  // ---------------------------------------------------------------------------
  // 1. CATALOG / SELECTION VIEW (When no active attempt)
  // ---------------------------------------------------------------------------
  if (!attempt || attempt.status === 'completed') {
    const WRITING_NAV_ITEMS = [
      { id: 'model_essays', label: 'Practise Essays', sublabel: 'Cambridge Tests 1–16', icon: BookOpen, badge: '1–16' },
      { id: 'typing', label: 'Typing Exercise', sublabel: 'Computer WPM Pacer', icon: Keyboard, badge: 'Speed' },
      { id: 'task1', label: 'Task 1 Practise', sublabel: 'Charts & Tables (20m)', icon: BarChart2, badge: '150w' },
      { id: 'task2', label: 'Task 2 Practise', sublabel: 'Discursive Essays (40m)', icon: PenTool, badge: '250w' },
      { id: 'exam', label: 'Exam', sublabel: 'Full 60-min Mock', icon: Award, badge: '60m' },
      { id: 'checker', label: 'Essay Checker', sublabel: '4-Criteria Rubric', icon: ShieldCheck, badge: 'AI' },
    ];

    // Categorized items from catalog
    const task1Items = catalog.filter((item) =>
      item.sections?.some((s) => s.taskType === 'task1' || s.id?.includes('task1')) || item.title?.toLowerCase().includes('task 1')
    );
    const task2Items = catalog.filter((item) =>
      item.sections?.some((s) => s.taskType === 'task2' || s.id?.includes('task2')) || item.title?.toLowerCase().includes('task 2')
    );
    const examItems = catalog.filter((item) =>
      item.scope === 'full_test' || (item.sections && item.sections.length > 1)
    );

    return (
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.25rem 1.5rem' }}>
        {/* 2-Column Responsive Layout: Fixed Sidebar on Left, Content View on Right */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', position: 'relative' }} className="skill-main-layout">
          <SkillSidebarNav
            title="Writing Hub"
            subtitle="Essay Modules"
            items={WRITING_NAV_ITEMS}
            activeId={activeMenu}
            onSelect={(id) => setActiveMenu(id)}
            accentColor="#10b981"
            accentRgba="16, 185, 129"
            collapsible={true}
            autoCollapseMs={5000}
          />

          <main style={{ flex: 1, minWidth: 0, contain: 'layout' }}>
            {/* View 1: Practise Essays (Cambridge Tests 1–16 Academic Essays with Strict & Practise Modes) */}
            {activeMenu === 'model_essays' && (
              <CambridgeTestExplorer
                skill="writing"
                onStartTest={(contentId, mode, meta) => handleStartExam(contentId, mode, meta)}
                accentColor="#10b981"
                accentRgba="16, 185, 129"
              />
            )}

            {/* View 2: Typing Exercise */}
            {activeMenu === 'typing' && <WritingTypingExercise />}

            {/* View 3: Task 1 Practise */}
            {activeMenu === 'task1' && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.4rem',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#34d399',
                      }}
                    >
                      <BarChart2 size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                        IELTS Task 1 Practice Drills ({task1Items.length || 1})
                      </h2>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', margin: '2px 0 0 0' }}>
                        20-minute timed synthesis: Line graphs, Bar charts, Pie charts, Tables, and Maps (150w min)
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '99px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      color: '#10b981',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={13} /> Free Access
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {task1Items.map((item) => {
                    const duration = item.timingPolicy?.durationMinutes || 20;
                    return (
                      <div
                        key={item.id}
                        style={{
                          background: 'rgba(15, 23, 42, 0.65)',
                          backdropFilter: 'blur(16px)',
                          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
                          borderRadius: '20px',
                          padding: '1.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                background: 'rgba(16, 185, 129, 0.18)',
                                color: '#34d399',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                              }}
                            >
                              Task 1 Report
                            </span>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Clock size={13} /> {duration} mins · 150w min
                            </span>
                          </div>

                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem', lineHeight: 1.4 }}>
                            {item.title}
                          </h3>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                            {item.provenance?.notes || 'Synthesize graphical data, identify dominant trends, and draft an objective summary report.'}
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'practice')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              background: 'rgba(255, 255, 255, 0.05)',
                              color: '#ffffff',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                            }}
                          >
                            Untimed Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'timed_mock')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: 'none',
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              color: '#022c22',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.4rem',
                              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                            }}
                          >
                            <Play size={14} fill="#022c22" /> Start Drill (20m)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* View 4: Task 2 Practise */}
            {activeMenu === 'task2' && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.4rem',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#34d399',
                      }}
                    >
                      <PenTool size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                        IELTS Task 2 Practice Drills ({task2Items.length || 1})
                      </h2>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', margin: '2px 0 0 0' }}>
                        40-minute timed discursive essays: Opinion, Discussion, Problem-Solution (250w min)
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '99px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      color: '#10b981',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={13} /> Free Access
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {task2Items.map((item) => {
                    const duration = item.timingPolicy?.durationMinutes || 40;
                    return (
                      <div
                        key={item.id}
                        style={{
                          background: 'rgba(15, 23, 42, 0.65)',
                          backdropFilter: 'blur(16px)',
                          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
                          borderRadius: '20px',
                          padding: '1.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                background: 'rgba(16, 185, 129, 0.18)',
                                color: '#34d399',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                              }}
                            >
                              Task 2 Essay
                            </span>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Clock size={13} /> {duration} mins · 250w min
                            </span>
                          </div>

                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem', lineHeight: 1.4 }}>
                            {item.title}
                          </h3>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                            {item.provenance?.notes || 'Develop a nuanced thesis, construct supported body arguments, and write a decisive conclusion.'}
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'practice')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              background: 'rgba(255, 255, 255, 0.05)',
                              color: '#ffffff',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                            }}
                          >
                            Untimed Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'timed_mock')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: 'none',
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              color: '#022c22',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.4rem',
                              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                            }}
                          >
                            <Play size={14} fill="#022c22" /> Start Drill (40m)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* View 5: Full Exam (60-minute combined mock) */}
            {activeMenu === 'exam' && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.4rem',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#34d399',
                      }}
                    >
                      <Award size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                        Full Academic Writing Mock Exam ({examItems.length || 1})
                      </h2>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', margin: '2px 0 0 0' }}>
                        60-minute combined mock with Task 1 (150w) and Task 2 (250w) with official 1:2 score weighting
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '99px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      color: '#10b981',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={13} /> Free Access
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {examItems.map((item) => {
                    const duration = item.timingPolicy?.durationMinutes || 60;
                    return (
                      <div
                        key={item.id}
                        style={{
                          background: 'rgba(15, 23, 42, 0.65)',
                          backdropFilter: 'blur(16px)',
                          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
                          borderRadius: '20px',
                          padding: '1.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                background: 'rgba(168, 85, 247, 0.18)',
                                color: '#c084fc',
                                border: '1px solid rgba(168, 85, 247, 0.3)',
                              }}
                            >
                              Full 60-Min Mock
                            </span>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Clock size={13} /> {duration} mins · 2 Tasks (400w+)
                            </span>
                          </div>

                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem', lineHeight: 1.4 }}>
                            {item.title}
                          </h3>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #94a3b8)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                            {item.provenance?.notes || 'Complete official British Council simulation with Task 1 report and Task 2 discursive essay.'}
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'practice')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              background: 'rgba(255, 255, 255, 0.05)',
                              color: '#ffffff',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                            }}
                          >
                            Untimed Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartExam(item.id, 'timed_mock')}
                            style={{
                              flex: 1,
                              padding: '0.75rem',
                              borderRadius: '12px',
                              border: 'none',
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              color: '#022c22',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.4rem',
                              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                            }}
                          >
                            <Play size={14} fill="#022c22" /> Start Mock (60m)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* View 6: Essay Checker */}
            {activeMenu === 'checker' && <WritingEssayChecker />}
          </main>
        </div>

        {/* Post-attempt review trigger if previous result is stored */}
        {result && (
          <div
            style={{
              marginTop: '2.5rem',
              padding: '1.25rem 1.75rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(6, 78, 59, 0.3) 0%, rgba(15, 23, 42, 0.6) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <Award size={24} color="#34d399" />
              <div>
                <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#ffffff' }}>
                  Previous Attempt Report Ready
                </div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  {result.bandEstimate ? `Band ${Number(result.bandEstimate).toFixed(1)}` : 'Provisional Score'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsReviewOpen(true)}
              style={{
                padding: '0.6rem 1.4rem',
                borderRadius: '12px',
                fontSize: '0.82rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#022c22',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
              }}
            >
              View Report
            </button>
          </div>
        )}

        {/* Mount Review Modal */}
        <WritingReviewModal
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          result={result}
          contentSet={contentSet}
        />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. ACTIVE EXAM SESSION WORKSPACE
  // ---------------------------------------------------------------------------
  return (
    <div style={{ maxWidth: '1350px', margin: '0 auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Session Navigation Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          padding: '1rem 1.5rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* Title & Mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <PenTool size={18} color="#34d399" />
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              {contentSet?.title || 'IELTS Writing Attempt'}
            </h2>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '2px' }}>
              <span style={{ textTransform: 'uppercase', fontWeight: 700, color: '#34d399', letterSpacing: '0.04em' }}>
                {selectedMode === 'timed_mock' ? 'Timed Academic Mock' : 'Practice Mode'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Full Mock Task Switcher Tabs */}
        {isFullMock && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '4px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTaskTab('task1')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.95rem',
                borderRadius: '9px',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: 'none',
                background: activeTaskTab === 'task1' ? '#10b981' : 'transparent',
                color: activeTaskTab === 'task1' ? '#022c22' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Task 1</span>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: activeTaskTab === 'task1' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.06)',
                  color: activeTaskTab === 'task1' ? '#022c22' : t1Words >= 150 ? '#34d399' : '#fbbf24',
                  fontFamily: 'monospace',
                }}
              >
                {t1Words}/150w
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTaskTab('task2')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.95rem',
                borderRadius: '9px',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: 'none',
                background: activeTaskTab === 'task2' ? '#10b981' : 'transparent',
                color: activeTaskTab === 'task2' ? '#022c22' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Task 2</span>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: activeTaskTab === 'task2' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.06)',
                  color: activeTaskTab === 'task2' ? '#022c22' : t2Words >= 250 ? '#34d399' : '#fbbf24',
                  fontFamily: 'monospace',
                }}
              >
                {t2Words}/250w
              </span>
            </button>
          </div>
        )}

        {/* Right: Timer, Mobile Toggle & Submit Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Synchronized Server Countdown Timer */}
          {remainingSeconds !== null && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '12px',
                border: remainingSeconds < 300
                  ? '1px solid rgba(244, 63, 94, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                background: remainingSeconds < 300
                  ? 'rgba(244, 63, 94, 0.15)'
                  : 'rgba(255, 255, 255, 0.05)',
                color: remainingSeconds < 300 ? '#f43f5e' : '#f8fafc',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              <Clock size={14} />
              <span>{formatTimeDisplay(remainingSeconds)}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="button"
            onClick={() => setConfirmSubmitModalOpen(true)}
            disabled={isSubmitting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.55rem 1.25rem',
              borderRadius: '12px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#022c22',
              border: 'none',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
              opacity: isSubmitting ? 0.6 : 1,
              transition: 'all 0.15s ease',
            }}
          >
            <Send size={14} />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Essay'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Split Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(340px, 1fr) minmax(420px, 1.35fr)',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Prompt & Visuals */}
        <div
          style={{
            borderRadius: '20px',
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '1.5rem',
            maxHeight: 'calc(100vh - 200px)',
            overflowY: 'auto',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}
        >
          <WritingPromptView
            taskType={activeTaskTab}
            taskTitle={currentSection?.title || ''}
            promptText={currentQuestion?.prompt || currentSection?.prompt || ''}
            instructions={currentQuestion?.instructions || ''}
            structuredData={currentQuestion?.structuredData || currentSection?.structuredData || null}
            keyFeatures={currentQuestion?.privateGradingData?.keyFeatures || []}
            keyArguments={currentQuestion?.privateGradingData?.keyArguments || []}
            recommendedMinutes={activeTaskTab === 'task1' ? 20 : 40}
            minWords={activeTaskTab === 'task1' ? 150 : 250}
          />
        </div>

        {/* Right Column: Distraction-Free Editor */}
        <div style={{ height: '100%', minHeight: '560px' }}>
          <WritingEditor
            taskType={activeTaskTab}
            value={activeTaskTab === 'task1' ? task1Text : task2Text}
            onChange={(val) => {
              if (activeTaskTab === 'task1') {
                updateEssay({ task1Text: val, task2Text });
              } else {
                updateEssay({ task1Text, task2Text: val });
              }
            }}
            minWords={activeTaskTab === 'task1' ? 150 : 250}
            saveStatus={saveStatus}
            disabled={isSubmitting}
            placeholder={
              activeTaskTab === 'task1'
                ? 'Begin your Task 1 response here... Summarise the main features, describe trends, and include key data comparisons.'
                : 'Begin your Task 2 essay here... Present a clear thesis, develop cohesive arguments, and state your reasoned conclusion.'
            }
          />
        </div>
      </div>

      {/* Confirmation Submit Modal */}
      {confirmSubmitModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '1.75rem',
              borderRadius: '20px',
              background: '#090d16',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: 'rgba(245, 158, 11, 0.15)',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={20} color="#fbbf24" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>Ready to Submit Essay?</h3>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '2px 0 0 0' }}>
                  Your response will be evaluated against official IELTS criteria.
                </p>
              </div>
            </div>

            {/* Word Count Audit Preview */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                fontSize: '0.82rem',
              }}
            >
              {isFullMock ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8' }}>Task 1 Response:</span>
                    <span
                      style={{
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        color: isT1Underlength ? '#fbbf24' : '#34d399',
                      }}
                    >
                      {t1Words} / 150 words {isT1Underlength && '(Underlength)'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8' }}>Task 2 Essay:</span>
                    <span
                      style={{
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        color: isT2Underlength ? '#fbbf24' : '#34d399',
                      }}
                    >
                      {t2Words} / 250 words {isT2Underlength && '(Underlength)'}
                    </span>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#94a3b8' }}>Total Words Written:</span>
                  <span
                    style={{
                      fontWeight: 700,
                      fontFamily: 'monospace',
                      color: (activeTaskTab === 'task1' ? isT1Underlength : isT2Underlength) ? '#fbbf24' : '#34d399',
                    }}
                  >
                    {activeTaskTab === 'task1' ? t1Words : t2Words} /{' '}
                    {activeTaskTab === 'task1' ? 150 : 250} words
                  </span>
                </div>
              )}
            </div>

            {/* Underlength Warning Notice */}
            {(isT1Underlength || (isFullMock && isT2Underlength)) && (
              <p
                style={{
                  fontSize: '0.78rem',
                  color: '#fef08a',
                  lineHeight: 1.5,
                  background: 'rgba(245, 158, 11, 0.1)',
                  padding: '0.75rem 0.95rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  margin: 0,
                }}
              >
                Notice: Underlength responses will receive standard IELTS length penalties under Task
                Achievement / Task Response.
              </p>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setConfirmSubmitModalOpen(false)}
                style={{
                  padding: '0.55rem 1.1rem',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                Keep Writing
              </button>
              <button
                type="button"
                onClick={async () => {
                  await submitAttempt();
                }}
                disabled={isSubmitting}
                style={{
                  padding: '0.55rem 1.35rem',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#022c22',
                  border: 'none',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                }}
              >
                {isSubmitting ? 'Grading...' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mount Review Modal */}
      <WritingReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        result={result}
        contentSet={contentSet}
      />
    </div>
  );
}
