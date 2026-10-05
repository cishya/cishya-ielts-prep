import React, { useState } from 'react';
import { 
  Volume2, 
  X, 
  Sparkles, 
  Bookmark, 
  Mic, 
  Check, 
  ArrowRight, 
  Layers, 
  Waves,
  Zap,
  RotateCcw
} from 'lucide-react';

const CONNECTED_SPEECH_MODULES = [
  {
    id: 'linking-r',
    title: "1. The Linking & Intrusive 'R'",
    badge: 'British Cadence Secret',
    badgeColor: 'var(--accent-purple)',
    rule: "When a word ending in a vowel sound (/ɔː/, /ə/, /ɑː/) is followed by a vowel, native speakers insert an effortless 'R' glide to prevent jerky glottal stops.",
    drills: [
      {
        phrase: "Law and order",
        mechanical: "Law ... and ... order (Jerky pause between words)",
        connected: "Lor-an-order",
        phonetic: "/lɔːr ən ˈɔːdə/",
        ieltsContext: "Used when discussing societal governance and crime in Part 3."
      },
      {
        phrase: "Media interest",
        mechanical: "Media ... interest (Awkward vocal stop)",
        connected: "Mediar-interest",
        phonetic: "/ˈmiːdiər ˈɪntrəst/",
        ieltsContext: "Essential for Part 3 themes on celebrity and journalism."
      },
      {
        phrase: "I saw an old friend",
        mechanical: "I saw ... an ... old friend",
        connected: "I saw-r-an old friend",
        phonetic: "/aɪ sɔːr ən əʊld frend/",
        ieltsContext: "Flawless opener for Part 2 memories and stories."
      }
    ]
  },
  {
    id: 'catenation',
    title: "2. Consonant-to-Vowel Catenation",
    badge: 'The Native Glide',
    badgeColor: 'var(--accent-cyan)',
    rule: "When a word ends in a consonant and the next begins with a vowel, the consonant shifts over to become the first sound of the next syllable.",
    drills: [
      {
        phrase: "Pick it up",
        mechanical: "Pick ... it ... up (Segmented)",
        connected: "Pi-ki-tup",
        phonetic: "/pɪ-kɪ-tʌp/",
        ieltsContext: "Natural description of learning a skill quickly in Part 2."
      },
      {
        phrase: "Hold on for a second",
        mechanical: "Hold ... on ... for ... a second",
        connected: "Hol-don-fer-a-second",
        phonetic: "/həʊl-dɒn fər ə ˈsɛkənd/",
        ieltsContext: "Native discourse marker for self-correction without penalty."
      },
      {
        phrase: "An apple of discord",
        mechanical: "An ... apple ... of ... discord",
        connected: "A-napple-ov-discord",
        phonetic: "/ə-ˈnæpəl əv ˈdɪskɔːd/",
        ieltsContext: "High-scoring Band 8.5 idiom for a source of conflict."
      }
    ]
  },
  {
    id: 'elision',
    title: "3. Consonant Elision (The Vanishing T/D)",
    badge: 'Rhythm & Speed',
    badgeColor: 'var(--accent-emerald)',
    rule: "When /t/ or /d/ occurs between two consonants, native speakers naturally omit it so their vocal tract doesn't trip up.",
    drills: [
      {
        phrase: "Next day",
        mechanical: "Next ... day (Hard 't' slows down speech)",
        connected: "Nex-day",
        phonetic: "/neks-deɪ/",
        ieltsContext: "Story sequencing marker for Part 2 narrative progression."
      },
      {
        phrase: "Hold tight",
        mechanical: "Hold ... tight (Unnatural tongue trap)",
        connected: "Hole-tight",
        phonetic: "/həʊl-taɪt/",
        ieltsContext: "Metaphorical idiom for managing high stress in Part 2."
      },
      {
        phrase: "Last night",
        mechanical: "Last ... night",
        connected: "Las-night",
        phonetic: "/lɑːs-naɪt/",
        ieltsContext: "Spontaneous conversational marker in Part 1."
      }
    ]
  },
  {
    id: 'assimilation',
    title: "4. Palatal Assimilation (Yod Coalescence)",
    badge: 'Fluency Flow',
    badgeColor: 'var(--accent-amber)',
    rule: "When /t/ or /d/ meets /j/ ('you' or 'your'), they fuse together into /tʃ/ ('ch') or /dʒ/ ('j').",
    drills: [
      {
        phrase: "Could you explain",
        mechanical: "Could ... you ... explain",
        connected: "Could-joo explain",
        phonetic: "/kʊdʒuː ɪkˈspleɪn/",
        ieltsContext: "Polite clarification request to the examiner in Part 3."
      },
      {
        phrase: "Don't you agree",
        mechanical: "Don't ... you ... agree",
        connected: "Don-choo agree",
        phonetic: "/dəʊntʃuː əˈɡriː/",
        ieltsContext: "Rhetorical question marker to show confidence in Part 3 debate."
      },
      {
        phrase: "Meet you halfway",
        mechanical: "Meet ... you ... halfway",
        connected: "Meet-choo halfway",
        phonetic: "/miːtʃuː hɑːfweɪ/",
        ieltsContext: "Band 8.0 idiom for compromise and consensus."
      }
    ]
  }
];

