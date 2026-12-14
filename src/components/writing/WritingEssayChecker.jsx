/**
 * src/components/writing/WritingEssayChecker.jsx
 *
 * Instant IELTS Essay Checker & Rubric Analyzer:
 * - Real-time analysis for IELTS Writing Task 1 (150 words) and Task 2 (250 words)
 * - Evaluates all 4 official IELTS criteria: TR/TA, CC, LR, and GRA
 * - Highlights Band 8+ academic collocations, detects basic overused words with upgrades
 * - Calculates paragraph count, average sentence length, and discourse marker diversity
 * - Generates an honest provisional Band score with actionable feedback
 */

import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Award, AlertTriangle, ArrowRight, BookOpen, Layers, ShieldCheck, RefreshCw } from 'lucide-react';

const ADVANCED_ACADEMIC_TERMS = [
  'furthermore', 'moreover', 'nevertheless', 'consequently', 'subsequently',
  'inexorable', 'precipitate', 'substantiate', 'catalyst', 'paradigm',
  'prohibitive', 'burgeoning', 'remediation', 'mitigate', 'decentralization',
  'indispensable', 'paramount', 'pivotal', 'comprehensive', 'sophisticated',
  'trajectory', 'manifest', 'delineates', 'stark contrast', 'exponentially',
  'predominantly', 'underpinned', 'disparity', 'equilibrium', 'sustainable'
];

const BASIC_WORD_UPGRADES = [
  { word: 'very', upgrade: 'exceptionally / substantially / profoundly' },
  { word: 'good', upgrade: 'advantageous / beneficial / commendable' },
  { word: 'bad', upgrade: 'detrimental / adverse / deleterious' },
  { word: 'big', upgrade: 'substantial / momentous / extensive' },
  { word: 'important', upgrade: 'paramount / indispensable / vital' },
  { word: 'a lot', upgrade: 'a multitude of / a significant proportion' },
  { word: 'think', upgrade: 'contend / assert / posit / maintain' },
  { word: 'help', upgrade: 'facilitate / bolster / expedite' }
];

const DISCOURSE_CATEGORIES = {
  additive: ['furthermore', 'moreover', 'in addition', 'additionally'],
  contrast: ['however', 'nevertheless', 'on the other hand', 'conversely', 'although', 'whereas', 'in contrast'],
  causal: ['consequently', 'as a result', 'therefore', 'thus', 'hence', 'due to', 'owing to'],
  exemplifying: ['for instance', 'for example', 'to illustrate', 'such as', 'a case in point'],
  sequencing: ['firstly', 'secondly', 'to begin with', 'subsequently', 'finally', 'in conclusion']
};

