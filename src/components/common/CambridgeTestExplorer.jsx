/**
 * src/components/common/CambridgeTestExplorer.jsx
 *
 * Dedicated Cambridge IELTS Practice Explorer (Tests 1 to 16).
 * Supports:
 * - Academic Reading (Passages 1, 2, 3)
 * - Academic Listening (Parts 1, 2, 3, 4 with Audio Revive)
 * - Academic Writing (Task 1 Visual Data & Task 2 Discursive Essays)
 *
 * Liquid Glass Theme & Dynamic View-Swap:
 * - Meniscus specular borders, frosted blur & gloss reflections
 * - 16 Test Boxes featuring authentic Cambridge cover artwork with metallic image marks (1 to 16)
 * - Clicking any test box triggers dynamic view-swap:
 *     - Grid is hidden smoothly
 *     - Configuration panel renders in the exact same space
 *     - User can adjust Strict Mode, Practise Mode, or Seperate Mode
 *     - Quick test switcher allows jumping between Tests 1 to 16 directly
 *     - '← Back to Tests' button returns instantly to the main grid
 */

import React, { useState } from 'react';
import { CAMBRIDGE_TESTS, getCambridgeTestDetails } from '../../data/cambridgeCatalog';
import CambridgeBookCover from './CambridgeBookCover';
import {
  BookOpen,
  Headphones,
  PenTool,
  Zap,
  RotateCcw,
  Layers,
  ArrowRight,
  ArrowLeft,
  Play,
  Clock,
} from 'lucide-react';

