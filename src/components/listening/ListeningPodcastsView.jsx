/**
 * src/components/listening/ListeningPodcastsView.jsx
 *
 * Academic Podcasts & Lecture Training for IELTS Listening:
 * - Curated academic talks and discussions
 * - Playback rate controls (0.8x, 1.0x, 1.2x)
 * - Interactive transcript reveal with synchronized timestamp tags
 * - Key vocabulary collocations highlighted
 * - Comprehension check questions
 */

import React, { useState } from 'react';
import { Headphones, Play, Pause, Volume2, RotateCcw, CheckCircle2, ChevronDown, ChevronUp, Sparkles, BookOpen } from 'lucide-react';

const SAMPLE_PODCASTS = [
  {
    id: 'pod_1',
    title: 'Marine Bioacoustics: Anthropogenic Noise in Abyssal Habitats',
    speaker: 'Dr. Alistair Finch (University of Southampton)',
    topic: 'Section 4 Academic Lecture',
    duration: '3:45',
    audioUrl: '', // uses Web Speech synthesis as fallback audio player
    overview: 'This lecture examines how commercial shipping and seismic sonar disrupt cetacean echolocation, altering migratory routes and communicative fidelity.',
    script: [
      { time: '0:00 - 0:45', text: 'Good morning everyone. Today we turn our attention to marine bioacoustics, particularly the consequence of low-frequency anthropogenic noise in oceanic habitats. Unlike terrestrial environments where light penetrates significant distances, water rapidly absorbs electromagnetic radiation. Consequently, cetaceans rely almost exclusively on acoustic signalling for navigation, foraging, and social cohesion.' },
      { time: '0:45 - 1:30', text: 'Over the last six decades, ambient ocean noise below two hundred hertz has increased by roughly three decibels per decade. This acoustic masking severely impedes the communicative radius of baleen whales, reducing their effective contact distances from thousands of kilometres to merely dozens.' },
      { time: '1:30 - 2:15', text: 'Furthermore, sudden bursts of high-intensity mid-frequency active sonar have been correlated with mass stranding events. When beaked whales experience abrupt acoustic exposure, they frequently perform rapid ascents, leading to decompression sickness akin to the bends in human divers.' }
    ],
    vocab: [
      { word: 'anthropogenic', def: 'Originating in human activity (especially environmental pollution)' },
      { word: 'acoustic masking', def: 'When background noise prevents the perception of primary auditory signals' },
      { word: 'echolocation', def: 'The location of objects by reflected sound' }
    ],
    quiz: [
      {
        question: 'Why do cetaceans rely primarily on acoustic signalling rather than vision?',
        options: [
          'Because water rapidly absorbs electromagnetic radiation and light',
          'Because their optical systems are degenerated',
          'Because oceanic salinity enhances audio transmission beyond air',
          'Because commercial vessels illuminate the seabed unnaturally'
        ],
        correct: 0,
        explanation: 'The speaker states that water rapidly absorbs electromagnetic radiation, leaving sound as the primary sensory modality.'
      },
      {
        question: 'By how much has ambient ocean noise below 200 Hz risen every decade?',
        options: ['1 decibel', '3 decibels', '6 decibels', '10 decibels'],
        correct: 1,
        explanation: 'The lecturer notes that noise has increased by roughly three decibels per decade over the past 60 years.'
      }
    ]
  },
  {
    id: 'pod_2',
    title: 'Urban Microclimates: The Heat Island Phenomenon',
    speaker: 'Prof. Helen Montgomery (Melbourne Faculty of Architecture)',
    topic: 'Section 3 Academic Discussion',
    duration: '4:10',
    audioUrl: '',
    overview: 'An exploration of urban canyon geometry, thermal mass of asphalt surfaces, and the mitigation efficacy of reflective albedo coatings and green roofs.',
    script: [
      { time: '0:00 - 0:50', text: 'Welcome back. In our previous tutorial, we discussed regional microclimates. Today, we delve into the Urban Heat Island effect. Dense metropolitan cores consistently exhibit ambient temperatures three to seven degrees Celsius higher than adjoining rural peripheries.' },
      { time: '0:50 - 1:40', text: 'The primary driver is thermal mass. Impervious concrete and bitumen absorb high proportions of incoming shortwave solar radiation during daylight hours, retaining that energy and slowly reradiating it as longwave thermal flux throughout the night.' },
      { time: '1:40 - 2:30', text: 'To counter this nocturnal thermal retention, municipal planners are trialling two complementary interventions: high-albedo vegetative canopies, which maximize evapotranspirative cooling, and permeable pavements that allow sub-surface moisture evaporation.' }
    ],
    vocab: [
      { word: 'albedo', def: 'The proportion of incident light or radiation that is reflected by a surface' },
      { word: 'evapotranspiration', def: 'Process by which water is transferred from land to atmosphere by evaporation and transpiration' },
      { word: 'thermal mass', def: 'The ability of a material to absorb, store, and release heat energy' }
    ],
    quiz: [
      {
        question: 'What is the principal cause of prolonged nighttime warmth in metropolitan centers?',
        options: [
          'Industrial emissions trapped under tropospheric inversion layers',
          'Bitumen and concrete reradiating stored thermal energy as longwave flux',
          'Excessive air conditioning heat rejection units',
          'Lack of subterranean drainage channels'
        ],
        correct: 1,
        explanation: 'Concrete and bitumen absorb shortwave radiation during the day and reradiate it as longwave heat at night.'
      }
    ]
  }
];

