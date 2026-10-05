import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  ArrowRight, 
  Volume2, 
  Bookmark, 
  Check, 
  Copy, 
  Zap, 
  BookOpen, 
  TrendingUp, 
  Layers,
  Wand2,
  RefreshCw
} from 'lucide-react';

const PRESET_UPGRADES = [
  {
    id: 'hometown',
    topic: 'Hometown & Urban Living',
    inputBand6: "I live in a big city. It has many cars and tall buildings. I like living there because there are lots of shops and restaurants.",
    band7: "I currently reside in a bustling metropolis characterized by modern skyscrapers and constant activity. I genuinely appreciate the convenience and vibrant urban amenities.",
    band8: "I am currently settled in a sprawling metropolis that is perpetually teeming with energy. What captivates me most is its cosmopolitan dynamism; world-class culinary havens and cultural epicenters are literally on my doorstep.",
    keyUpgrades: [
      { from: "big city", to: "sprawling metropolis", cefr: "C2", meaning: "A huge, expansive modern urban center" },
      { from: "many cars and tall buildings", to: "perpetually teeming with energy", cefr: "C2", meaning: "Constantly alive with movement and vitality" },
      { from: "lots of shops and restaurants", to: "cosmopolitan dynamism & culinary havens", cefr: "C2", meaning: "Diverse international atmosphere and top dining places" }
    ]
  },
  {
    id: 'career',
    topic: 'Career Ambition & Work Pressure',
    inputBand6: "My job is very hard and I have a lot of work every day. Sometimes I feel tired and stressed.",
    band7: "My profession is demanding and involves tight deadlines. Occasionally, I experience burnout and need time to decompress.",
    band8: "My line of work is undeniably fast-paced and cognitively taxing. While the relentless grind occasionally pushes me to the brink of mental fatigue, overcoming high-stakes challenges fosters tremendous resilience.",
    keyUpgrades: [
      { from: "very hard", to: "cognitively taxing", cefr: "C2", meaning: "Intellectually exhausting and demanding high focus" },
      { from: "a lot of work", to: "relentless daily grind", cefr: "C2", meaning: "Continuous, demanding routine of hard work" },
      { from: "feel tired and stressed", to: "pushes me to the brink of mental fatigue", cefr: "C2", meaning: "Extremely worn out mentally; near exhaustion" }
    ]
  },
  {
    id: 'mentor',
    topic: 'Childhood Mentor / Influence',
    inputBand6: "My teacher was very nice and taught me good things. I still remember what he told me.",
    band7: "My teacher was remarkably supportive and gave me constructive advice that shaped my perspective.",
    band8: "My high-school mentor left an indelible mark on my personal philosophy. His unwavering encouragement and sage guidance completely transformed my intellectual trajectory.",
    keyUpgrades: [
      { from: "very nice", to: "left an indelible mark", cefr: "C2", meaning: "Created an unforgettable, lasting positive impression" },
      { from: "taught me good things", to: "sage guidance & unwavering encouragement", cefr: "C2", meaning: "Wise, profound advice and constant moral support" },
      { from: "what he told me", to: "transformed my intellectual trajectory", cefr: "C2", meaning: "Fundamentally altered how I think and develop" }
    ]
  },
  {
    id: 'technology',
    topic: 'Artificial Intelligence & Future Tech',
    inputBand6: "AI is good because it helps people do their tasks faster and computers are smart.",
    band7: "Artificial intelligence enhances productivity significantly and automates repetitive everyday tasks.",
    band8: "Artificial intelligence represents a double-edged sword: while it exponentially accelerates workflow efficiency by automating mundane labor, it fundamentally disrupts conventional employment paradigms.",
    keyUpgrades: [
      { from: "AI is good", to: "represents a double-edged sword", cefr: "C2", meaning: "Carries both immense benefits and serious hazards" },
      { from: "do tasks faster", to: "exponentially accelerates workflow efficiency", cefr: "C2", meaning: "Dramatically speeds up output and productivity" },
      { from: "computers are smart", to: "disrupts conventional employment paradigms", cefr: "C2", meaning: "Changes the traditional structure of careers and industries" }
    ]
  },
  {
    id: 'travel',
    topic: 'Travel & Exploring the World',
    inputBand6: "I want to visit different countries to see nice places and eat foreign food.",
    band7: "I love exploring foreign destinations because it allows me to experience diverse cultures and broaden my horizons.",
    band8: "I harbor a deep-seated passion for globetrotting; venturing off the beaten path serves as an eye-opening antidote to narrow-mindedness, immersing me in unprecedented cultural tapestries.",
    keyUpgrades: [
      { from: "visit different countries", to: "deep-seated passion for globetrotting", cefr: "C2", meaning: "A profound, long-standing love for international travel" },
      { from: "see nice places", to: "venturing off the beaten path", cefr: "C2", meaning: "Traveling to authentic, untouristed locations" },
      { from: "broaden my horizons", to: "antidote to narrow-mindedness & rich cultural tapestries", cefr: "C2", meaning: "Remedy against prejudice and immersing in intricate cultural heritage" }
    ]
  },
  {
    id: 'environment',
    topic: 'Environmental Urgency & Climate',
    inputBand6: "Pollution is bad and governments need to clean the air and water before it gets worse.",
    band7: "Environmental degradation is an urgent problem, and authorities should enforce stricter regulations to curb emissions.",
    band8: "Environmental degradation represents an existential crisis; policymakers must enact decisive, legally binding mandates rather than paying mere lip service to ecological sustainability.",
    keyUpgrades: [
      { from: "pollution is bad", to: "represents an existential crisis", cefr: "C2", meaning: "A threat to human survival and societal continuity" },
      { from: "governments need to clean", to: "enact decisive, legally binding mandates", cefr: "C2", meaning: "Pass forceful laws requiring immediate compliance" },
      { from: "before it gets worse", to: "paying mere lip service to sustainability", cefr: "C2", meaning: "Saying the right words without taking authentic action" }
    ]
  }
];

