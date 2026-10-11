import React, { useState } from 'react';
import { PART1_TOPICS } from '../data/part1Data';
import { 
  MessageSquare, 
  Volume2, 
  Bookmark, 
  Check, 
  Mic, 
  Lightbulb, 
  Sparkles,
  ChevronRight,
  FolderOpen,
  ArrowLeft,
  Lock
} from 'lucide-react';
import { isContentUnlocked } from '../utils/planConfig';

export default function Part1View({ 
  onSaveNote, 
  onLaunchSpeakingStudio, 
  practiceStats, 
  onIncrementTopicPractice,
  user,
  onOpenPlans,
  onOpenFeatureLock,
}) {
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(null);
  const [savedItems, setSavedItems] = useState({});

  const currentCategory = PART1_TOPICS.find(c => c.id === selectedTopicId) || null;

  const handleSpeak = (text, id) => {
    if (!('speechSynthesis' in window)) return;

    if (isPlayingAudio === id) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
    if (englishVoice) utterance.voice = englishVoice;

    utterance.onend = () => setIsPlayingAudio(null);
    utterance.onerror = () => setIsPlayingAudio(null);

    setIsPlayingAudio(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSave = (item, qText) => {
    const key = `p1_${item.id}`;
    onSaveNote({
      id: 'p1_note_' + Date.now(),
      topic: `Part 1: ${currentCategory?.category || 'General'}`,
      type: 'Part 1 Answer',
      text: qText,
      meaning: item.model,
      example: item.vocab.join(', '),
      savedAt: new Date().toLocaleDateString()
    });

    setSavedItems(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setSavedItems(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  return (
    <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* View 1: Topics Directory Overview (When No Topic Is Selected) */}
      {!selectedTopicId && (
        <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)', marginBottom: '0.5rem' }}>
              <MessageSquare size={13} /> IELTS Speaking Part 1 Forecast Vault
            </span>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginTop: '0.25rem' }}>
              Part 1 Topic Vault & Question Boxes
            </h1>
            <p style={{ color: 'var(--text-muted)', maxWidth: '640px', margin: '0.4rem auto 0', fontSize: '0.9rem' }}>
              Select any forecast topic box below (e.g. <strong>Work & Study</strong>, <strong>Hometown</strong>, <strong>Accommodation</strong>) to enter that section and drill all its questions.
            </p>
          </div>

          {/* Main Topics in Interactive Clickable Boxes */}
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ 
              fontSize: '0.85rem', 
              fontWeight: 700, 
              color: 'var(--accent-cyan)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.05em', 
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}>
              <FolderOpen size={16} />
              <span>Click Any Topic Box to Open Its Questions ({PART1_TOPICS.length} Topics):</span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.25rem'
            }}>
              {PART1_TOPICS.map((cat) => {
                const drilledCount = practiceStats?.topicCounts?.[cat.id] || 0;
                const isNew = cat.badgeType === 'new';
                const isArchive = cat.badgeType === 'old';
                const subTag = isNew ? '🔥 NEW' : isArchive ? '⏳ ARCHIVE' : null;
                const planId = user?.plan || 'free';
                const isUnlocked = isContentUnlocked('part1', cat.id, planId);

                return (
                  <div
                    key={cat.id}
                    role="button"
                    tabIndex={0}
                    aria-label={isUnlocked ? `Open ${cat.category} questions` : `${cat.category} — Included in Plus and Pro`}
                    onClick={() => {
                      if (!isUnlocked) {
                        if (onOpenFeatureLock) {
                          onOpenFeatureLock('speaking-topic-bank');
                        } else if (onOpenPlans) {
                          onOpenPlans('Full Speaking Part 1 Topic Bank');
                        }
                        return;
                      }
                      setSelectedTopicId(cat.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isUnlocked) {
                          if (onOpenFeatureLock) {
                            onOpenFeatureLock('speaking-topic-bank');
                          } else if (onOpenPlans) {
                            onOpenPlans('Full Speaking Part 1 Topic Bank');
                          }
                          return;
                        }
                        setSelectedTopicId(cat.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="glass-panel"
                    style={{
                      padding: subTag ? '3.5rem 1.5rem 1.35rem 1.5rem' : '3.1rem 1.5rem 1.35rem 1.5rem',
                      minHeight: '175px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      borderRadius: '1.75rem',
                      border: '1px solid var(--glass-border)',
                      background: 'var(--glass-card)',
                      transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                      e.currentTarget.style.background = 'rgba(56, 189, 248, 0.16)';
                      e.currentTarget.style.transform = 'translateY(-3px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                      e.currentTarget.style.background = 'var(--glass-card)';
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    {/* Top Left: Questions Count Badge (Exact same position as top-right badge) */}
                    <span 
                      className="glass-badge" 
                      style={{ 
                        position: 'absolute',
                        top: '1.1rem',
                        left: '1.2rem',
                        zIndex: 2,
                        fontSize: '0.65rem', 
                        color: 'var(--accent-cyan)',
                        background: 'rgba(56, 189, 248, 0.12)',
                        fontWeight: 800,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        letterSpacing: '0.02em',
                        border: '1px solid rgba(56, 189, 248, 0.35)'
                      }}
                    >
                      {cat.questions.length} Questions
                    </span>

                    {/* Top Right: Forecast / Status Badge in Yellow with black glow */}
                    {cat.badge && (
                      <div style={{
                        position: 'absolute',
                        top: subTag ? '0.85rem' : '1.1rem',
                        right: '1.2rem',
                        zIndex: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: '0.22rem'
                      }}>
                        <span style={{
                          fontSize: '0.63rem',
                          fontWeight: 800,
                          padding: '0.18rem 0.52rem',
                          borderRadius: '9999px',
                          letterSpacing: '0.02em',
                          background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.22), rgba(245, 158, 11, 0.32))',
                          border: '1px solid rgba(251, 191, 36, 0.65)',
                          color: '#fbbf24',
                          textTransform: 'uppercase',
                          textShadow: '0 0 3px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.4)',
                          boxShadow: '0 0 8px rgba(0, 0, 0, 0.3)',
                          whiteSpace: 'nowrap'
                        }}>
                          {cat.badge}
                        </span>

                        {subTag && (
                          <span style={{
                            fontSize: '0.62rem',
                            fontWeight: 900,
                            padding: '0.14rem 0.5rem',
                            borderRadius: '9999px',
                            letterSpacing: '0.04em',
                            background: isNew
                              ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.25), rgba(16, 185, 129, 0.35))'
                              : 'linear-gradient(135deg, rgba(251, 191, 36, 0.28), rgba(245, 158, 11, 0.38))',
                            border: isNew
                              ? '1px solid rgba(52, 211, 153, 0.75)'
                              : '1px solid rgba(251, 191, 36, 0.75)',
                            color: isNew ? '#34d399' : '#fbbf24',
                            textTransform: 'uppercase',
                            textShadow: '0 0 3px rgba(0, 0, 0, 0.55), 0 1px 2px rgba(0, 0, 0, 0.45)',
                            boxShadow: isNew 
                              ? '0 0 8px rgba(52, 211, 153, 0.35)' 
                              : '0 0 8px rgba(0, 0, 0, 0.3)',
                            whiteSpace: 'nowrap'
                          }}>
                            {isNew ? (
                              <>🔥 <span style={{ color: '#34d399', fontWeight: 900 }}>NEW</span></>
                            ) : (
                              subTag
                            )}
                          </span>
                        )}
                      </div>
                    )}

                    <div>
                      <h3 style={{ 
                        fontSize: '1.05rem', 
                        fontWeight: 800, 
                        color: '#ffffff',
                        lineHeight: 1.3
                      }}>
                        {cat.category}
                      </h3>

                      <p style={{ 
                        fontSize: '0.75rem', 
                        color: 'var(--text-muted)', 
                        marginTop: '0.4rem',
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {cat.description}
                      </p>
                    </div>

                    <div style={{ 
                      marginTop: '1rem', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--accent-cyan)'
                    }}>
                      <span>Open Question Section</span>
                      {!isUnlocked ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)' }}>
                          <Lock size={13} />
                          <span style={{ fontSize: '0.72rem' }}>Included in Plus</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {drilledCount > 0 && (
                            <span style={{ fontSize: '0.68rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                              ✓ {drilledCount} Drilled
                            </span>
                          )}
                          <ChevronRight size={15} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Isolated Dedicated Question View For The Selected Topic */}
      {selectedTopicId && currentCategory && (
        <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
          {/* Prominent Sticky Back to Question Sections Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <button
              onClick={() => {
                if (isPlayingAudio) window.speechSynthesis.cancel();
                setIsPlayingAudio(null);
                setSelectedTopicId(null);
              }}
              className="glass-button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.25rem',
                borderRadius: '1rem',
                fontWeight: 700,
                fontSize: '0.9rem',
                background: 'rgba(56, 189, 248, 0.15)',
                borderColor: 'var(--accent-cyan)',
                color: '#fff',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(56, 189, 248, 0.2)'
              }}
            >
              <ArrowLeft size={18} color="var(--accent-cyan)" />
              <span>← Back to Question Sections</span>
            </button>

            <span className="glass-badge" style={{ color: 'var(--accent-emerald)', padding: '0.45rem 1rem', fontSize: '0.8rem' }}>
              ✓ {practiceStats?.topicCounts?.[currentCategory.id] || 0} Drilled in This Section
            </span>
          </div>

          {/* Section Banner */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '1.75rem', 
              marginBottom: '1.75rem', 
              borderLeft: '4px solid var(--accent-cyan)',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(255, 255, 255, 0.03))'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                {currentCategory.category}
              </span>

              {currentCategory.badge && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    letterSpacing: '0.03em',
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.22), rgba(245, 158, 11, 0.32))',
                    border: '1px solid rgba(251, 191, 36, 0.65)',
                    color: '#fbbf24',
                    textTransform: 'uppercase',
                    textShadow: '0 0 3px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.4)',
                    boxShadow: '0 0 8px rgba(0, 0, 0, 0.3)'
                  }}>
                    {currentCategory.badge}
                  </span>

                  {(currentCategory.badgeType === 'new' || currentCategory.badgeType === 'old') && (
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 900,
                      padding: '0.18rem 0.52rem',
                      borderRadius: '9999px',
                      letterSpacing: '0.04em',
                      background: currentCategory.badgeType === 'new'
                        ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.25), rgba(16, 185, 129, 0.35))'
                        : 'linear-gradient(135deg, rgba(251, 191, 36, 0.28), rgba(251, 191, 36, 0.38))',
                      border: currentCategory.badgeType === 'new'
                        ? '1px solid rgba(52, 211, 153, 0.75)'
                        : '1px solid rgba(251, 191, 36, 0.75)',
                      color: currentCategory.badgeType === 'new' ? '#34d399' : '#fbbf24',
                      textTransform: 'uppercase',
                      textShadow: '0 0 3px rgba(0, 0, 0, 0.55), 0 1px 2px rgba(0, 0, 0, 0.45)',
                      boxShadow: currentCategory.badgeType === 'new' 
                        ? '0 0 8px rgba(52, 211, 153, 0.35)' 
                        : '0 0 8px rgba(0, 0, 0, 0.3)'
                    }}>
                      {currentCategory.badgeType === 'new' ? (
                        <>🔥 <span style={{ color: '#34d399', fontWeight: 900 }}>NEW</span></>
                      ) : (
                        '⏳ ARCHIVE'
                      )}
                    </span>
                  )}
                </div>
              )}

              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {currentCategory.questions.length} questions in this topic
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', marginBottom: '0.35rem' }}>
              {currentCategory.category} Questions
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)' }}>
              {currentCategory.description}
            </p>
          </div>

          {/* Available Questions Inside the Selected Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            {currentCategory.questions.map((qItem, idx) => {
              const isSaved = savedItems[`p1_${qItem.id}`];
              const isCurrentAudio = isPlayingAudio === qItem.id;

              return (
                <div 
                  key={qItem.id} 
                  className="glass-panel" 
                  style={{ 
                    padding: '1.5rem',
                    borderRadius: '1.25rem',
                    border: '1px solid var(--glass-border)'
                  }}
                >
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1, minWidth: '250px' }}>
                      <span style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: 'rgba(56, 189, 248, 0.15)',
                        border: '1.5px solid rgba(56, 189, 248, 0.4)',
                        color: 'var(--accent-cyan)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}>
                        {idx + 1}
                      </span>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.4, color: '#ffffff' }}>
                        {qItem.q}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                      <button
                        onClick={() => handleSpeak(qItem.model, qItem.id)}
                        className="glass-button"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
                        title="Listen to native model audio"
                      >
                        <Volume2 size={14} color="var(--accent-cyan)" />
                        <span>{isCurrentAudio ? 'Stop' : 'Listen'}</span>
                      </button>

                      <button
                        onClick={() => handleSave(qItem, qItem.q)}
                        className="glass-button"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
                      >
                        {isSaved ? <Check size={14} color="var(--accent-emerald)" /> : <Bookmark size={14} />}
                        <span>{isSaved ? 'Saved' : 'Notes'}</span>
                      </button>

                      <button
                        onClick={() => {
                          onIncrementTopicPractice(currentCategory.id);
                          onLaunchSpeakingStudio({
                            topicId: currentCategory.id,
                            title: `Part 1: ${qItem.q}`,
                            category: currentCategory.category,
                            masterScript: qItem.model
                          });
                        }}
                        className="glass-button glass-button-primary"
                        style={{ padding: '0.45rem 0.95rem', fontSize: '0.78rem' }}
                      >
                        <Mic size={14} />
                        <span>Answer Aloud</span>
                      </button>
                    </div>
                  </div>

                  {/* Native Model Answer */}
                  <div style={{
                    background: 'rgba(0, 0, 0, 0.28)',
                    padding: '1.15rem',
                    borderRadius: '0.85rem',
                    border: '1px solid rgba(255, 255, 255, 0.07)',
                    fontSize: '0.92rem',
                    lineHeight: 1.65,
                    color: '#e2e8f0',
                    marginBottom: '1rem'
                  }}>
                    "{qItem.model}"
                  </div>

                  {/* Band 8 Vocab & Tip */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Band 8+ Chunks:</span>
                      {qItem.vocab.map((v, vIdx) => (
                        <span key={vIdx} className="glass-badge" style={{ color: 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                          {v}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--accent-amber)' }}>
                      <Lightbulb size={13} />
                      <span>{qItem.tip}</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Bottom Back Button */}
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <button
              onClick={() => {
                if (isPlayingAudio) window.speechSynthesis.cancel();
                setIsPlayingAudio(null);
                setSelectedTopicId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="glass-button"
              style={{
                padding: '0.85rem 2rem',
                borderRadius: '1rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                background: 'rgba(56, 189, 248, 0.15)',
                borderColor: 'var(--accent-cyan)',
                color: '#fff'
              }}
            >
              ← Back to Question Sections
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
