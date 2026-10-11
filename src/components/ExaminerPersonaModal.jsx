import React, { useState, useEffect } from 'react';
import { 
  Users, 
  X, 
  Volume2, 
  Check, 
  Sparkles, 
  ShieldAlert, 
  Award, 
  Zap,
  Target,
  Clock,
  Flame,
  Smile,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { isContentUnlocked } from '../utils/planConfig';

export const EXAMINER_PERSONAS = [
  {
    id: 'evelyn',
    name: 'Dr. Evelyn Reed',
    title: 'The Cambridge Don',
    badge: 'Strict & Analytical',
    badgeColor: 'var(--accent-purple)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    accent: 'British Academic RP (London)',
    voiceConfig: { lang: 'en-GB', pitch: 1.0, rate: 0.95 },
    tagline: 'Ruthless on grammatical complexity; penalizes vague generalities.',
    description: 'Dr. Reed evaluates your ability to handle academic register. She never smiles at generic answers and immediately probes weak subordinate clauses.',
    sampleAudioText: 'Good afternoon. Please state your full candidate name. Today I will be listening strictly for coherent discourse markers and grammatical precision.',
    difficulty: 'Hard (Band 7.5+ Target)',
    trap: 'Dislikes memorized idioms; demands natural, unforced lexical density.'
  },
  {
    id: 'marcus',
    name: 'Marcus Vance',
    title: 'The Stone-Faced Timekeeper',
    badge: 'Zero Reaction / Stoic',
    badgeColor: 'var(--accent-rose)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    accent: 'BBC Neutral Standard',
    voiceConfig: { lang: 'en-GB', pitch: 0.9, rate: 0.92 },
    tagline: 'Stares only at his stopwatch and clipboard. Zero nods or facial encouragement.',
    description: 'Trains you not to depend on examiner approval. Marcus maintains complete radio silence, writing continuous notes while you speak.',
    sampleAudioText: 'Thank you. You have one to two minutes for this. I will look at my stopwatch and inform you when the time has concluded. Begin now.',
    difficulty: 'Pressure Test (Pure Composure)',
    trap: 'Candidates panic when he looks away; you must maintain pacing without external validation.'
  },
  {
    id: 'chloe',
    name: 'Chloe Jenkins',
    title: 'The Deceptive Warm Trap',
    badge: 'Deceptively Relaxed',
    badgeColor: 'var(--accent-emerald)',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    accent: 'Contemporary South-East England',
    voiceConfig: { lang: 'en-GB', pitch: 1.15, rate: 1.0 },
    tagline: 'Smiles warmly and nods enthusiastically—then slashes marks for informal slang.',
    description: 'Chloe seems like a casual conversation at a café. She smiles to see if you drop your formal register and slip into casual colloquialisms.',
    sampleAudioText: 'Hi there! Lovely to meet you today. Please make yourself comfortable and tell me about where you are living right now.',
    difficulty: 'Deceptive (Tests Formal Discipline)',
    trap: 'Lures candidates into saying "yeah", "gonna", "super cool", or "kinda".'
  },
  {
    id: 'alistair',
    name: 'Alistair Campbell',
    title: 'The Rapid Inquisitor',
    badge: 'Fast-Paced & Direct',
    badgeColor: 'var(--accent-amber)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    accent: 'Scottish Inquisitive Cadence',
    voiceConfig: { lang: 'en-GB', pitch: 0.95, rate: 1.05 },
    tagline: 'Cuts in with dynamic counter-questions: "Aye, but how does that work in reality?"',
    description: 'Alistair speaks with brisk cadence and tests real-time agility. He challenges speculative answers to see if you can defend your viewpoint under pressure.',
    sampleAudioText: 'Right then. We are examining technological change. Some say automation solves inequality, but surely it concentrates wealth even further?',
    difficulty: 'Dynamic (Agility Drill)',
    trap: 'Rapid follow-ups require immediate Part 3 signposting without stuttering.'
  }
];

export default function ExaminerPersonaModal({
  isOpen,
  onClose,
  activePersonaId,
  onSelectPersona,
  onShowToast,
  user,
  onOpenPlans,
  onOpenFeatureLock,
}) {
  const [selectedId, setSelectedId] = useState(activePersonaId || 'evelyn');
  const [playingVoiceId, setPlayingVoiceId] = useState(null);

  useEffect(() => {
    if (activePersonaId) {
      setSelectedId(activePersonaId);
    }
  }, [activePersonaId]);

  if (!isOpen) return null;

  const handlePlayVoice = (persona) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingVoiceId === persona.id) {
      setPlayingVoiceId(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(persona.sampleAudioText);
    utterance.rate = persona.voiceConfig.rate;
    utterance.pitch = persona.voiceConfig.pitch;

    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
    if (ukVoice) utterance.voice = ukVoice;

    utterance.onstart = () => setPlayingVoiceId(persona.id);
    utterance.onend = () => setPlayingVoiceId(null);
    utterance.onerror = () => setPlayingVoiceId(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleConfirmSelect = (persona) => {
    setSelectedId(persona.id);
    if (onSelectPersona) {
      onSelectPersona(persona);
    }
    localStorage.setItem('cishya_active_persona', JSON.stringify(persona));
    if (onShowToast) {
      onShowToast(`🎭 Examiner set to ${persona.name} (${persona.title})`);
    }
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 16, 0.88)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '1rem'
    }}>
      <div 
        className="glass-card animate-scale-up"
        style={{
          width: '100%',
          maxWidth: '880px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          border: '1.5px solid var(--accent-purple)',
          boxShadow: '0 25px 60px -15px rgba(192, 132, 252, 0.3)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(10, 15, 26, 0.98))'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #c084fc, #818cf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(192, 132, 252, 0.4)'
            }}>
              <Users size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                  The Examiner Persona Gauntlet
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-purple)', borderColor: 'var(--accent-purple)', fontSize: '0.7rem' }}>
                  Psychological Stress Trainer
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Choose who examines you. Train against stone-faced neutrality, strict academics, or rapid Scottish inquisitors.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-sub)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Persona Cards Grid */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1rem' }}>
            {EXAMINER_PERSONAS.map((p) => {
              const isSelected = p.id === selectedId;
              const isPlaying = playingVoiceId === p.id;
              const isUnlocked = isContentUnlocked('examiner', p.id, user?.plan || 'free');

              return (
                <div
                  key={p.id}
                  style={{
                    background: isSelected ? 'rgba(192, 132, 252, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '2px solid var(--accent-purple)' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '1rem',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                >
                  <div>
                    {/* Top row: Avatar & Identity */}
                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <img
                        src={p.avatar}
                        alt={p.name}
                        style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: `2px solid ${p.badgeColor}`
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>{p.name}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            {!isUnlocked && (
                              <span className="glass-badge" style={{ fontSize: '0.62rem', borderColor: 'rgba(244, 63, 94, 0.4)', color: 'var(--accent-rose)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <Lock size={10} /> Plus / Pro
                              </span>
                            )}
                            <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: p.badgeColor, color: p.badgeColor }}>
                              {p.badge}
                            </span>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                          {p.title} · {p.accent}
                        </span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.825rem', color: '#e2e8f0', lineHeight: 1.45, marginBottom: '0.65rem' }}>
                      {p.description}
                    </p>

                    {/* Psychological Trap Callout */}
                    <div style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '0.5rem',
                      borderLeft: `3px solid ${p.badgeColor}`,
                      marginBottom: '0.85rem',
                      fontSize: '0.74rem',
                      color: 'var(--text-sub)'
                    }}>
                      <strong style={{ color: '#fff' }}>Psychological Trap: </strong>{p.trap}
                    </div>
                  </div>

                  {/* Actions: Audio Sample & Select */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => handlePlayVoice(p)}
                      className="glass-button"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem' }}
                    >
                      <Volume2 size={14} />
                      <span>{isPlaying ? 'Stop Voice' : 'Hear Voice Preview'}</span>
                    </button>

                    {isUnlocked ? (
                      <button
                        onClick={() => handleConfirmSelect(p)}
                        className={`glass-button ${isSelected ? 'glass-button-primary' : ''}`}
                        style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem' }}
                      >
                        {isSelected ? <Check size={14} /> : <Target size={14} />}
                        <span>{isSelected ? 'Active Examiner' : 'Select Examiner'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenFeatureLock) {
                            onOpenFeatureLock('examiner-personalities');
                          } else if (onOpenPlans) {
                            onOpenPlans('plus');
                          } else if (onShowToast) {
                            onShowToast('🔒 All examiner personalities are included in Plus and Pro.');
                          }
                        }}
                        className="glass-button"
                        style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem', borderColor: 'rgba(56, 189, 248, 0.4)', color: 'var(--accent-cyan)' }}
                        aria-label={`Select ${p.name} — Included in Plus`}
                      >
                        <Lock size={13} />
                        <span>Included in Plus</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Selected examiner persona speaks prompts across Mock Exam and Practice Studio sessions.
          </span>
          <button onClick={onClose} className="glass-button" style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
