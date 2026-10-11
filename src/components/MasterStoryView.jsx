import React, { useState, useEffect } from 'react';
import { MASTER_STORIES } from '../data/masterStories';
import { 
  Sparkles, 
  Volume2, 
  Bookmark, 
  Check, 
  ArrowRight, 
  Layers, 
  Mic, 
  Play, 
  Pause, 
  Edit3, 
  Save, 
  RotateCcw,
  Sliders,
  ChevronRight,
  Info,
  Clock,
  Wand2,
  Loader2,
  Lock
} from 'lucide-react';
import { generateStoryWithAI } from '../utils/storyGenerator';
import { speakVocab, getPhraseIPA } from '../utils/pronunciationAudio';
import { isContentUnlocked, STARTER_CONTENT, PLANS, LOCKED_FEATURE_DETAILS } from '../utils/planConfig';

export default function MasterStoryView({ 
  onSaveNote, 
  onLaunchSpeakingStudio, 
  practiceStats,
  onIncrementTopicPractice,
  onOpenScratchpad,
  user,
  entitlements,
  onRefreshEntitlements,
  onOpenPlans,
  onOpenFeatureLock,
}) {
  const [selectedStoryId, setSelectedStoryId] = useState(MASTER_STORIES[0].id);
  const [activeCueCardId, setActiveCueCardId] = useState(MASTER_STORIES[0].targetCueCards[0].id);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [savedItems, setSavedItems] = useState({});
  const [isEditingPipeline, setIsEditingPipeline] = useState(false);

  // Load custom stories from localStorage or defaults
  const [customStories, setCustomStories] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_custom_stories');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const planId = user?.plan || 'free';
  const remainingStories = entitlements?.remaining?.stories !== undefined
    ? entitlements.remaining.stories
    : (planId === 'pro' ? 15 : planId === 'plus' ? 5 : 0);
  const isStoryGenAllowed = planId === 'plus' || planId === 'pro';
  const resetDateFormatted = entitlements?.resetDate
    ? new Date(entitlements.resetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'the 1st of next month';

  const baseStory = MASTER_STORIES.find(s => s.id === selectedStoryId) || MASTER_STORIES[0];
  const currentStory = {
    ...baseStory,
    ...(customStories[baseStory.id] || {})
  };

  const activeCueCard = currentStory.targetCueCards.find(c => c.id === activeCueCardId) || currentStory.targetCueCards[0];

  // Pipeline form states
  const [pipelineState, setPipelineState] = useState({
    corePersona: currentStory.corePersona,
    hook: currentStory.pipeline?.hook || '',
    context: currentStory.pipeline?.context || '',
    turningPoint: currentStory.pipeline?.turningPoint || '',
    resolution: currentStory.pipeline?.resolution || '',
    takeaway: currentStory.pipeline?.takeaway || ''
  });

  useEffect(() => {
    setPipelineState({
      corePersona: currentStory.corePersona,
      hook: currentStory.pipeline?.hook || '',
      context: currentStory.pipeline?.context || '',
      turningPoint: currentStory.pipeline?.turningPoint || '',
      resolution: currentStory.pipeline?.resolution || '',
      takeaway: currentStory.pipeline?.takeaway || ''
    });
  }, [selectedStoryId]);

  // AI Story Generator States (Essential Inputs)
  const [generatorInputs, setGeneratorInputs] = useState({
    whoOrWhat: '',
    turningPoint: '',
    outcome: '',
    quickNotes: ''
  });
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [generationSuccessMessage, setGenerationSuccessMessage] = useState('');
  const [generatorMode, setGeneratorMode] = useState('guided'); // 'guided' | 'quick'
  const [activeVocabAudio, setActiveVocabAudio] = useState(null); // { phrase, accent }

  const handleGenerateStory = async () => {
    if (!isStoryGenAllowed) {
      if (onOpenFeatureLock) {
        onOpenFeatureLock('story-generator');
      } else if (onOpenPlans) {
        onOpenPlans('AI Story Generation (5/mo in Plus, 15/mo in Pro)');
      }
      return;
    }

    if (remainingStories <= 0) {
      if (onOpenFeatureLock) {
        onOpenFeatureLock({
          ...LOCKED_FEATURE_DETAILS['story-generator'],
          isExhausted: true,
          remainingCount: 0,
          allowanceUnit: 'story generations',
          resetDate: entitlements?.resetDate,
        });
      } else if (onOpenPlans) {
        onOpenPlans('AI Story Generation Allowance Reached');
      }
      return;
    }

    const hasInput = (
      generatorInputs.whoOrWhat ||
      generatorInputs.turningPoint ||
      generatorInputs.outcome ||
      generatorInputs.quickNotes
    ).trim();

    if (!hasInput) {
      alert('Please enter at least one essential detail (who/what, key challenge, or a quick note) to generate your story.');
      return;
    }

    setIsGeneratingStory(true);
    setGenerationSuccessMessage('');

    try {
      const generated = await generateStoryWithAI({
        archetype: currentStory.archetype,
        category: currentStory.category,
        whoOrWhat: generatorInputs.whoOrWhat,
        turningPoint: generatorInputs.turningPoint,
        outcome: generatorInputs.outcome,
        quickNotes: generatorInputs.quickNotes
      });

      if (generated && generated.pipeline) {
        setPipelineState({
          corePersona: generated.corePersona || pipelineState.corePersona,
          hook: generated.pipeline.hook || '',
          context: generated.pipeline.context || '',
          turningPoint: generated.pipeline.turningPoint || '',
          resolution: generated.pipeline.resolution || '',
          takeaway: generated.pipeline.takeaway || ''
        });

        // Automatically update story in state and localStorage so it is immediately usable
        const updatedStory = {
          ...currentStory,
          corePersona: generated.corePersona || currentStory.corePersona,
          pipeline: generated.pipeline,
          masterScript: generated.masterScript || currentStory.masterScript,
          band8Vocab: generated.band8Vocab?.length ? generated.band8Vocab : currentStory.band8Vocab
        };

        const newCustoms = {
          ...customStories,
          [currentStory.id]: updatedStory
        };

        setCustomStories(newCustoms);
        localStorage.setItem('cishya_custom_stories', JSON.stringify(newCustoms));

        setGenerationSuccessMessage(
          generated.source === 'gemini_ai'
            ? '✨ Full Band 8.5 Story successfully generated with Gemini AI! The 5-stage pipeline and monologue script below have been updated with your personal details.'
            : '✨ Full Band 8.5 Story generated! The 5-stage pipeline and monologue script below have been tailored to your personal details.'
        );

        if (onRefreshEntitlements) {
          onRefreshEntitlements();
        }
      }
    } catch (err) {
      console.error('Generation failed:', err);
      if (err.status === 402 || err.status === 429) {
        if (onOpenPlans) onOpenPlans('AI Story Generation Allowance Reached');
        alert(err.message || 'AI Story Generation quota exhausted for your tier.');
      } else {
        alert('Could not generate story right now. You can still customize the pipeline stages manually below.');
      }
    } finally {
      setIsGeneratingStory(false);
    }
  };

  const handleSavePipeline = () => {
    // Reconstruct full script from the 5 pipeline blocks
    const newScript = `${pipelineState.hook}\n\n${pipelineState.context}\n\n${pipelineState.turningPoint}\n\n${pipelineState.resolution}\n\n${pipelineState.takeaway}`;

    const updatedStory = {
      ...currentStory,
      corePersona: pipelineState.corePersona,
      pipeline: {
        hook: pipelineState.hook,
        context: pipelineState.context,
        turningPoint: pipelineState.turningPoint,
        resolution: pipelineState.resolution,
        takeaway: pipelineState.takeaway
      },
      masterScript: newScript
    };

    const newCustoms = {
      ...customStories,
      [currentStory.id]: updatedStory
    };

    setCustomStories(newCustoms);
    localStorage.setItem('cishya_custom_stories', JSON.stringify(newCustoms));
    setIsEditingPipeline(false);
  };

  const handleResetToDefault = () => {
    const newCustoms = { ...customStories };
    delete newCustoms[currentStory.id];
    setCustomStories(newCustoms);
    localStorage.setItem('cishya_custom_stories', JSON.stringify(newCustoms));
    setGeneratorInputs({ whoOrWhat: '', turningPoint: '', outcome: '', quickNotes: '' });
    setGenerationSuccessMessage('');
    setIsEditingPipeline(false);
  };

  // Text to Speech playback
  const handleToggleSpeech = (textToRead) => {
    if (!('speechSynthesis' in window)) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const handlePlayVocabAudio = (phrase, accent) => {
    if (activeVocabAudio?.phrase === phrase && activeVocabAudio?.accent === accent) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setActiveVocabAudio(null);
      return;
    }

    setActiveVocabAudio({ phrase, accent });
    speakVocab(phrase, accent, {
      onEnd: () => setActiveVocabAudio(null)
    });
  };

  const handleSaveItem = (item, type) => {
    const key = `${type}_${item.phrase || item.text || item.title || item.q}`;
    onSaveNote({
      id: 'note_' + Date.now(),
      topic: currentStory.archetype,
      type: type,
      text: item.phrase || item.text || item.title || item.q,
      meaning: item.meaning || item.sampleOpening || item.model || '',
      example: item.example || '',
      savedAt: new Date().toLocaleDateString()
    });
    setSavedItems(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setSavedItems(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const timesPracticed = practiceStats?.topicCounts?.[currentStory.id] || 0;

  return (
    <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      
      {/* Header Banner */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
          <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)' }}>
            <Sparkles size={13} /> Part 2 Chameleon Architecture
          </span>
          <span className="glass-badge" style={{ color: 'var(--accent-emerald)', borderColor: 'rgba(52, 211, 153, 0.4)' }}>
            Customizable Story Pipeline
          </span>
        </div>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginTop: '0.25rem' }}>
          Universal Part 2 Master Stories
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '680px', margin: '0.4rem auto 0', fontSize: '0.9rem' }}>
          Master these modular storylines to conquer almost any Part 2 cue card. Customize the pipeline blocks with your own personal memories or characters!
        </p>
      </div>

      {/* 4 Archetype Tabs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        {MASTER_STORIES.map((story) => {
          const isSelected = story.id === selectedStoryId;
          const count = practiceStats?.topicCounts?.[story.id] || 0;
          const isCustomized = !!customStories[story.id];
          const isUnlocked = isContentUnlocked('part2', story.id, planId);

          return (
            <button
              key={story.id}
              onClick={() => {
                if (!isUnlocked) {
                  if (onOpenFeatureLock) {
                    onOpenFeatureLock('part2-story-frameworks');
                  } else if (onOpenPlans) {
                    onOpenPlans('plus');
                  }
                  return;
                }
                setSelectedStoryId(story.id);
                setActiveCueCardId(story.targetCueCards[0].id);
                setIsEditingPipeline(false);
                if (isPlayingAudio) window.speechSynthesis.cancel();
                setIsPlayingAudio(false);
              }}
              aria-label={isUnlocked ? story.archetype : `${story.archetype} — Included in Plus and Pro`}
              className="glass-panel"
              style={{
                padding: '1.5rem 1.65rem',
                minHeight: '160px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: '1.75rem',
                textAlign: 'left',
                cursor: 'pointer',
                border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                background: isSelected ? 'rgba(56, 189, 248, 0.14)' : 'var(--glass-card)',
                boxShadow: isSelected ? '0 0 25px rgba(56, 189, 248, 0.35)' : 'none',
                transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '0.5rem' }}>
                <span style={{ 
                  fontSize: '0.78rem', 
                  fontWeight: 800, 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.06em',
                  color: isSelected ? 'var(--accent-cyan)' : '#94a3b8' 
                }}>
                  {story.category}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {!isUnlocked && (
                    <span 
                      className="glass-badge" 
                      style={{ 
                        fontSize: '0.65rem', 
                        padding: '0.2rem 0.5rem',
                        borderColor: 'rgba(56, 189, 248, 0.4)',
                        color: 'var(--accent-cyan)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                    >
                      <Lock size={10} /> Included in Plus
                    </span>
                  )}
                  <span 
                    className="glass-badge" 
                    style={{ 
                      fontSize: '0.72rem', 
                      padding: '0.22rem 0.65rem',
                      background: 'rgba(255, 255, 255, 0.08)',
                      borderColor: 'rgba(255, 255, 255, 0.22)',
                      boxShadow: 'inset 0 1px 1.5px rgba(255, 255, 255, 0.25), inset 0 -1px 2px rgba(0, 0, 0, 0.4)'
                    }}
                  >
                    {count} drilled {isCustomized && '· Customized'}
                  </span>
                </div>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', lineHeight: 1.35, letterSpacing: '-0.01em' }}>
                {story.archetype}
              </h3>
            </button>
          );
        })}
      </div>

      {/* Main Story & Pivot Workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)', gap: '1.5rem' }} className="story-grid">
        
        {/* Left Column: Script / Pipeline Editor */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="glass-badge" style={{ color: 'var(--accent-purple)' }}>{currentStory.category}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Practiced {timesPracticed} times</span>
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{currentStory.archetype}</h2>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-sub)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                Core Anchor: {currentStory.corePersona}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => setIsEditingPipeline(!isEditingPipeline)}
                className="glass-button"
                style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}
                title="Customize story pipeline"
              >
                <Sliders size={15} color="var(--accent-purple)" />
                <span>{isEditingPipeline ? 'View Full Script' : 'Customize & AI Generate'}</span>
              </button>

              <button
                onClick={() => handleToggleSpeech(currentStory.masterScript)}
                className="glass-button"
                style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}
                title="Listen to native model audio"
              >
                {isPlayingAudio ? <Pause size={15} color="var(--accent-rose)" /> : <Play size={15} color="var(--accent-cyan)" />}
                <span>{isPlayingAudio ? 'Stop' : 'Listen'}</span>
              </button>

              <button
                onClick={() => {
                  onIncrementTopicPractice(currentStory.id);
                  onLaunchSpeakingStudio({
                    topicId: currentStory.id,
                    title: `Part 2: ${activeCueCard.title}`,
                    bullets: activeCueCard.bullets,
                    category: currentStory.category,
                    masterScript: currentStory.masterScript
                  });
                }}
                className="glass-button glass-button-primary"
                style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}
              >
                <Mic size={15} />
                <span>Test in Studio</span>
              </button>
            </div>
          </div>

          {/* Conditional: Pipeline Editor OR Full Script Display */}
          {isEditingPipeline ? (
            <div style={{
              background: 'rgba(0, 0, 0, 0.35)',
              padding: '1.25rem',
              borderRadius: '1rem',
              border: '1px solid var(--accent-purple)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sliders size={16} /> 5-Stage Story Pipeline Customizer
                </span>
                <button
                  onClick={handleResetToDefault}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Reset Defaults
                </button>
              </div>

              {/* ⚡ AI Story Generator (Essentials Only) */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(56, 189, 248, 0.08) 100%)',
                border: '1.5px solid rgba(168, 85, 247, 0.45)',
                borderRadius: '0.875rem',
                padding: '1.15rem',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <Sparkles size={17} color="var(--accent-purple)" />
                    <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff' }}>
                      AI Story Generator — Just the Essentials
                    </span>
                    {!isStoryGenAllowed ? (
                      <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(56, 189, 248, 0.4)', color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Lock size={10} /> Included in Plus
                      </span>
                    ) : remainingStories <= 0 ? (
                      <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(245, 158, 11, 0.4)', color: 'var(--accent-amber)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Lock size={10} /> 0 story generations left · Resets {resetDateFormatted}
                      </span>
                    ) : (
                      <span className="glass-badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(168, 85, 247, 0.4)', color: 'var(--accent-purple)' }}>
                        {remainingStories} remaining this billing month
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', background: 'rgba(0,0,0,0.35)', padding: '0.2rem', borderRadius: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setGeneratorMode('guided')}
                      style={{
                        background: generatorMode === 'guided' ? 'var(--accent-purple)' : 'transparent',
                        color: '#fff',
                        border: 'none',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '0.35rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      3 Essentials
                    </button>
                    <button
                      type="button"
                      onClick={() => setGeneratorMode('quick')}
                      style={{
                        background: generatorMode === 'quick' ? 'var(--accent-purple)' : 'transparent',
                        color: '#fff',
                        border: 'none',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '0.35rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Quick Note
                    </button>
                  </div>
                </div>

                <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: 1.4 }}>
                  Just write the essentials of your story. Our AI will weave it into a fluent, Band 8.5 monologue and fill in the 5-stage pipeline below.
                </p>

                {generatorMode === 'guided' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>
                        1. Who or What is this about? (Person, project, object, or place)
                      </label>
                      <input
                        type="text"
                        className="glass-input"
                        placeholder="e.g. My high school physics teacher Mr. Vance / A solar greenhouse project"
                        value={generatorInputs.whoOrWhat}
                        onChange={(e) => setGeneratorInputs({ ...generatorInputs, whoOrWhat: e.target.value })}
                        style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-amber)', marginBottom: '0.2rem' }}>
                        2. The Critical Challenge or Turning Point: (What went wrong or was difficult?)
                      </label>
                      <input
                        type="text"
                        className="glass-input"
                        placeholder="e.g. Our prototype crashed 2 hours before the science fair and code was corrupted"
                        value={generatorInputs.turningPoint}
                        onChange={(e) => setGeneratorInputs({ ...generatorInputs, turningPoint: e.target.value })}
                        style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '0.2rem' }}>
                        3. How it turned out & What you learned: (Outcome & lesson)
                      </label>
                      <input
                        type="text"
                        className="glass-input"
                        placeholder="e.g. We stayed up all night, fixed the bug, and won 2nd place — taught me real composure"
                        value={generatorInputs.outcome}
                        onChange={(e) => setGeneratorInputs({ ...generatorInputs, outcome: e.target.value })}
                        style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem' }}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>
                      Write a brief 1–3 sentence note about what happened:
                    </label>
                    <textarea
                      className="glass-input"
                      rows={3}
                      placeholder="e.g. I volunteered at an animal shelter last winter. An aggressive rescue dog wouldn't let anyone near him, but with daily patience and quiet training, he eventually trusted me and got adopted."
                      value={generatorInputs.quickNotes}
                      onChange={(e) => setGeneratorInputs({ ...generatorInputs, quickNotes: e.target.value })}
                      style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem' }}
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGenerateStory}
                  disabled={isGeneratingStory}
                  className="glass-button glass-button-primary"
                  style={{
                    padding: '0.7rem 1.25rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    width: '100%',
                    justifyContent: 'center',
                    background: !isStoryGenAllowed
                      ? 'rgba(56, 189, 248, 0.12)'
                      : remainingStories <= 0
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'linear-gradient(135deg, #a855f7 0%, #38bdf8 100%)',
                    borderColor: !isStoryGenAllowed ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.3)',
                    boxShadow: !isStoryGenAllowed ? 'none' : '0 0 15px rgba(168, 85, 247, 0.4)'
                  }}
                >
                  {isGeneratingStory ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Weaving Band 8.5 Full Story...</span>
                    </>
                  ) : !isStoryGenAllowed ? (
                    <>
                      <Lock size={15} />
                      <span>AI Story Generator · Included in Plus</span>
                    </>
                  ) : remainingStories <= 0 ? (
                    <>
                      <Lock size={15} />
                      <span>0 story generations left · Resets {resetDateFormatted}</span>
                    </>
                  ) : (
                    <>
                      <Wand2 size={16} />
                      <span>Generate Full Story ({remainingStories} left this month)</span>
                    </>
                  )}
                </button>

                {generationSuccessMessage && (
                  <div style={{
                    background: 'rgba(52, 211, 153, 0.15)',
                    border: '1px solid rgba(52, 211, 153, 0.4)',
                    color: '#a7f3d0',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.78rem',
                    lineHeight: 1.4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Check size={16} color="var(--accent-emerald)" style={{ flexShrink: 0 }} />
                    <span>{generationSuccessMessage}</span>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Inspect or Fine-Tune the 5 Pipeline Stages:
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                  Main Anchor Persona / Setting
                </label>
                <input
                  type="text"
                  className="glass-input"
                  value={pipelineState.corePersona}
                  onChange={(e) => setPipelineState({ ...pipelineState, corePersona: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  1. Hook (Opening Sentence):
                </label>
                <textarea
                  className="glass-input"
                  rows={2}
                  value={pipelineState.hook}
                  onChange={(e) => setPipelineState({ ...pipelineState, hook: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  2. Background / Context (Who, When, Where):
                </label>
                <textarea
                  className="glass-input"
                  rows={3}
                  value={pipelineState.context}
                  onChange={(e) => setPipelineState({ ...pipelineState, context: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-amber)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  3. Turning Point / Crisis (The Challenge or Conflict):
                </label>
                <textarea
                  className="glass-input"
                  rows={3}
                  value={pipelineState.turningPoint}
                  onChange={(e) => setPipelineState({ ...pipelineState, turningPoint: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  4. Resolution (How the challenge was overcome):
                </label>
                <textarea
                  className="glass-input"
                  rows={3}
                  value={pipelineState.resolution}
                  onChange={(e) => setPipelineState({ ...pipelineState, resolution: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--accent-purple)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  5. Lasting Impact & Philosophy (Takeaway / Moral):
                </label>
                <textarea
                  className="glass-input"
                  rows={3}
                  value={pipelineState.takeaway}
                  onChange={(e) => setPipelineState({ ...pipelineState, takeaway: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  onClick={handleSavePipeline}
                  className="glass-button glass-button-primary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  <Save size={16} />
                  <span>Save Customized Story</span>
                </button>
                <button
                  onClick={() => setIsEditingPipeline(false)}
                  className="glass-button"
                  style={{ padding: '0.75rem 1rem' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            /* Standard Monologue Script Box */
            <div style={{
              background: 'rgba(0, 0, 0, 0.28)',
              padding: '1.25rem',
              borderRadius: '1rem',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              lineHeight: 1.75,
              fontSize: '0.925rem',
              color: '#e2e8f0',
              whiteSpace: 'pre-line',
              maxHeight: '440px',
              overflowY: 'auto'
            }}>
              {currentStory.masterScript}
            </div>
          )}

          {/* High-Scoring Idioms & Collocations Bank */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={16} color="var(--accent-cyan)" />
                <span>Band 8.0+ Natural Vocabulary Bank</span>
              </h4>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click bookmark to stash</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem' }}>
              {currentStory.band8Vocab.map((v, idx) => {
                const isSaved = savedItems[`vocab_${v.phrase}`];
                const isPlayingUK = activeVocabAudio?.phrase === v.phrase && activeVocabAudio?.accent === 'uk';
                const isPlayingUS = activeVocabAudio?.phrase === v.phrase && activeVocabAudio?.accent === 'us';
                const ipaString = v.ipa || getPhraseIPA(v.phrase);

                return (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '0.85rem',
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div>
                      {/* Phrase title & type */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--accent-cyan)' }}>
                          {v.phrase}
                        </span>
                        <span className="glass-badge" style={{ fontSize: '0.65rem' }}>{v.type}</span>
                      </div>

                      {/* Phonetic Pronunciation & UK/US Voice Audio Controls */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(0, 0, 0, 0.28)',
                        borderRadius: '0.55rem',
                        padding: '0.35rem 0.55rem',
                        marginTop: '0.3rem',
                        marginBottom: '0.55rem',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        gap: '0.5rem'
                      }}>
                        <span style={{ 
                          fontSize: '0.74rem', 
                          color: '#94a3b8', 
                          fontFamily: 'ui-monospace, monospace', 
                          letterSpacing: '0.02em',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {ipaString}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                          {/* British English Button */}
                          <button
                            type="button"
                            onClick={() => handlePlayVocabAudio(v.phrase, 'uk')}
                            title="Listen in British English (UK)"
                            style={{
                              background: isPlayingUK ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                              border: isPlayingUK ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.12)',
                              color: isPlayingUK ? 'var(--accent-cyan)' : '#cbd5e1',
                              borderRadius: '0.35rem',
                              padding: '0.2rem 0.45rem',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Volume2 size={11} color={isPlayingUK ? 'var(--accent-cyan)' : '#94a3b8'} />
                            <span>🇬🇧 UK</span>
                          </button>

                          {/* American English Button */}
                          <button
                            type="button"
                            onClick={() => handlePlayVocabAudio(v.phrase, 'us')}
                            title="Listen in American English (US)"
                            style={{
                              background: isPlayingUS ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                              border: isPlayingUS ? '1px solid var(--accent-purple)' : '1px solid rgba(255, 255, 255, 0.12)',
                              color: isPlayingUS ? 'var(--accent-purple)' : '#cbd5e1',
                              borderRadius: '0.35rem',
                              padding: '0.2rem 0.45rem',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Volume2 size={11} color={isPlayingUS ? 'var(--accent-purple)' : '#94a3b8'} />
                            <span>🇺🇸 US</span>
                          </button>
                        </div>
                      </div>

                      <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginBottom: '0.35rem', lineHeight: 1.4 }}>{v.meaning}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.4 }}>"{v.example}"</p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.65rem' }}>
                      <button
                        onClick={() => handleSaveItem(v, 'vocab')}
                        style={{
                          background: isSaved ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                          border: isSaved ? '1px solid rgba(52, 211, 153, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                          color: isSaved ? 'var(--accent-emerald)' : 'var(--text-sub)',
                          borderRadius: '0.5rem',
                          padding: '0.25rem 0.55rem',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}
                      >
                        {isSaved ? <Check size={12} /> : <Bookmark size={12} />}
                        <span>{isSaved ? 'Saved!' : 'Save to Notes'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Chameleon Cue-Card Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.85rem' }}>
              <Layers size={18} color="var(--accent-purple)" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Chameleon Cue Cards ({currentStory.targetCueCards.length})</h3>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Select any cue card below to see how this single master story flexes to answer it.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
              {currentStory.targetCueCards.map((card) => {
                const isCardActive = card.id === activeCueCardId;
                return (
                  <button
                    key={card.id}
                    onClick={() => setActiveCueCardId(card.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.75rem',
                      background: isCardActive ? 'rgba(192, 132, 252, 0.18)' : 'rgba(255,255,255,0.03)',
                      border: isCardActive ? '1px solid var(--accent-purple)' : '1px solid rgba(255,255,255,0.06)',
                      color: isCardActive ? '#fff' : 'var(--text-sub)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: '0.825rem',
                      fontWeight: isCardActive ? 700 : 500,
                      transition: 'all 0.2s'
                    }}
                  >
                    <span>{card.title}</span>
                    <ChevronRight size={14} color={isCardActive ? 'var(--accent-purple)' : 'var(--text-muted)'} />
                  </button>
                );
              })}
            </div>

            {/* Active Cue Card Drilldown */}
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '0.85rem',
              padding: '1.15rem',
              border: '1px solid rgba(192, 132, 252, 0.25)'
            }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff', marginBottom: '0.5rem' }}>
                {activeCueCard.title}
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Bullet Points to Hit:
                </span>
                <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem', fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                  {activeCueCard.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Strategic Pivot Angle:
                </span>
                <p style={{ fontSize: '0.8rem', color: '#f1f5f9', marginTop: '0.2rem', lineHeight: 1.4 }}>
                  {activeCueCard.pivotStrategy}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Native Band 8.5+ Hook / Opening:
                </span>
                <p style={{ fontSize: '0.8rem', color: '#e2e8f0', fontStyle: 'italic', marginTop: '0.2rem', lineHeight: 1.4 }}>
                  "{activeCueCard.sampleOpening}"
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button
                  onClick={() => handleToggleSpeech(activeCueCard.sampleOpening)}
                  className="glass-button"
                  style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem' }}
                >
                  <Volume2 size={14} />
                  <span>Pronounce Hook</span>
                </button>
                <button
                  onClick={() => handleSaveItem({ phrase: activeCueCard.sampleOpening, meaning: `Opening hook for: ${activeCueCard.title}` }, 'hook')}
                  className="glass-button"
                  style={{ flex: 1, padding: '0.45rem', fontSize: '0.75rem' }}
                >
                  <Bookmark size={14} />
                  <span>Save Hook</span>
                </button>
              </div>

              {/* 1-Minute Preparation Simulator & Studio Action */}
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                {onOpenScratchpad && (
                  <button
                    onClick={() => onOpenScratchpad(activeCueCard)}
                    className="glass-button"
                    style={{
                      flex: 1,
                      padding: '0.55rem',
                      fontSize: '0.75rem',
                      color: 'var(--accent-cyan)',
                      borderColor: 'rgba(56, 189, 248, 0.4)',
                      background: 'rgba(56, 189, 248, 0.1)'
                    }}
                  >
                    <Clock size={14} />
                    <span>⏱️ 1-Min Prep Simulator</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    if (onLaunchSpeakingStudio) {
                      onLaunchSpeakingStudio({
                        topicId: activeCueCard.id,
                        section: 'Part 2',
                        title: `Part 2: ${activeCueCard.title}`,
                        category: `Part 2: ${currentStory.archetype}`,
                        bullets: activeCueCard.bullets,
                        masterScript: currentStory.masterScript
                      });
                    }
                  }}
                  className="glass-button glass-button-primary"
                  style={{ flex: 1, padding: '0.55rem', fontSize: '0.75rem' }}
                >
                  <Mic size={14} />
                  <span>Drill in Studio</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .story-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
