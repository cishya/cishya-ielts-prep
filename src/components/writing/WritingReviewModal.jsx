/**
 * src/components/writing/WritingReviewModal.jsx
 *
 * Authoritative IELTS Academic Writing Assessment Review Modal:
 * - Distinct criteria for Task 1 (TA, CC, LR, GRA) and Task 2 (TR, CC, LR, GRA)
 * - Official 1:2 combined task weighting formula transparency
 * - Evidence-based strengths, limitations, and actionable priority next steps
 * - Read-only submitted essay review
 * Styled with native Cishya luxury optical glass design language.
 */

import React, { useState } from 'react';
import {
  X,
  Award,
  CheckCircle2,
  AlertCircle,
  FileText,
  TrendingUp,
  Info,
} from 'lucide-react';

export default function WritingReviewModal({ isOpen, onClose, result, contentSet }) {
  const [activeTaskTab, setActiveTaskTab] = useState('task1'); // 'task1' | 'task2'

  if (!isOpen || !result) return null;

  const writingEval = result.reviewPayload?.writingEvaluation || result.criterionEstimates || {};
  const task1Result = writingEval.task1 || writingEval.task1Result || result.criterionEstimates?.task1;
  const task2Result = writingEval.task2 || writingEval.task2Result || result.criterionEstimates?.task2;
  const combinedRaw = writingEval.combinedRaw || result.criterionEstimates?.combinedRaw;
  const overallBand = result.bandEstimate;

  const submittedEssay = result.reviewPayload?.submittedEssay || {};
  const t1Text = submittedEssay.task1Text || submittedEssay.task1 || '';
  const t2Text = submittedEssay.task2Text || submittedEssay.task2 || '';

  // Band descriptor label
  const getBandLabel = (band) => {
    if (!band) return 'Unassessed';
    if (band >= 8.5) return 'Expert User (Band 8.5–9.0)';
    if (band >= 7.5) return 'Very Good User (Band 7.5–8.0)';
    if (band >= 6.5) return 'Competent / Good (Band 6.5–7.0)';
    if (band >= 5.5) return 'Modest User (Band 5.5–6.0)';
    if (band >= 4.5) return 'Limited User (Band 4.5–5.0)';
    return 'Extremely Limited (Band < 4.5)';
  };

  const activeResult = activeTaskTab === 'task1' ? task1Result : task2Result;
  const activeEssayText = activeTaskTab === 'task1' ? t1Text : t2Text;

  return (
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
        padding: '1.25rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          maxHeight: '90vh',
          borderRadius: '24px',
          background: '#090d16',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: '#ffffff',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={22} color="#34d399" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                IELTS Academic Writing Assessment
              </h2>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '2px 0 0 0' }}>
                {contentSet?.title || 'Writing Practice Report'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.5rem',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}
        >
          {/* Overall Band Banner */}
          <div
            style={{
              padding: '1.5rem 1.75rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(6, 78, 59, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1.25rem',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  fontWeight: 700,
                  color: '#34d399',
                }}
              >
                {task1Result && task2Result ? 'Combined Official IELTS Writing Band' : 'Task Band Estimate'}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.85rem', marginTop: '0.35rem' }}>
                <span style={{ fontSize: '2.8rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em' }}>
                  {overallBand !== null ? `Band ${Number(overallBand).toFixed(1)}` : 'Provisional'}
                </span>
                <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#a7f3d0' }}>
                  {getBandLabel(overallBand)}
                </span>
              </div>
            </div>

            {/* Weighting Formula Transparency */}
            {task1Result && task2Result && (
              <div
                style={{
                  borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
                  paddingLeft: '1.25rem',
                  fontSize: '0.78rem',
                  color: '#94a3b8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <div style={{ fontWeight: 700, color: '#f8fafc' }}>Official 1:2 IELTS Weighting</div>
                <div style={{ fontFamily: 'monospace', color: '#34d399', fontSize: '0.85rem' }}>
                  (Task 1 + 2 × Task 2) / 3 = {combinedRaw || overallBand}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  T1 Mean: {task1Result.taskMean} · T2 Mean: {task2Result.taskMean}
                </div>
              </div>
            )}
          </div>

          {/* Task Switcher Tabs if both exist */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '4px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              width: 'fit-content',
            }}
          >
            {task1Result && (
              <button
                type="button"
                onClick={() => setActiveTaskTab('task1')}
                style={{
                  padding: '0.45rem 1rem',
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
                Task 1: Summary ({task1Result.wordCount}w) · Band {task1Result.bandEstimate}
              </button>
            )}
            {task2Result && (
              <button
                type="button"
                onClick={() => setActiveTaskTab('task2')}
                style={{
                  padding: '0.45rem 1rem',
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
                Task 2: Essay ({task2Result.wordCount}w) · Band {task2Result.bandEstimate}
              </button>
            )}
          </div>

          {/* Selected Task Evaluation Breakdown */}
          {activeResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Four Distinct IELTS Criteria Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.85rem',
                }}
              >
                {Object.entries(activeResult.criteria || {}).map(([key, crit]) => (
                  <div
                    key={key}
                    style={{
                      padding: '1rem',
                      borderRadius: '16px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          color: '#64748b',
                        }}
                      >
                        {crit.label || key.toUpperCase()}
                      </div>
                      <div
                        style={{
                          fontSize: '1.75rem',
                          fontWeight: 800,
                          color: '#ffffff',
                          marginTop: '0.2rem',
                        }}
                      >
                        {crit.band !== null ? `Band ${Number(crit.band).toFixed(1)}` : '—'}
                      </div>
                    </div>
                    {crit.strengths?.[0] && (
                      <p
                        style={{
                          fontSize: '0.76rem',
                          color: '#94a3b8',
                          margin: 0,
                          lineHeight: 1.45,
                        }}
                      >
                        {crit.strengths[0]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Strengths & Limitations Two-Column Box */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1rem',
                }}
              >
                {/* Strengths */}
                <div
                  style={{
                    padding: '1.25rem',
                    borderRadius: '16px',
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <h4
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#34d399',
                      margin: 0,
                    }}
                  >
                    <CheckCircle2 size={16} color="#34d399" />
                    Observed Strengths
                  </h4>
                  {activeResult.strengths?.length > 0 ? (
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.15rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.4rem',
                        fontSize: '0.82rem',
                        color: '#cbd5e1',
                      }}
                    >
                      {activeResult.strengths.map((s, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: '0.82rem', color: '#64748b', fontStyle: 'italic', margin: 0 }}>
                      No specific strengths recorded.
                    </p>
                  )}
                </div>

                {/* Limitations */}
                <div
                  style={{
                    padding: '1.25rem',
                    borderRadius: '16px',
                    background: 'rgba(245, 158, 11, 0.08)',
                    border: '1px solid rgba(245, 158, 11, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <h4
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#fbbf24',
                      margin: 0,
                    }}
                  >
                    <AlertCircle size={16} color="#fbbf24" />
                    Growth Areas
                  </h4>
                  {activeResult.limitations?.length > 0 ? (
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.15rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.4rem',
                        fontSize: '0.82rem',
                        color: '#cbd5e1',
                      }}
                    >
                      {activeResult.limitations.map((l, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>
                          {l}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: '0.82rem', color: '#64748b', fontStyle: 'italic', margin: 0 }}>
                      No major limitations flagged.
                    </p>
                  )}
                </div>
              </div>

              {/* Priority Actionable Recommendations */}
              {activeResult.priorityActions?.length > 0 && (
                <div
                  style={{
                    padding: '1.25rem',
                    borderRadius: '16px',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  <h4
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#38bdf8',
                      margin: 0,
                    }}
                  >
                    <TrendingUp size={16} color="#38bdf8" />
                    Priority Action Items to Elevate Score
                  </h4>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '0.75rem',
                    }}
                  >
                    {activeResult.priorityActions.map((act, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '12px',
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.35rem',
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span
                            style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: 'rgba(56, 189, 248, 0.2)',
                              color: '#38bdf8',
                              fontSize: '0.7rem',
                            }}
                          >
                            {act.criterion}
                          </span>
                          <span>{act.title}</span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                          {act.action}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Read-Only Submitted Essay Text */}
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: '#94a3b8',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                    paddingBottom: '0.5rem',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <FileText size={15} color="#94a3b8" />
                    Submitted Text ({activeResult.wordCount} words)
                  </span>
                  <span>Minimum target: {activeResult.minWords} words</span>
                </div>
                <div
                  style={{
                    fontSize: '0.86rem',
                    color: '#cbd5e1',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.65,
                    maxHeight: '180px',
                    overflowY: 'auto',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  {activeEssayText || <span style={{ fontStyle: 'italic', color: '#64748b' }}>No essay text provided.</span>}
                </div>
              </div>
            </div>
          )}

          {/* Standard IELTS Disclaimer */}
          <div
            style={{
              padding: '0.85rem 1.1rem',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              fontSize: '0.75rem',
              color: '#64748b',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.65rem',
              lineHeight: 1.55,
            }}
          >
            <Info size={16} color="#64748b" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              This report provides an automated educational practice estimate based on official IELTS Academic band descriptors. Official examination results are certified exclusively by IDP, British Council, and Cambridge Assessment.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '1rem 1.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '0.75rem',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.65rem 1.5rem',
              borderRadius: '12px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#022c22',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.15s ease',
            }}
          >
            Complete Review & Close
          </button>
        </div>
      </div>
    </div>
  );
}
