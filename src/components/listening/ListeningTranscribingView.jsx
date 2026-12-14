/**
 * src/components/listening/ListeningTranscribingView.jsx
 *
 * Micro-Dictation & Transcribing Trainer for IELTS Listening:
 * - Word-for-word dictation exercises across Sections 1 to 4
 * - Instant token-level diff checker detecting missed plurals, past-tense inflections, and typos
 * - Accuracy percentage scoring and immediate feedback
 */

import React, { useState } from 'react';
import { Volume2, Play, CheckCircle2, RotateCcw, AlertTriangle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

const DICTATION_ITEMS = [
  {
    id: 'dt_1',
    section: 'Section 1 (Everyday Social)',
    prompt: 'Listen to the customer confirm their delivery address and apartment details:',
    transcript: 'The package should be delivered to apartment fourteen B, on Wellington Crescent, just opposite the botanical pavilion.',
    difficulty: 'Easy',
    focus: 'Numbers, letter codes, street names'
  },
  {
    id: 'dt_2',
    section: 'Section 2 (Public Context)',
    prompt: 'Listen to the tour coordinator describe the renovation schedule:',
    transcript: 'Visitors must register at the temporary reception desk prior to ten thirty, as safety helmets will be distributed promptly before the guided walkthrough.',
    difficulty: 'Medium',
    focus: 'Time markers, passive voice, compound words'
  },
  {
    id: 'dt_3',
    section: 'Section 3 (Academic Tutorial)',
    prompt: 'Listen to the student discuss their research methodology:',
    transcript: 'Although our initial hypothesis anticipated a positive correlation, the longitudinal survey revealed considerable variance among rural respondents.',
    difficulty: 'Hard',
    focus: 'Concessive clauses, academic vocabulary, inflections'
  },
  {
    id: 'dt_4',
    section: 'Section 4 (University Lecture)',
    prompt: 'Listen to the archaeologist discuss neolithic settlements:',
    transcript: 'Sediment cores extracted from the river basin indicate that cyclical droughts precipitated significant agricultural collapse during the late Bronze Age.',
    difficulty: 'Advanced',
    focus: 'Past-tense endings, scientific terminology, prepositions'
  }
];

export default function ListeningTranscribingView() {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [inputText, setInputText] = useState('');
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1.0);

  const activeItem = DICTATION_ITEMS[activeItemIndex];

  // Play audio snippet via browser TTS
  const handlePlayAudio = (rate = playSpeed) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this device.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activeItem.transcript);
    utterance.rate = rate;
    utterance.lang = 'en-GB';

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const handleStopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const cleanTokens = (str) => {
    return str
      .toLowerCase()
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, '')
      .split(/\s+/)
      .filter(Boolean);
  };

  // Evaluate candidate transcription against target
  const targetTokens = cleanTokens(activeItem.transcript);
  const candidateTokens = cleanTokens(inputText);

  let matchCount = 0;
  const tokenAnalysis = targetTokens.map((targetWord, idx) => {
    const candidateWord = candidateTokens[idx];
    if (candidateWord === targetWord) {
      matchCount++;
      return { word: targetWord, status: 'correct', userWord: candidateWord };
    }
    if (!candidateWord) {
      return { word: targetWord, status: 'missing', userWord: null };
    }
    return { word: targetWord, status: 'incorrect', userWord: candidateWord };
  });

  const accuracyScore = targetTokens.length > 0 ? Math.round((matchCount / targetTokens.length) * 100) : 0;

  const handleNext = () => {
    handleStopAudio();
    setInputText('');
    setHasEvaluated(false);
    setActiveItemIndex((prev) => (prev + 1) % DICTATION_ITEMS.length);
  };

  const handleReset = () => {
    setInputText('');
    setHasEvaluated(false);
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
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(168, 85, 247, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#c084fc',
            }}
          >
            <Volume2 size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Precision Transcribing & Dictation
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Eliminate lost marks from missed plural suffixes, past tense -ed endings, and connected speech
            </p>
          </div>
        </div>
        <span
          style={{
            fontSize: '0.78rem',
            padding: '0.3rem 0.75rem',
            borderRadius: '99px',
            background: 'rgba(168, 85, 247, 0.18)',
            color: '#c084fc',
            fontWeight: 700,
          }}
        >
          Exercise {activeItemIndex + 1} of {DICTATION_ITEMS.length}
        </span>
      </div>

      {/* Main Dictation Interface */}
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '8px',
                background: 'rgba(168, 85, 247, 0.2)',
                color: '#c084fc',
              }}
            >
              {activeItem.section}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
              Difficulty: <strong style={{ color: '#ffffff' }}>{activeItem.difficulty}</strong>
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Sparkles size={13} /> Focus: {activeItem.focus}
          </span>
        </div>

        <p style={{ fontSize: '0.95rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
          {activeItem.prompt}
        </p>

        {/* Audio Player Toolbar */}
        <div
          style={{
            padding: '1.25rem',
            borderRadius: '16px',
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => handlePlayAudio(playSpeed)}
              type="button"
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '12px',
                border: 'none',
                background: isPlaying ? '#ef4444' : 'linear-gradient(135deg, #a855f7, #6366f1)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.88rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                boxShadow: isPlaying ? '0 0 16px rgba(239, 68, 68, 0.4)' : '0 4px 14px rgba(168, 85, 247, 0.4)',
              }}
            >
              {isPlaying ? <RotateCcw size={16} /> : <Play size={16} fill="#ffffff" />}
              {isPlaying ? 'Stop Clip' : 'Play Audio Snippet'}
            </button>

            <button
              onClick={() => handlePlayAudio(0.75)}
              type="button"
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--text-color, #e2e8f0)',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Slow Play (0.75x)
            </button>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted, #94a3b8)' }}>
            Target length: <strong>{targetTokens.length} words</strong>
          </div>
        </div>

        {/* Input Textarea */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.5rem' }}>
            Transcribe what you hear (punctuation optional):
          </label>
          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setHasEvaluated(false);
            }}
            placeholder="Type the exact spoken words here..."
            rows={4}
            style={{
              width: '100%',
              padding: '1rem',
              borderRadius: '14px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontSize: '0.95rem',
              lineHeight: 1.6,
              resize: 'vertical',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
          <button
            onClick={handleReset}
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
            Clear
          </button>
          <button
            onClick={() => setHasEvaluated(true)}
            disabled={!inputText.trim()}
            type="button"
            style={{
              padding: '0.65rem 1.5rem',
              borderRadius: '10px',
              border: 'none',
              background: inputText.trim() ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: inputText.trim() ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <ShieldCheck size={16} /> Check Accuracy
          </button>
        </div>

        {/* Evaluation Output */}
        {hasEvaluated && (
          <div
            style={{
              padding: '1.5rem',
              borderRadius: '16px',
              background: 'rgba(0, 0, 0, 0.35)',
              border: `1px solid ${accuracyScore >= 80 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #94a3b8)', fontWeight: 600 }}>Transcription Score:</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: accuracyScore >= 80 ? '#34d399' : '#f87171' }}>
                  {accuracyScore}%
                </div>
              </div>
              <button
                onClick={handleNext}
                type="button"
                style={{
                  padding: '0.65rem 1.25rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'rgba(168, 85, 247, 0.25)',
                  color: '#c084fc',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                Next Audio Snippet <ArrowRight size={15} />
              </button>
            </div>

            {/* Token-by-Token Match Visualizer */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', marginBottom: '0.5rem', fontWeight: 600 }}>
                Word-by-Word Analysis:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', lineHeight: 1.8 }}>
                {tokenAnalysis.map((tok, i) => {
                  let bg = 'rgba(16, 185, 129, 0.2)';
                  let color = '#34d399';
                  let border = '1px solid rgba(16, 185, 129, 0.4)';

                  if (tok.status === 'missing') {
                    bg = 'rgba(239, 68, 68, 0.15)';
                    color = '#f87171';
                    border = '1px dashed rgba(239, 68, 68, 0.4)';
                  } else if (tok.status === 'incorrect') {
                    bg = 'rgba(234, 179, 8, 0.18)';
                    color = '#facc15';
                    border = '1px solid rgba(234, 179, 8, 0.4)';
                  }

                  return (
                    <span
                      key={i}
                      title={tok.status === 'incorrect' ? `You typed: "${tok.userWord}"` : tok.status}
                      style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        background: bg,
                        color,
                        border,
                        fontSize: '0.88rem',
                        fontWeight: 600,
                      }}
                    >
                      {tok.word}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Official Script Display */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                fontSize: '0.88rem',
                color: '#ffffff',
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: '#c084fc' }}>Official Target: </strong>
              {activeItem.transcript}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