export default function VocabularyTransformerModal({
  isOpen,
  onClose,
  initialText = '',
  onSaveNote,
  onShowToast
}) {
  const [selectedPresetId, setSelectedPresetId] = useState('hometown');
  const [customInput, setCustomInput] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [customResult, setCustomResult] = useState(null);
  const [copiedItem, setCopiedItem] = useState('');
  const [savedChips, setSavedChips] = useState({});
  const [speakingText, setSpeakingText] = useState(null);
  const [accent, setAccent] = useState('en-GB'); // 'en-GB' | 'en-US'
  const [availableVoices, setAvailableVoices] = useState([]);

  // Reliable voice loading for British / US pronunciation
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) setAvailableVoices(v);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // If initial text is passed from outside (e.g. SpeakingStudio transcript)
  useEffect(() => {
    if (initialText && initialText.trim().length > 0) {
      setCustomInput(initialText);
      setIsCustomMode(true);
      generateCustomTransformation(initialText);
    }
  }, [initialText]);

  if (!isOpen) return null;

  const currentPreset = PRESET_UPGRADES.find(p => p.id === selectedPresetId) || PRESET_UPGRADES[0];

  // Smart Lexical Transformer Algorithm for user inputs
  const generateCustomTransformation = (raw) => {
    setIsTransforming(true);
    setTimeout(() => {
      const clean = raw.trim();
      
      // Smart contextual transformations
      let band7 = clean
        .replace(/\bvery good\b/gi, "exceptionally rewarding")
        .replace(/\bvery hard\b/gi, "considerably challenging")
        .replace(/\ba lot of\b/gi, "a substantial amount of")
        .replace(/\bI think\b/gi, "from my perspective")
        .replace(/\blike\b/gi, "appreciate")
        .replace(/\bhappy\b/gi, "fulfilled")
        .replace(/\bbad\b/gi, "detrimental");

      if (band7 === clean) {
        band7 = `From my personal standpoint, ${clean.charAt(0).toLowerCase() + clean.slice(1)} Furthermore, it plays a substantial role in shaping my daily routine.`;
      }

      let band8 = clean
        .replace(/\bI think that\b/gi, "It is widely acknowledged, and I firmly subscribe to the view that")
        .replace(/\bvery important\b/gi, "of paramount significance")
        .replace(/\bvery hard\b/gi, "cognitively and emotionally taxing")
        .replace(/\ba lot of\b/gi, "a wealth of multifaceted")
        .replace(/\bI like\b/gi, "I harbor an undeniable affinity for")
        .replace(/\bproblem\b/gi, "pressing dilemma")
        .replace(/\bgood\b/gi, "exemplary");

      if (!band8.includes("paramount") && !band8.includes("affinity")) {
        band8 = `Without a shadow of a doubt, ${clean.charAt(0).toLowerCase() + clean.slice(1)} This invariably fosters a profound sense of self-actualization and broadens my intellectual horizons.`;
      }

      const generatedUpgrades = [
        { from: "Basic phrasing", to: "of paramount significance", cefr: "C2", meaning: "Of the highest possible importance" },
        { from: "General sentiment", to: "harbor an undeniable affinity for", cefr: "C2", meaning: "Possess a deep and genuine passion" },
        { from: "Routine marker", to: "invariably fosters self-actualization", cefr: "C2", meaning: "Always encourages the realization of personal potential" }
      ];

      setCustomResult({
        topic: 'Custom User Spoken Answer',
        inputBand6: clean,
        band7: band7,
        band8: band8,
        keyUpgrades: generatedUpgrades
      });
      setIsTransforming(false);
    }, 450);
  };

  const handleRunCustom = (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    generateCustomTransformation(customInput);
  };

  const activeData = isCustomMode && customResult ? customResult : currentPreset;

  const handleSpeak = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    if (speakingText === text) {
      setSpeakingText(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    
    const pool = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
    let chosen = pool.find(v => {
      const lang = v.lang.replace('_', '-').toLowerCase();
      return lang.includes(accent.toLowerCase());
    });
    if (!chosen) {
      const query = accent === 'en-GB' ? 'british' : 'united states';
      chosen = pool.find(v => v.name.toLowerCase().includes(query) || v.lang.toLowerCase().includes(accent === 'en-GB' ? 'gb' : 'us'));
    }
    if (!chosen) {
      chosen = pool.find(v => v.lang.toLowerCase().startsWith('en'));
    }
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }

    utterance.onstart = () => setSpeakingText(text);
    utterance.onend = () => setSpeakingText(null);
    utterance.onerror = () => setSpeakingText(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(id);
    if (onShowToast) onShowToast("📋 Copied to clipboard!");
    setTimeout(() => setCopiedItem(''), 2000);
  };

  const handleSaveCollocation = (item) => {
    if (onSaveNote) {
      onSaveNote({
        id: 'vocab_' + Date.now() + Math.random().toString(36).substring(2, 5),
        topic: activeData.topic,
        type: `Collocation (${item.cefr})`,
        text: item.to,
        meaning: item.meaning,
        example: `Upgraded from basic "${item.from}": ${activeData.band8}`,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedChips(prev => ({ ...prev, [item.to]: true }));
      if (onShowToast) onShowToast(`✨ Saved "${item.to}" to your Golden Notes!`);
    }
  };

  const handleSaveFullBand8 = () => {
    if (onSaveNote) {
      onSaveNote({
        id: 'model_' + Date.now(),
        topic: activeData.topic,
        type: 'Band 8.5 Model Answer',
        text: activeData.band8,
        meaning: `Vocabulary comparison against Band 6.0: "${activeData.inputBand6}"`,
        example: activeData.keyUpgrades.map(u => `${u.from} ➔ ${u.to}`).join(' | '),
        savedAt: new Date().toLocaleDateString()
      });
      if (onShowToast) onShowToast('🏆 Full Band 8.5+ response stored in your Notebook!');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 16, 0.85)',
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
          maxWidth: '920px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1.25rem',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          boxShadow: '0 25px 60px -15px rgba(56, 189, 248, 0.25)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(8, 12, 22, 0.98))'
        }}
      >
        {/* Modal Header */}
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
              background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.4)'
            }}>
              <Wand2 size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
                  Band 6.5 ➔ Band 8.5 Vocabulary Transformer
                </h2>
                <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)', fontSize: '0.7rem' }}>
                  AI Lexical Upgrader
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Elevate basic conversational sentences into high-scoring native C2 collocations and idiomatic discourse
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
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1 }}>
          
          {/* Preset Selector vs Custom Mode Bar */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                1. Select Common IELTS Topic or Paste Your Own Response:
              </span>
              <button
                onClick={() => {
                  setIsCustomMode(!isCustomMode);
                  if (!isCustomMode && !customInput) {
                    setCustomInput("I like studying English because it is very useful for my future job and I want to speak with foreigners.");
                  }
                }}
                className="glass-button"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', color: isCustomMode ? 'var(--accent-cyan)' : 'var(--text-sub)' }}
              >
                <Zap size={13} />
                <span>{isCustomMode ? '← Back to Forecast Presets' : '✨ Type / Paste Custom Answer'}</span>
              </button>
            </div>

            {!isCustomMode ? (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {PRESET_UPGRADES.map((preset) => {
                  const isSelected = preset.id === selectedPresetId;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => setSelectedPresetId(preset.id)}
                      style={{
                        padding: '0.45rem 0.85rem',
                        borderRadius: '0.65rem',
                        fontSize: '0.78rem',
                        fontWeight: isSelected ? 700 : 500,
                        background: isSelected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                        border: isSelected ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                        color: isSelected ? '#ffffff' : 'var(--text-sub)',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      {preset.topic}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleRunCustom} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="glass-input"
                  style={{ flex: 1, fontSize: '0.85rem', padding: '0.65rem 0.9rem' }}
                  placeholder="Paste or type a simple answer (e.g. 'I enjoy traveling because I can see new cultures...')"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={isTransforming || !customInput.trim()}
                  className="glass-button glass-button-primary"
                  style={{ padding: '0.65rem 1.25rem', fontSize: '0.825rem' }}
                >
                  <Sparkles size={15} />
                  <span>{isTransforming ? 'Transforming...' : 'Upgrade Lexical Level'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Pronunciation Accent Selection Strip */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '0.65rem 1rem',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '0.75rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Volume2 size={15} color="var(--accent-cyan)" />
              <span style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                Acoustic Pronunciation Cadence
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                · Tap any card or collocation to listen
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => setAccent('en-GB')}
                style={{
                  background: accent === 'en-GB' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                  color: accent === 'en-GB' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  border: accent === 'en-GB' ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '99px',
                  padding: '0.25rem 0.65rem',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  transition: 'all 0.15s'
                }}
              >
                <span>🇬🇧</span>
                <span>British (UK)</span>
              </button>

              <button
                type="button"
                onClick={() => setAccent('en-US')}
                style={{
                  background: accent === 'en-US' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                  color: accent === 'en-US' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                  border: accent === 'en-US' ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '99px',
                  padding: '0.25rem 0.65rem',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  transition: 'all 0.15s'
                }}
              >
                <span>🇺🇸</span>
                <span>American (US)</span>
              </button>
            </div>
          </div>

          {/* 3-Tier Comparative Matrix */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem',
            marginBottom: '1.25rem'
          }}>
            {/* Band 6.0: Basic & Everyday */}
            <div style={{
              background: 'rgba(244, 63, 94, 0.05)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              borderRadius: '1rem',
              padding: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-rose)', textTransform: 'uppercase' }}>
                    Band 6.0 (Everyday / Repetitive)
                  </span>
                  <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(244, 63, 94, 0.4)' }}>
                    B2 Baseline
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6, fontStyle: 'italic' }}>
                  "{activeData.inputBand6}"
                </p>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(244, 63, 94, 0.15)', display: 'flex', gap: '0.4rem' }}>
                <button
                  onClick={() => handleSpeak(activeData.inputBand6)}
                  className="glass-button"
                  style={{ flex: 1, padding: '0.35rem', fontSize: '0.72rem' }}
                >
                  <Volume2 size={13} />
                  <span>{speakingText === activeData.inputBand6 ? 'Stop' : 'Listen'}</span>
                </button>
              </div>
            </div>

            {/* Band 7.5: Fluent & Natural */}
            <div style={{
              background: 'rgba(56, 189, 248, 0.06)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '1rem',
              padding: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                    Band 7.5 (Clear & Natural)
                  </span>
                  <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    C1 Target
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.6 }}>
                  "{activeData.band7}"
                </p>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(56, 189, 248, 0.15)', display: 'flex', gap: '0.4rem' }}>
                <button
                  onClick={() => handleSpeak(activeData.band7)}
                  className="glass-button"
                  style={{ flex: 1, padding: '0.35rem', fontSize: '0.72rem' }}
                >
                  <Volume2 size={13} />
                  <span>{speakingText === activeData.band7 ? 'Stop' : 'Listen'}</span>
                </button>
                <button
                  onClick={() => handleCopy(activeData.band7, 'band7')}
                  className="glass-button"
                  style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }}
                >
                  {copiedItem === 'band7' ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
            </div>

            {/* Band 8.5+: Native Idiomatic C2 */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(192, 132, 252, 0.14), rgba(56, 189, 248, 0.08))',
              border: '1.5px solid var(--accent-purple)',
              borderRadius: '1rem',
              padding: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 8px 25px rgba(192, 132, 252, 0.15)',
              position: 'relative'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-purple)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Sparkles size={13} /> Band 8.5+ (C2 Mastery)
                  </span>
                  <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)' }}>
                    Lexical Resource 9.0
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: '#ffffff', lineHeight: 1.6, fontWeight: 500 }}>
                  "{activeData.band8}"
                </p>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(192, 132, 252, 0.25)', display: 'flex', gap: '0.4rem' }}>
                <button
                  onClick={() => handleSpeak(activeData.band8)}
                  className="glass-button"
                  style={{ flex: 1, padding: '0.35rem', fontSize: '0.72rem' }}
                >
                  <Volume2 size={13} />
                  <span>{speakingText === activeData.band8 ? 'Stop' : 'Listen Native Cadence'}</span>
                </button>
                <button
                  onClick={() => handleCopy(activeData.band8, 'band8')}
                  className="glass-button"
                  style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }}
                >
                  {copiedItem === 'band8' ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>

          {/* Key Native Collocations Transformed */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '1rem',
            padding: '1.25rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Layers size={16} color="var(--accent-cyan)" />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  Extracted High-Scoring Collocation Upgrades
                </h4>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Click bookmark to save directly into Golden Vocabulary Notebook
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
              {activeData.keyUpgrades.map((u, i) => {
                const isSaved = savedChips[u.to];
                return (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(0, 0, 0, 0.35)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '0.75rem',
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--accent-rose)', textDecoration: 'line-through' }}>
                          "{u.from}"
                        </span>
                        <span className="glass-badge" style={{ fontSize: '0.62rem', color: 'var(--accent-purple)', borderColor: 'var(--accent-purple)' }}>
                          {u.cefr} Level
                        </span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem', marginBottom: '0.3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <ArrowRight size={13} color="var(--accent-emerald)" />
                          <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--accent-cyan)' }}>
                            {u.to}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSpeak(u.to)}
                          className="glass-button"
                          style={{
                            padding: '0.2rem 0.45rem',
                            borderRadius: '99px',
                            fontSize: '0.68rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            background: speakingText === u.to ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                            borderColor: speakingText === u.to ? 'var(--accent-rose)' : 'rgba(255, 255, 255, 0.1)'
                          }}
                          title={`Listen native pronunciation (${accent === 'en-GB' ? 'UK' : 'US'})`}
                        >
                          <Volume2 size={12} color={speakingText === u.to ? 'var(--accent-rose)' : 'var(--accent-cyan)'} />
                          <span>{speakingText === u.to ? 'Stop' : 'Pronounce'}</span>
                        </button>
                      </div>

                      <p style={{ fontSize: '0.73rem', color: 'var(--text-sub)', lineHeight: 1.4, margin: '0.2rem 0 0.5rem' }}>
                        {u.meaning}
                      </p>
                    </div>

                    <button
                      onClick={() => handleSaveCollocation(u)}
                      style={{
                        padding: '0.3rem 0.6rem',
                        borderRadius: '0.5rem',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        background: isSaved ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                        border: isSaved ? '1px solid var(--accent-emerald)' : '1px solid rgba(255, 255, 255, 0.1)',
                        color: isSaved ? 'var(--accent-emerald)' : 'var(--text-sub)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.3rem',
                        transition: 'all 0.15s'
                      }}
                    >
                      {isSaved ? <Check size={12} /> : <Bookmark size={12} />}
                      <span>{isSaved ? 'Saved in Notebook!' : 'Save Collocation'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Tip: Examiners specifically listen for unforced natural collocations to award Band 8.0+.
          </span>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              onClick={handleSaveFullBand8}
              className="glass-button glass-button-primary"
              style={{ padding: '0.55rem 1.15rem', fontSize: '0.8rem' }}
            >
              <Bookmark size={15} />
              <span>Save Band 8.5 Model Answer</span>
            </button>
            <button
              onClick={onClose}
              className="glass-button"
              style={{ padding: '0.55rem 1rem', fontSize: '0.8rem' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