export default function CambridgeTestExplorer({
  skill = 'reading', // 'reading' | 'listening' | 'writing'
  onStartTest,
  accentColor = '#06b6d4',
  accentRgba = '6, 182, 212',
}) {
  const isReading = skill === 'reading';
  const isWriting = skill === 'writing';
  const isListening = skill === 'listening';

  // Dynamic View-Swap State:
  // selectedTest === null -> Main Grid view of Tests 1 to 16
  // selectedTest !== null -> Configuration panel view for that test
  const [selectedTest, setSelectedTest] = useState(null);
  const [selectedModeType, setSelectedModeType] = useState('practice'); // 'strict' | 'practice' | 'separate'
  const [selectedSectionNum, setSelectedSectionNum] = useState(1); // 1, 2, 3 (or 4 for listening / 1, 2 for writing)

  // Current test resolution
  const activeTestNum = selectedTest || 1;
  const currentTest = getCambridgeTestDetails(skill, activeTestNum);

  const handleSelectTest = (testNum) => {
    setSelectedTest(testNum);
    setSelectedSectionNum(1);
  };

  const handleBackToTests = () => {
    setSelectedTest(null);
  };

  const handleStartStrict = (test) => {
    onStartTest(test.fullId, 'timed_mock', {
      modeType: 'strict',
      title: test.title,
      isFull: true,
      canReviveAudio: false,
    });
  };

  const handleStartPractice = (test) => {
    onStartTest(test.fullId, 'practice', {
      modeType: 'practice',
      title: test.title,
      isFull: true,
      canReviveAudio: isListening,
    });
  };

  const handleStartSection = (test, section) => {
    onStartTest(section.drillId, 'practice', {
      modeType: isWriting ? 'task_drill' : 'section_drill',
      title: `${test.title} (${section.label})`,
      sectionNumber: section.number,
      isFull: false,
      questionsCount: section.questionsCount,
      durationMinutes: section.timeMinutes,
      canReviveAudio: isListening,
    });
  };

  const handleLaunchConfigured = () => {
    if (selectedModeType === 'strict') {
      handleStartStrict(currentTest);
    } else if (selectedModeType === 'practice') {
      handleStartPractice(currentTest);
    } else if (selectedModeType === 'separate') {
      const section = currentTest.sections.find((s) => s.number === selectedSectionNum) || currentTest.sections[0];
      handleStartSection(currentTest, section);
    }
  };

  const getSkillIcon = (size = 24) => {
    if (isReading) return <BookOpen size={size} />;
    if (isWriting) return <PenTool size={size} />;
    return <Headphones size={size} />;
  };

  const getSectionUnitName = () => {
    if (isReading) return 'Passage';
    if (isWriting) return 'Task';
    return 'Part';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* 1. Header Banner styled with pure liquid glass */}
      <div className="cambridge-header-banner glass-panel">
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: '1.5px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            className="cambridge-banner-icon"
            style={{
              background: `linear-gradient(135deg, rgba(${accentRgba}, 0.4) 0%, rgba(255, 255, 255, 0.1) 100%)`,
              border: `1.5px solid rgba(${accentRgba}, 0.55)`,
              boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.4), 0 6px 18px rgba(${accentRgba}, 0.35)`,
            }}
          >
            {getSkillIcon(24)}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <h2
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: 'var(--text-main, #ffffff)',
                  margin: 0,
                  letterSpacing: '-0.3px',
                }}
              >
                {isWriting ? 'Available Practise Essays' : 'Available Practise Tests'}
              </h2>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '99px',
                  background: 'rgba(16, 185, 129, 0.22)',
                  color: '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.45)',
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.2)',
                }}
              >
                Tests 1 – 16
              </span>
            </div>
            <p
              style={{
                fontSize: '0.86rem',
                color: 'var(--text-sub, #cbd5e1)',
                margin: '4px 0 0 0',
                lineHeight: 1.5,
              }}
            >
              {isWriting
                ? 'Cambridge IELTS Academic Writing essays (Tests 1 to 16). Select a test to configure Task 1 & 2 practice modes.'
                : 'Select any Cambridge test below (Tests 1 to 16) to configure your practise mode (Strict Exam, Practise Mode, or Seperate Drill).'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="cambridge-counter-badge">
            {isWriting ? '16 Practice Tests · Task 1 & 2' : '16 Practice Tests · 40 Questions Each'}
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC VIEW-SWAP: Conditional Rendering based on selectedTest */}
      {selectedTest === null ? (
        /* =========================================================================
           VIEW A: MAIN GRID OF TESTS 1 TO 16
           ========================================================================= */
        <div className="cambridge-view-swap-fade" key="grid-view">
          <div className="cambridge-liquid-stage">
            <div className="cambridge-liquid-caustics" />

            {/* Stage Header */}
            <div className="cambridge-stage-header">
              <div className="cambridge-stage-title">
                Cambridge IELTS Tests (Click a test to select & configure)
              </div>
              <span style={{ fontSize: '0.76rem', color: accentColor, fontWeight: 700 }}>
                Showing Tests 1 to 16
              </span>
            </div>

            {/* Test Boxes Grid (1 to 16) */}
            <div
              className="cambridge-book-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '1.25rem',
                position: 'relative',
                zIndex: 1,
                contain: 'layout style',
              }}
            >
              {CAMBRIDGE_TESTS.map((t) => (
                <div
                  key={t.test}
                  onClick={() => handleSelectTest(t.test)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleSelectTest(t.test);
                    }
                  }}
                  className="cambridge-book-box"
                >
                  {/* Top Specular Reflection Line */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '15%',
                      right: '15%',
                      height: '1.5px',
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.7), transparent)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Top Badge & Number */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span
                      className="cambridge-book-badge"
                      style={{
                        background: `rgba(${accentRgba}, 0.2)`,
                        color: accentColor,
                        border: `1px solid rgba(${accentRgba}, 0.35)`,
                      }}
                    >
                      {t.badge}
                    </span>
                    <span className="cambridge-book-year" style={{ fontWeight: 800, color: '#ffffff' }}>
                      Test {t.test < 10 ? `0${t.test}` : t.test}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <div className="cambridge-book-title">
                      Test {t.test}
                    </div>
                    <div className="cambridge-book-subtitle">
                      {t.tag} · Academic {isReading ? 'Reading' : isWriting ? 'Writing' : 'Listening'}
                    </div>
                  </div>

                  {/* Cover Picture with Adjusted Image Mark (1 to 16) */}
                  <div
                    className="cambridge-cover-container"
                    style={{
                      borderRadius: '14px',
                      overflow: 'hidden',
                      background: 'rgba(0, 0, 0, 0.25)',
                      padding: '0.25rem',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.4)',
                      transition: 'transform 0.22s ease',
                    }}
                  >
                    <CambridgeBookCover
                      testNumber={t.test}
                      skill={skill}
                      accentColor={accentColor}
                    />
                  </div>

                  {/* Bottom Card Footer */}
                  <div className="cambridge-book-footer">
                    <span style={{ fontWeight: 500 }}>
                      {isWriting ? 'Task 1 & 2 · 60m' : isReading ? '3 Passages · 40 Qs' : '4 Parts · 40 Qs'}
                    </span>
                    <span
                      className="open-card-pill"
                      style={{
                        color: accentColor,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        transition: 'transform 0.18s ease',
                      }}
                    >
                      Select & Configure <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* =========================================================================
           VIEW B: CONFIGURATION PANEL VIEW IN EXACT SAME SPACE
           ========================================================================= */
        <div className="cambridge-view-swap-fade" key={`config-view-${selectedTest}`}>
          {/* Top Bar with '← Back to Tests' button */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <button
              onClick={handleBackToTests}
              type="button"
              className="cambridge-back-btn"
            >
              <ArrowLeft size={16} />
              <span>← Back to Tests</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: '10px',
                  background: `rgba(${accentRgba}, 0.2)`,
                  color: accentColor,
                  border: `1px solid rgba(${accentRgba}, 0.4)`,
                  boxShadow: `0 2px 10px rgba(${accentRgba}, 0.2)`,
                }}
              >
                Cambridge Academic {isReading ? 'Reading' : isWriting ? 'Writing' : 'Listening'} · Test {selectedTest}
              </span>
            </div>
          </div>

          {/* Configuration Panel in that exact same space */}
          <div
            id="cambridge-mode-adjuster"
            className="cambridge-config-panel glass-panel"
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '10%',
                right: '10%',
                height: '1.5px',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
                pointerEvents: 'none',
              }}
            />

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Adjust Practice & Exam Settings
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main, #ffffff)', margin: '3px 0 0 0', letterSpacing: '-0.3px' }}>
                  Cambridge Academic {isReading ? 'Reading' : isWriting ? 'Writing' : 'Listening'} — Test {selectedTest}
                </h3>
              </div>
              <span
                className="cambridge-config-status-tag"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '10px',
                }}
              >
                Configuring: Test {selectedTest} · {selectedModeType === 'strict' ? 'Strict Mode' : selectedModeType === 'practice' ? 'Practise Mode' : `Seperate (${getSectionUnitName()} ${selectedSectionNum})`}
              </span>
            </div>

            {/* Preview of current test passages / parts / tasks */}
            <div className="cambridge-preview-box">
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)', textTransform: 'uppercase' }}>
                Test {selectedTest} {isWriting ? 'Essay Tasks' : isReading ? 'Passages' : 'Parts'} Preview:
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.5rem' }}>
                {currentTest.sections.map((sec) => (
                  <div key={sec.number} style={{ fontSize: '0.78rem', color: 'var(--text-sub, #cbd5e1)' }}>
                    <strong style={{ color: accentColor }}>{sec.label}:</strong> {sec.title}{' '}
                    {isWriting && sec.minWords && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #64748b)' }}>({sec.minWords}w min)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Adjust Mode (Strict Exam Mode vs Practice Mode vs Separate Practice) */}
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-sub, #cbd5e1)', marginBottom: '0.55rem' }}>
                Choose Practice or Exam Mode for Test {selectedTest}:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
                {/* Mode 1: Strict Exam Mode */}
                <div
                  onClick={() => setSelectedModeType('strict')}
                  className={`cambridge-mode-card ${selectedModeType === 'strict' ? 'active-strict' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, color: '#c084fc', fontSize: '0.94rem' }}>
                      <Zap size={16} fill="#c084fc" /> Strict Mode
                    </span>
                    <input
                      type="radio"
                      name="exam_mode"
                      checked={selectedModeType === 'strict'}
                      onChange={() => setSelectedModeType('strict')}
                      style={{ accentColor: '#a855f7', cursor: 'pointer' }}
                    />
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.45 }}>
                    {isWriting
                      ? 'Timed 60-minute exam simulation (Task 1 + Task 2). Strict countdown timer and band evaluation.'
                      : `Timed mock under strict IELTS rules (${isReading ? '60 mins' : '32 mins'}). Audio plays once without pauses or revival. Band estimate awarded.`}
                  </p>
                </div>

                {/* Mode 2: Practice Mode */}
                <div
                  onClick={() => setSelectedModeType('practice')}
                  className={`cambridge-mode-card ${selectedModeType === 'practice' ? 'active-practice' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, color: accentColor, fontSize: '0.94rem' }}>
                      <RotateCcw size={16} /> Practise Mode
                    </span>
                    <input
                      type="radio"
                      name="exam_mode"
                      checked={selectedModeType === 'practice'}
                      onChange={() => setSelectedModeType('practice')}
                      style={{ accentColor: accentColor, cursor: 'pointer' }}
                    />
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.45 }}>
                    {isWriting
                      ? 'Flexible self-paced essay drafting with live word counter, band guidelines, and instant autosave.'
                      : isListening
                      ? 'Flexible self-paced mock. Audio revive enabled (rewind & replay recordings anytime). Immediate answer checking.'
                      : 'Flexible self-paced mock with untimed options and detailed step-by-step reading evidence.'}
                  </p>
                </div>

                {/* Mode 3: Separate Practice */}
                <div
                  onClick={() => setSelectedModeType('separate')}
                  className={`cambridge-mode-card ${selectedModeType === 'separate' ? 'active-separate' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, color: '#38bdf8', fontSize: '0.94rem' }}>
                      <Layers size={16} /> Seperate Mode
                    </span>
                    <input
                      type="radio"
                      name="exam_mode"
                      checked={selectedModeType === 'separate'}
                      onChange={() => setSelectedModeType('separate')}
                      style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
                    />
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-sub, #94a3b8)', margin: 0, lineHeight: 1.45 }}>
                    {isWriting
                      ? 'Drill Task 1 only (20 mins, 150w min) or Task 2 only (40 mins, 250w min).'
                      : `Target an individual ${isReading ? 'passage (Passage 1, 2, or 3)' : 'part (Part 1, 2, 3, or 4)'} without having to complete all 40 questions.`}
                  </p>
                </div>
              </div>
            </div>

            {/* If Separate Practice is selected, show section / task selector */}
            {selectedModeType === 'separate' && (
              <div className="cambridge-separate-box">
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  Choose specific {getSectionUnitName().toLowerCase()} to drill:
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.6rem' }}>
                  {currentTest.sections.map((sec) => {
                    const isSecActive = sec.number === selectedSectionNum;
                    return (
                      <button
                        key={sec.number}
                        type="button"
                        onClick={() => setSelectedSectionNum(sec.number)}
                        className={`cambridge-separate-btn ${isSecActive ? 'active' : ''}`}
                      >
                        <div className="title" style={{ fontWeight: 800 }}>
                          {sec.label} ({sec.timeMinutes}m {isWriting ? `· ${sec.minWords}w` : `· ${sec.questionsCount} Qs`})
                        </div>
                        <div className="sub" style={{ fontSize: '0.72rem', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {sec.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Launch Action Bar */}
            <div className="cambridge-ready-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted, #94a3b8)' }}>
                Ready to practise: <strong>Cambridge Academic {isReading ? 'Reading' : isWriting ? 'Writing' : 'Listening'} · Test {selectedTest}</strong>
                {selectedModeType === 'separate' && ` (${getSectionUnitName()} ${selectedSectionNum})`}
              </div>

              <button
                onClick={handleLaunchConfigured}
                type="button"
                style={{
                  padding: '0.85rem 2.2rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: selectedModeType === 'strict'
                    ? 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)'
                    : `linear-gradient(135deg, ${accentColor} 0%, #3b82f6 100%)`,
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  boxShadow: selectedModeType === 'strict'
                    ? '0 6px 22px rgba(168, 85, 247, 0.45)'
                    : `0 6px 22px rgba(${accentRgba}, 0.45)`,
                  transition: 'all 0.18s ease',
                }}
              >
                <Play size={16} fill="#ffffff" />
                {selectedModeType === 'strict'
                  ? `Start Strict Exam (${currentTest.durationMinutes}m)`
                  : selectedModeType === 'practice'
                  ? `Start Test ${selectedTest} Practise`
                  : `Start ${getSectionUnitName()} ${selectedSectionNum} Drill`}
              </button>
            </div>
          </div>

          {/* Quick Single-Test Summary Card */}
          <div style={{ marginTop: '1.75rem' }}>
            <div className="cambridge-stage-title" style={{ marginBottom: '0.85rem' }}>
              Test {selectedTest} Quick Overview
            </div>

            <div style={{ maxWidth: '420px' }}>
              <div className="cambridge-test-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '2px 9px',
                        borderRadius: '8px',
                        background: `rgba(${accentRgba}, 0.2)`,
                        color: accentColor,
                        border: `1px solid rgba(${accentRgba}, 0.35)`,
                      }}
                    >
                      Test {selectedTest}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={13} /> {currentTest.durationMinutes} mins · {isWriting ? 'Task 1 & 2' : `${currentTest.totalQuestions} Questions`}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.75rem 0', lineHeight: 1.4 }}>
                    {currentTest.title}
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1.25rem' }}>
                    {currentTest.sections.map((sec) => (
                      <div
                        key={sec.number}
                        className="section-row"
                        style={{
                          fontSize: '0.74rem',
                          color: 'var(--text-sub, #cbd5e1)',
                          padding: '0.35rem 0.65rem',
                          borderRadius: '8px',
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '220px' }}>
                          <strong style={{ color: accentColor }}>{sec.label}:</strong> {sec.title}
                        </span>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #64748b)', flexShrink: 0, marginLeft: '0.4rem' }}>
                          {isWriting ? `${sec.minWords}w` : `${sec.questionsCount} Qs`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <button
                    onClick={() => handleStartStrict(currentTest)}
                    type="button"
                    style={{
                      flex: 1,
                      padding: '0.6rem 0.65rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.3rem',
                      boxShadow: '0 4px 12px rgba(168, 85, 247, 0.3)',
                    }}
                  >
                    <Zap size={12} fill="#ffffff" /> Strict Mode
                  </button>

                  <button
                    onClick={() => handleStartPractice(currentTest)}
                    type="button"
                    className="practice-btn"
                    style={{
                      flex: 1,
                      padding: '0.6rem 0.65rem',
                      borderRadius: '10px',
                      border: `1px solid rgba(${accentRgba}, 0.4)`,
                      background: `rgba(${accentRgba}, 0.15)`,
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <RotateCcw size={12} /> Practise Mode
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Liquid Glass Dynamic View-Swap Transitions & Hover Effects */}
      <style>{`
        @keyframes viewSwapFadeIn {
          0% {
            opacity: 0;
            transform: translateY(8px);
          }
          100% {
            opacity: 1;
            transform: none;
          }
        }
        .cambridge-view-swap-fade {
          animation: viewSwapFadeIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .cambridge-back-btn:hover {
          background: rgba(255, 255, 255, 0.22) !important;
          color: #ffffff !important;
          border-color: rgba(255, 255, 255, 0.4) !important;
          transform: translateX(-3px);
        }
        .cambridge-book-box:hover {
          border-color: rgba(${accentRgba}, 0.55) !important;
          transform: translateY(-4px);
          box-shadow: 
            inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.4),
            inset 0 -1.5px 2px 0 rgba(0, 0, 0, 0.35),
            0 18px 45px -8px rgba(0, 0, 0, 0.65),
            0 0 25px rgba(${accentRgba}, 0.35) !important;
        }
        .cambridge-book-box:hover .cambridge-cover-container {
          transform: scale(1.02);
        }
        .cambridge-book-box:hover .open-card-pill {
          transform: translateX(3px);
        }
        .cambridge-test-tab.active {
          background: rgba(${accentRgba}, 0.25) !important;
          border-color: rgba(${accentRgba}, 0.6) !important;
          color: #ffffff !important;
          box-shadow: 0 0 15px rgba(${accentRgba}, 0.35);
        }
        .cambridge-test-card:hover {
          transform: translateY(-3px);
          border-color: rgba(${accentRgba}, 0.4) !important;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3), 0 14px 38px rgba(0, 0, 0, 0.5) !important;
        }
      `}</style>
    </div>
  );
}