export default function ConnectedSpeechGymModal({
  isOpen,
  onClose,
  onSaveNote,
  onShowToast
}) {
  const [selectedModuleId, setSelectedModuleId] = useState('linking-r');
  const [playingId, setPlayingId] = useState(null);
  const [savedItems, setSavedItems] = useState({});

  if (!isOpen) return null;

  const currentModule = CONNECTED_SPEECH_MODULES.find(m => m.id === selectedModuleId) || CONNECTED_SPEECH_MODULES[0];

  const handlePlayAudio = (text, id, rate = 0.95) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingId === id) {
      setPlayingId(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
    if (ukVoice) utterance.voice = ukVoice;

    utterance.onstart = () => setPlayingId(id);
    utterance.onend = () => setPlayingId(null);
    utterance.onerror = () => setPlayingId(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleSaveDrill = (drill) => {
    if (onSaveNote) {
      onSaveNote({
        id: 'speech_' + Date.now(),
        topic: `Connected Speech: ${currentModule.title}`,
        type: 'Pronunciation Cadence',
        text: `${drill.phrase} ➔ [${drill.connected}]`,
        meaning: drill.phonetic,
        example: drill.ieltsContext,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedItems(prev => ({ ...prev, [drill.phrase]: true }));
      if (onShowToast) {
        onShowToast(`🌊 Saved cadence pattern: "${drill.phrase}"!`);
      }
    }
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
          border: '1.5px solid var(--accent-cyan)',
          boxShadow: '0 25px 60px -15px rgba(56, 189, 248, 0.3)',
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
              background: 'linear-gradient(135deg, #38bdf8, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.4)'
            }}>
              <Waves size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                  Connected Speech & Native Linking Gym
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                  Band 8.5 Pronunciation
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Master how native British and international speakers glide words together without robotic hesitation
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

        {/* Module Selector Tabs */}
        <div style={{ padding: '1rem 1.5rem 0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
          {CONNECTED_SPEECH_MODULES.map((mod) => {
            const isTabActive = mod.id === selectedModuleId;
            return (
              <button
                key={mod.id}
                onClick={() => setSelectedModuleId(mod.id)}
                style={{
                  padding: '0.5rem 0.85rem',
                  borderRadius: '0.65rem',
                  fontSize: '0.8rem',
                  fontWeight: isTabActive ? 800 : 500,
                  background: isTabActive ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  border: isTabActive ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: isTabActive ? '#ffffff' : 'var(--text-sub)',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                {mod.title}
              </button>
            );
          })}
        </div>

        {/* Drills Body */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1 }}>
          
          {/* Rule Card */}
          <div style={{
            background: 'rgba(56, 189, 248, 0.06)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '0.85rem',
            padding: '1rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                Official Phonetic Rule:
              </span>
              <span className="glass-badge" style={{ fontSize: '0.65rem', color: currentModule.badgeColor, borderColor: currentModule.badgeColor }}>
                {currentModule.badge}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.5 }}>
              {currentModule.rule}
            </p>
          </div>

          {/* Drill List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {currentModule.drills.map((d, idx) => {
              const isSaved = savedItems[d.phrase];
              const isPlayingConnected = playingId === `${d.phrase}_conn`;
              const isPlayingMech = playingId === `${d.phrase}_mech`;

              return (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '0.85rem',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                        "{d.phrase}"
                      </span>
                      <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--accent-purple)', background: 'rgba(192, 132, 252, 0.12)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        {d.phonetic}
                      </span>
                    </div>

                    <button
                      onClick={() => handleSaveDrill(d)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: isSaved ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        fontSize: '0.72rem'
                      }}
                    >
                      {isSaved ? <Check size={13} /> : <Bookmark size={13} />}
                      <span>{isSaved ? 'Saved in Notes' : 'Save Pattern'}</span>
                    </button>
                  </div>

                  {/* Contrast Matrix: Robot vs Native Glide */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    
                    {/* Mechanical Robot */}
                    <div style={{ background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '0.75rem', borderRadius: '0.65rem' }}>
                      <span style={{ fontSize: '0.65rem', color: 'var(--accent-rose)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>
                        ❌ Band 6.0 Disconnected Robot:
                      </span>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                        {d.mechanical}
                      </div>
                      <button
                        onClick={() => handlePlayAudio(d.phrase, `${d.phrase}_mech`, 0.75)}
                        className="glass-button"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}
                      >
                        <Volume2 size={12} />
                        <span>{isPlayingMech ? 'Playing...' : 'Hear Stiff Audio'}</span>
                      </button>
                    </div>

                    {/* Native Connected Glide */}
                    <div style={{ background: 'rgba(52, 211, 153, 0.05)', border: '1.5px solid var(--accent-emerald)', padding: '0.75rem', borderRadius: '0.65rem' }}>
                      <span style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>
                        ✓ Band 8.5+ Native Seamless Flow:
                      </span>
                      <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>
                        [{d.connected}]
                      </div>
                      <button
                        onClick={() => handlePlayAudio(d.phrase, `${d.phrase}_conn`, 1.05)}
                        className="glass-button glass-button-primary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}
                      >
                        <Volume2 size={12} />
                        <span>{isPlayingConnected ? 'Playing...' : 'Hear Native Glide'}</span>
                      </button>
                    </div>

                  </div>

                  <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', fontStyle: 'italic' }}>
                    💡 IELTS Strategy: {d.ieltsContext}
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
            Tip: Examiners specifically listen for smooth catenation to award Band 8.0+ in Pronunciation.
          </span>
          <button onClick={onClose} className="glass-button" style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