export default function ListeningPodcastsView() {
  const [selectedPodId, setSelectedPodId] = useState(SAMPLE_PODCASTS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const [revealedExplanations, setRevealedExplanations] = useState({});

  const activePod = SAMPLE_PODCASTS.find((p) => p.id === selectedPodId) || SAMPLE_PODCASTS[0];

  // Browser speech synthesis fallback player
  const handlePlayAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    const fullText = activePod.script.map((s) => s.text).join(' ');
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = playbackSpeed;
    utterance.lang = 'en-GB';

    utterance.onend = () => {
      setIsPlaying(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const handleStopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const handleSelectAnswer = (qIdx, optIdx) => {
    setUserAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    setRevealedExplanations((prev) => ({ ...prev, [qIdx]: true }));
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
            <Headphones size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Academic Podcast & Lecture Training
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', margin: '3px 0 0 0' }}>
              Practice authentic monologue pacing (Section 2 & 4) and multi-speaker debate comprehension
            </p>
          </div>
        </div>
      </div>

      {/* Podcast Picker Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {SAMPLE_PODCASTS.map((pod) => {
          const isSel = pod.id === activePod.id;
          return (
            <button
              key={pod.id}
              onClick={() => {
                handleStopAudio();
                setSelectedPodId(pod.id);
                setUserAnswers({});
                setRevealedExplanations({});
              }}
              type="button"
              style={{
                flex: 1,
                minWidth: '240px',
                padding: '0.9rem 1.1rem',
                borderRadius: '14px',
                border: isSel ? '1.5px solid #a855f7' : '1px solid rgba(255, 255, 255, 0.08)',
                background: isSel ? 'rgba(168, 85, 247, 0.16)' : 'rgba(15, 23, 42, 0.5)',
                color: isSel ? '#ffffff' : 'var(--text-sub, #94a3b8)',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 700, textTransform: 'uppercase' }}>
                {pod.topic} · {pod.duration}
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginTop: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {pod.title}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted, #64748b)', marginTop: '2px' }}>
                {pod.speaker}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Podcast Player Card */}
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
        <div style={{ marginBottom: '1.5rem' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.2rem 0.65rem',
              borderRadius: '99px',
              background: 'rgba(168, 85, 247, 0.15)',
              color: '#c084fc',
              border: '1px solid rgba(168, 85, 247, 0.3)',
            }}
          >
            {activePod.topic}
          </span>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0.75rem 0 0.35rem 0' }}>
            {activePod.title}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6, margin: '0.5rem 0 0 0' }}>
            {activePod.overview}
          </p>
        </div>

        {/* Audio Player Controls */}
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
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: isPlaying ? '#ef4444' : 'linear-gradient(135deg, #a855f7, #6366f1)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: isPlaying ? '0 0 16px rgba(239, 68, 68, 0.4)' : '0 4px 14px rgba(168, 85, 247, 0.4)',
                transition: 'all 0.15s ease',
              }}
            >
              {isPlaying ? <Pause size={20} fill="#ffffff" /> : <Play size={20} fill="#ffffff" style={{ marginLeft: '2px' }} />}
            </button>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                {isPlaying ? 'Playing Audio Lecture...' : 'Click to Play Audio Lecture'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
                {isPlaying ? 'Real-time synthesized voice delivery' : 'Standard British Academic Pronunciation'}
              </div>
            </div>
          </div>

          {/* Speed Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', fontWeight: 600 }}>Speed:</span>
            {[0.8, 1.0, 1.25].map((speed) => (
              <button
                key={speed}
                onClick={() => {
                  setPlaybackSpeed(speed);
                  if (isPlaying) {
                    handleStopAudio();
                  }
                }}
                type="button"
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: '8px',
                  border: playbackSpeed === speed ? '1px solid #a855f7' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: playbackSpeed === speed ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.03)',
                  color: playbackSpeed === speed ? '#c084fc' : 'var(--text-sub, #94a3b8)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        {/* Key Vocabulary Pill Strip */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#c084fc', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={14} /> Band 8+ Academic Collocations
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {activePod.vocab.map((v) => (
              <div
                key={v.word}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.88rem' }}>{v.word}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-sub, #94a3b8)', marginTop: '2px' }}>{v.def}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Toggle Transcript */}
        <div style={{ marginBottom: '1.75rem' }}>
          <button
            onClick={() => setShowTranscript((prev) => !prev)}
            type="button"
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#ffffff',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            {showTranscript ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {showTranscript ? 'Hide Auditory Script' : 'Reveal Script for Study'}
          </button>

          {showTranscript && (
            <div
              style={{
                marginTop: '1rem',
                padding: '1.25rem',
                borderRadius: '14px',
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              {activePod.script.map((seg, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c084fc', flexShrink: 0, marginTop: '2px' }}>
                    {seg.time}
                  </span>
                  <span style={{ color: 'var(--text-sub, #cbd5e1)' }}>{seg.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comprehension Quiz Check */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={16} /> Auditory Retention Check
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {activePod.quiz.map((q, qIdx) => {
              const selectedOpt = userAnswers[qIdx];
              const isAnswered = selectedOpt !== undefined;
              const isCorrect = selectedOpt === q.correct;

              return (
                <div
                  key={qIdx}
                  style={{
                    padding: '1.15rem',
                    borderRadius: '14px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.85rem' }}>
                    {qIdx + 1}. {q.question}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {q.options.map((opt, optIdx) => {
                      const isOptionSelected = selectedOpt === optIdx;
                      const isOptionCorrect = q.correct === optIdx;

                      let optBg = 'rgba(255, 255, 255, 0.03)';
                      let optBorder = 'rgba(255, 255, 255, 0.08)';
                      let optColor = 'var(--text-sub, #cbd5e1)';

                      if (isAnswered) {
                        if (isOptionCorrect) {
                          optBg = 'rgba(16, 185, 129, 0.15)';
                          optBorder = 'rgba(16, 185, 129, 0.4)';
                          optColor = '#34d399';
                        } else if (isOptionSelected) {
                          optBg = 'rgba(239, 68, 68, 0.15)';
                          optBorder = 'rgba(239, 68, 68, 0.4)';
                          optColor = '#f87171';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectAnswer(qIdx, optIdx)}
                          type="button"
                          disabled={isAnswered}
                          style={{
                            padding: '0.65rem 0.95rem',
                            borderRadius: '10px',
                            border: `1px solid ${optBorder}`,
                            background: optBg,
                            color: optColor,
                            textAlign: 'left',
                            fontSize: '0.85rem',
                            cursor: isAnswered ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>{opt}</span>
                          {isAnswered && isOptionCorrect && <CheckCircle2 size={16} color="#34d399" />}
                        </button>
                      );
                    })}
                  </div>

                  {revealedExplanations[qIdx] && (
                    <div
                      style={{
                        marginTop: '0.85rem',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        background: isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                        fontSize: '0.82rem',
                        color: isCorrect ? '#34d399' : '#f87171',
                      }}
                    >
                      <strong>{isCorrect ? '✓ Correct!' : '✗ Explanation:'}</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
