/**
 * src/components/listening/ListeningAccentTrainer.jsx
 *
 * International Accent Recognition Trainer for IELTS Listening:
 * - British (RP / Estuary), Australian, North American, and Scottish accent discrimination
 * - Phonetic shifts: non-rhotic vowels, flapped 't', intrusive 'r', and vocabulary variance
 * - Interactive listening identification quizzes with phonetic breakdowns
 */

import React, { useState } from 'react';
import { Globe, Play, Volume2, CheckCircle2, RotateCcw, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';

const ACCENT_DRILLS = [
  {
    id: 'acc_1',
    accent: 'Australian English',
    targetLang: 'en-AU',
    phrase: "Let's check the timetable for the ferry to Manly tomorrow afternoon.",
    quizPrompt: "Listen to the pronunciation of 'timetable' and 'afternoon':",
    options: [
      'Australian accent — wide diphthongs with open vowel shifts',
      'Standard British RP — received pronunciation with non-rhotic long /ɑː/',
      'North American — flapped alveolar tap with rhotic vowel coloring',
      'Scottish English — tapped alveolar rhotic'
    ],
    correct: 0,
    phoneticTip: 'In Australian English, diphthongs like /aɪ/ (time) and /eɪ/ (day) start with a lower and more back tongue position, sounding distinct from British RP.'
  },
  {
    id: 'acc_2',
    accent: 'British Received Pronunciation (RP)',
    targetLang: 'en-GB',
    phrase: 'The schedule for the laboratory orientation has been postponed indefinitely.',
    quizPrompt: "How does the speaker pronounce 'schedule' and 'laboratory'?",
    options: [
      "British RP: 'shedule' (/ˈʃɛdjuːl/) and 'lab-OR-at-ri'",
      "American English: 'skedule' (/ˈskɛdʒuːl/) and 'LAB-ra-tor-y'",
      "Australian English: flat vowel shift with flapped 't'",
      "South African English: centralized vowels"
    ],
    correct: 0,
    phoneticTip: "British IELTS speakers standardly use the 'sh' (/ʃ/) onset for 'schedule', whereas North American speakers standardly use 'sk' (/sk/)."
  },
  {
    id: 'acc_3',
    accent: 'North American English',
    targetLang: 'en-US',
    phrase: 'The city water authority recorded unprecedented levels of particulate matter in the reservoir.',
    quizPrompt: "Listen to the word 'water' and 'particulate':",
    options: [
      "Flapped 't' (alveolar flap [ɾ]) characteristic of North American English",
      "Glottal stop replacement typical of Estuary English",
      "Heavily aspirated clear plosive [tʰ] typical of formal British RP",
      "Omission of medial consonants"
    ],
    correct: 0,
    phoneticTip: "In North American English, intervocalic /t/ sounds like a quick 'd' tap (flap [ɾ]). In British English, it is either clearly aspirated or glottalised."
  },
  {
    id: 'acc_4',
    accent: 'Scottish English',
    targetLang: 'en-GB',
    phrase: 'The tour through the lochs and surrounding countryside will resume early Saturday morning.',
    quizPrompt: "Observe the vowel length and rhotic consonants in 'tour' and 'morning':",
    options: [
      'Scottish English — monophthongal vowels and rhotic /r/ post-vowel articulation',
      'Cockney English — th-fronting and l-vocalisation',
      'Southern US Drawl — vowel elongation',
      'Standard Canadian English'
    ],
    correct: 0,
    phoneticTip: 'Scottish speakers maintain the Scottish Vowel Length Rule (shorter monophthongs) and consistently pronounce the rhotic /r/ following vowels.'
  }
];

export default function ListeningAccentTrainer() {
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeDrill = ACCENT_DRILLS[drillIdx];

  const handlePlayAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activeDrill.phrase);
    utterance.lang = activeDrill.targetLang;
    utterance.rate = 0.95;

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const handleNextDrill = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setSelectedOpt(null);
    setDrillIdx((prev) => (prev + 1) % ACCENT_DRILLS.length);
  };

  const isAnswered = selectedOpt !== null;
  const isCorrect = selectedOpt === activeDrill.correct;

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
            <Globe size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Global Accent Recognition Trainer
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Master British RP, Australian, Canadian, and Scottish phonetic variations featured on the official exam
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
          Accent Drill {drillIdx + 1} of {ACCENT_DRILLS.length}
        </span>
      </div>

      {/* Main Accent Card */}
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
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.2rem 0.65rem',
              borderRadius: '99px',
              background: 'rgba(168, 85, 247, 0.18)',
              color: '#c084fc',
            }}
          >
            Target Accent: {activeDrill.accent}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)' }}>
            Code: {activeDrill.targetLang}
          </span>
        </div>

        {/* Audio Trigger Box */}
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
            marginBottom: '1.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              onClick={handlePlayAudio}
              type="button"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                border: 'none',
                background: isPlaying ? '#ef4444' : 'linear-gradient(135deg, #a855f7, #6366f1)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
              }}
            >
              <Volume2 size={20} />
            </button>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                {isPlaying ? 'Playing Audio with Native Intonation...' : 'Click to Listen to the Audio Clip'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
                Listen carefully to vowel shifts, connected speech, and consonant articulation
              </div>
            </div>
          </div>

          <button
            onClick={handlePlayAudio}
            type="button"
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <RotateCcw size={14} /> Replay
          </button>
        </div>

        {/* Spoken sentence display */}
        <div
          style={{
            padding: '1.1rem 1.3rem',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            marginBottom: '1.75rem',
            fontSize: '0.95rem',
            color: '#ffffff',
            lineHeight: 1.6,
          }}
        >
          <span style={{ fontSize: '0.75rem', color: '#c084fc', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
            Spoken Sentence:
          </span>
          &ldquo;{activeDrill.phrase}&rdquo;
        </div>

        {/* Quiz Prompt */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.85rem' }}>
            {activeDrill.quizPrompt}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {activeDrill.options.map((opt, i) => {
              const isSelected = selectedOpt === i;
              const isOptCorrect = activeDrill.correct === i;

              let bg = 'rgba(255, 255, 255, 0.03)';
              let border = 'rgba(255, 255, 255, 0.08)';
              let color = 'var(--text-sub, #cbd5e1)';

              if (isAnswered) {
                if (isOptCorrect) {
                  bg = 'rgba(16, 185, 129, 0.18)';
                  border = 'rgba(16, 185, 129, 0.45)';
                  color = '#34d399';
                } else if (isSelected) {
                  bg = 'rgba(239, 68, 68, 0.18)';
                  border = 'rgba(239, 68, 68, 0.45)';
                  color = '#f87171';
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => setSelectedOpt(i)}
                  type="button"
                  disabled={isAnswered}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: `1px solid ${border}`,
                    background: bg,
                    color,
                    textAlign: 'left',
                    fontSize: '0.88rem',
                    cursor: isAnswered ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{opt}</span>
                  {isAnswered && isOptCorrect && <CheckCircle2 size={16} color="#34d399" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback & Linguistic Tip */}
        {isAnswered && (
          <div
            style={{
              padding: '1.25rem',
              borderRadius: '14px',
              background: isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: isCorrect ? '#34d399' : '#f87171', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <Sparkles size={16} />
              {isCorrect ? 'Accurate Identification!' : 'Phonetic Clarification:'}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-sub, #cbd5e1)', margin: 0, lineHeight: 1.5 }}>
              {activeDrill.phoneticTip}
            </p>
          </div>
        )}

        {isAnswered && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleNextDrill}
              type="button"
              style={{
                padding: '0.7rem 1.4rem',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.3)',
              }}
            >
              Next Accent Drill <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