export default function WritingEssayChecker() {
  const [taskType, setTaskType] = useState('task2'); // 'task1' | 'task2'
  const [essayText, setEssayText] = useState('');
  const [promptText, setPromptText] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  const minWords = taskType === 'task1' ? 150 : 250;

  const handleAnalyze = () => {
    if (!essayText.trim()) return;

    const words = essayText.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Split paragraphs
    const paragraphs = essayText.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    const paragraphCount = paragraphs.length;

    // Sentences
    const sentences = essayText.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const sentenceCount = Math.max(1, sentences.length);
    const avgSentenceLength = Math.round(wordCount / sentenceCount);

    const lowerEssay = essayText.toLowerCase();

    // Advanced words found
    const advancedFound = ADVANCED_ACADEMIC_TERMS.filter((term) => lowerEssay.includes(term));

    // Basic overused words found
    const basicFound = BASIC_WORD_UPGRADES.filter((b) => {
      const regex = new RegExp(`\\b${b.word}\\b`, 'i');
      return regex.test(lowerEssay);
    });

    // Discourse markers found across categories
    let markerCategoriesCount = 0;
    const foundMarkers = [];
    Object.entries(DISCOURSE_CATEGORIES).forEach(([category, markers]) => {
      const foundInCat = markers.filter((m) => lowerEssay.includes(m));
      if (foundInCat.length > 0) {
        markerCategoriesCount++;
        foundMarkers.push(...foundInCat);
      }
    });

    // Scoring heuristics
    // 1. Task Response (base 6.0)
    let trScore = 6.0;
    if (wordCount >= minWords) trScore += 1.0;
    else if (wordCount >= minWords * 0.8) trScore += 0.25;
    else trScore -= 1.0;

    if (paragraphCount >= (taskType === 'task1' ? 3 : 4)) trScore += 0.5;
    else if (paragraphCount <= 1) trScore -= 1.0;

    // 2. Coherence & Cohesion (base 5.5)
    let ccScore = 5.5;
    if (markerCategoriesCount >= 3) ccScore += 1.5;
    else if (markerCategoriesCount >= 2) ccScore += 0.75;
    else if (markerCategoriesCount === 1) ccScore += 0.25;
    else ccScore -= 0.5;

    // 3. Lexical Resource (base 5.5)
    let lrScore = 5.5;
    if (advancedFound.length >= 5) lrScore += 2.0;
    else if (advancedFound.length >= 3) lrScore += 1.25;
    else if (advancedFound.length >= 1) lrScore += 0.5;

    if (basicFound.length > 2) lrScore -= 0.5;

    // 4. Grammatical Range & Accuracy (base 6.0)
    let graScore = 6.0;
    if (avgSentenceLength >= 15 && avgSentenceLength <= 28) graScore += 1.0;
    else if (avgSentenceLength < 10) graScore -= 0.5;

    // Clamp bands 3.0 to 9.0 in 0.5 increments
    const clampBand = (val) => Math.min(9.0, Math.max(3.5, Math.round(val * 2) / 2));

    const finalTR = clampBand(trScore);
    const finalCC = clampBand(ccScore);
    const finalLR = clampBand(lrScore);
    const finalGRA = clampBand(graScore);

    const overallBand = Math.round(((finalTR + finalCC + finalLR + finalGRA) / 4) * 2) / 2;

    setAnalysisResult({
      wordCount,
      minWords,
      paragraphCount,
      sentenceCount,
      avgSentenceLength,
      advancedFound,
      basicFound,
      foundMarkers,
      markerCategoriesCount,
      tr: finalTR,
      cc: finalCC,
      lr: finalLR,
      gra: finalGRA,
      overallBand,
    });
  };

  const handleClear = () => {
    setEssayText('');
    setAnalysisResult(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399',
            }}
          >
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Deterministic IELTS Essay Checker
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Paste your Task 1 report or Task 2 essay for instant 4-criteria IELTS evaluation
            </p>
          </div>
        </div>

        {/* Task Switcher Pill */}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {[
            { id: 'task1', label: 'Task 1 (150w min)' },
            { id: 'task2', label: 'Task 2 (250w min)' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTaskType(t.id);
                setAnalysisResult(null);
              }}
              type="button"
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                border: taskType === t.id ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                background: taskType === t.id ? '#10b981' : 'rgba(255, 255, 255, 0.04)',
                color: taskType === t.id ? '#022c22' : 'var(--text-muted, #94a3b8)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Checker Form */}
      <div
        className="glass-panel"
        style={{
          padding: '1.75rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
        }}
      >
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.4rem' }}>
            Exam Prompt (Optional):
          </label>
          <input
            type="text"
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="e.g. Some people think universities should prioritize technical skills over humanities..."
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#ffffff' }}>
              Your Draft / Pasted Essay:
            </label>
            <span style={{ fontSize: '0.78rem', color: essayText.trim().split(/\s+/).filter(Boolean).length >= minWords ? '#34d399' : '#f87171' }}>
              {essayText.trim().split(/\s+/).filter(Boolean).length} / {minWords} words minimum
            </span>
          </div>

          <textarea
            value={essayText}
            onChange={(e) => {
              setEssayText(e.target.value);
              setAnalysisResult(null);
            }}
            placeholder="Paste your essay here to check Task Response, Cohesion, Vocabulary quality, and Grammar..."
            rows={12}
            style={{
              width: '100%',
              padding: '1.15rem',
              borderRadius: '14px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontSize: '0.95rem',
              lineHeight: 1.7,
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            onClick={handleClear}
            type="button"
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'transparent',
              color: 'var(--text-muted, #94a3b8)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            Clear Text
          </button>
          <button
            onClick={handleAnalyze}
            disabled={!essayText.trim()}
            type="button"
            style={{
              padding: '0.65rem 1.75rem',
              borderRadius: '10px',
              border: 'none',
              background: essayText.trim() ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'rgba(255, 255, 255, 0.08)',
              color: '#022c22',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: essayText.trim() ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: essayText.trim() ? '0 4px 14px rgba(168, 85, 247, 0.3)' : 'none',
            }}
          >
            <Sparkles size={16} fill="#022c22" /> Evaluate Essay
          </button>
        </div>

        {/* Detailed Assessment Results */}
        {analysisResult && (
          <div
            style={{
              padding: '1.75rem',
              borderRadius: '16px',
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          >
            {/* Overall Score Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
                  Provisional IELTS Band Score
                </span>
                <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#ffffff' }}>
                  Band {Number(analysisResult.overallBand).toFixed(1)}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #94a3b8)' }}>Word Count</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: analysisResult.wordCount >= analysisResult.minWords ? '#34d399' : '#f87171' }}>
                    {analysisResult.wordCount} words
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #94a3b8)' }}>Paragraphs</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                    {analysisResult.paragraphCount}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #94a3b8)' }}>Avg Sentence</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                    {analysisResult.avgSentenceLength} words
                  </div>
                </div>
              </div>
            </div>

            {/* Four Criteria Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>Task Response (TR)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0' }}>Band {analysisResult.tr.toFixed(1)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub, #94a3b8)' }}>
                  {analysisResult.wordCount >= analysisResult.minWords ? '✓ Length requirement satisfied' : '⚠️ Underlength penalty applied'}
                </div>
              </div>

              <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700 }}>Coherence & Cohesion (CC)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0' }}>Band {analysisResult.cc.toFixed(1)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub, #94a3b8)' }}>
                  {analysisResult.markerCategoriesCount} connective categories detected
                </div>
              </div>

              <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: '#c084fc', fontWeight: 700 }}>Lexical Resource (LR)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0' }}>Band {analysisResult.lr.toFixed(1)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub, #94a3b8)' }}>
                  {analysisResult.advancedFound.length} Band 8+ academic items
                </div>
              </div>

              <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: '#facc15', fontWeight: 700 }}>Grammar Range (GRA)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0' }}>Band {analysisResult.gra.toFixed(1)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub, #94a3b8)' }}>
                  {analysisResult.avgSentenceLength} words/sentence flow
                </div>
              </div>
            </div>

            {/* Collocations & Basic Word Alerts */}
            {analysisResult.advancedFound.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', marginBottom: '0.5rem' }}>
                  ✓ Band 8+ Academic Collocations Found:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {analysisResult.advancedFound.map((term, i) => (
                    <span key={i} style={{ padding: '0.2rem 0.55rem', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '0.78rem', fontWeight: 600 }}>
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysisResult.basicFound.length > 0 && (
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#facc15', marginBottom: '0.5rem' }}>
                  💡 Overused Words to Upgrade:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {analysisResult.basicFound.map((item, i) => (
                    <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-sub, #cbd5e1)' }}>
                      Replace &ldquo;<strong style={{ color: '#f87171' }}>{item.word}</strong>&rdquo; with <strong style={{ color: '#34d399' }}>{item.upgrade}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
