import React, { useState } from 'react';
import { PART3_TOPICS } from '../data/part3Data';
import { 
  Brain, 
  Volume2, 
  Bookmark, 
  Check, 
  Mic, 
  Lightbulb, 
  Play, 
  Pause,
  Compass,
  ChevronRight,
  FolderOpen,
  ArrowLeft,
  Lock
} from 'lucide-react';
import { isContentUnlocked } from '../utils/planConfig';

export default function Part3View({ 
  onSaveNote, 
  onLaunchSpeakingStudio, 
  practiceStats, 
  onIncrementTopicPractice,
  user,
  onOpenPlans,
  onOpenFeatureLock,
}) {
  const [selectedThemeId, setSelectedThemeId] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(null);
  const [savedItems, setSavedItems] = useState({});

  const currentCategory = PART3_TOPICS.find(c => c.id === selectedThemeId) || null;

  const handleSpeak = (text, id) => {
    if (!('speechSynthesis' in window)) return;

    if (isPlayingAudio === id) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
    if (englishVoice) utterance.voice = englishVoice;

    utterance.onend = () => setIsPlayingAudio(null);
    utterance.onerror = () => setIsPlayingAudio(null);

    setIsPlayingAudio(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSave = (item) => {
    const key = `p3_${item.id}`;
    onSaveNote({
      id: 'p3_note_' + Date.now(),
      topic: `Part 3: ${currentCategory.category}`,
      type: 'Part 3 PEEL Framework',
      text: item.q,
      meaning: item.peelAnswer,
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
      
      {/* View 1: Main Theme Boxes (When No Theme is Selected) */}
      {!selectedThemeId && (
        <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="glass-badge" style={{ color: 'var(--accent-purple)', borderColor: 'rgba(192, 132, 252, 0.4)', marginBottom: '0.5rem' }}>
              <Brain size={13} /> IELTS Speaking Part 3 Forecast Themes
            </span>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginTop: '0.25rem' }}>
              Part 3 Theme Boxes & Societal Inquiries
            </h1>
            <p style={{ color: 'var(--text-muted)', maxWidth: '640px', margin: '0.4rem auto 0', fontSize: '0.9rem' }}>
              Select any discussion theme box below to explore official IELTS Part 3 societal questions answered with the <strong>PEEL framework</strong>.
            </p>
          </div>

          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ 
              fontSize: '0.85rem', 
              fontWeight: 700, 
              color: 'var(--accent-purple)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.05em', 
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}>
              <FolderOpen size={16} />
              <span>Click Any Theme Box to Open Deep Discussion Questions ({PART3_TOPICS.length} Themes):</span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1rem'
            }}>
              {PART3_TOPICS.map((cat) => {
                const drilledCount = practiceStats?.topicCounts?.[cat.id] || 0;
                const planId = user?.plan || 'free';
                const isUnlocked = isContentUnlocked('part3', cat.id, planId);

                return (
                  <div
                    key={cat.id}
                    role="button"
                    tabIndex={0}
                    aria-label={isUnlocked ? cat.category : `${cat.category} — Included in Plus and Pro`}
                    onClick={() => {
                      if (!isUnlocked) {
                        if (onOpenFeatureLock) {
                          onOpenFeatureLock('speaking-topic-bank');
                        } else if (onOpenPlans) {
                          onOpenPlans('Full Speaking Part 3 Discussion Themes');
                        }
                        return;
                      }
                      setSelectedThemeId(cat.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isUnlocked) {
                          if (onOpenFeatureLock) {
                            onOpenFeatureLock('speaking-topic-bank');
                          } else if (onOpenPlans) {
                            onOpenPlans('Full Speaking Part 3 Discussion Themes');
                          }
                          return;
                        }
                        setSelectedThemeId(cat.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="glass-panel"
                    style={{
                      padding: '1.25rem 1.35rem',
                      cursor: 'pointer',
                      borderRadius: '1.25rem',
                      border: '1px solid var(--glass-border)',
                      background: 'var(--glass-card)',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--accent-purple)';
                      e.currentTarget.style.background = 'rgba(192, 132, 252, 0.16)';
                      e.currentTarget.style.transform = 'translateY(-3px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                      e.currentTarget.style.background = 'var(--glass-card)';
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span className="glass-badge" style={{ 
                          fontSize: '0.7rem', 
                          color: 'var(--accent-purple)',
                          background: 'rgba(192, 132, 252, 0.15)'
                        }}>
                          {cat.questions.length} In-Depth Questions
                        </span>
                        {!isUnlocked && (
                          <span className="glass-badge" style={{ fontSize: '0.62rem', color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Lock size={10} /> Included in Plus
                          </span>
                        )}
                      </div>
                      {drilledCount > 0 && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                          ✓ {drilledCount} Drilled
                        </span>
                      )}
                    </div>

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

                    <div style={{ 
                      marginTop: '1rem', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--accent-purple)'
                    }}>
                      <span>Open Discussion Theme</span>
                      {!isUnlocked ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-rose)' }}>
                          <Lock size={13} />
                          <span style={{ fontSize: '0.72rem' }}>Plus / Pro</span>
                        </div>
                      ) : (
                        <ChevronRight size={15} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Isolated Dedicated Questions View For Selected Theme */}
      {selectedThemeId && currentCategory && (
        <div style={{ animation: 'fadeIn 0.25s ease-out' }}>
          {/* Prominent Back Button */}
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
                setSelectedThemeId(null);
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
                background: 'rgba(192, 132, 252, 0.15)',
                borderColor: 'var(--accent-purple)',
                color: '#fff',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(192, 132, 252, 0.2)'
              }}
            >
              <ArrowLeft size={18} color="var(--accent-purple)" />
              <span>← Back to Discussion Themes</span>
            </button>

            <span className="glass-badge" style={{ color: 'var(--accent-emerald)', padding: '0.45rem 1rem', fontSize: '0.8rem' }}>
              ✓ {practiceStats?.topicCounts?.[currentCategory.id] || 0} Drilled in This Theme
            </span>
          </div>

          {/* Active Selected Theme Box Banner */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '1.75rem', 
              marginBottom: '1.75rem', 
              borderLeft: '4px solid var(--accent-purple)',
              background: 'linear-gradient(135deg, rgba(192, 132, 252, 0.12), rgba(255, 255, 255, 0.03))'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-purple)', fontWeight: 800 }}>
                {currentCategory.category}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Showing only {currentCategory.questions.length} discussion questions for this theme
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', marginBottom: '0.35rem' }}>
              {currentCategory.category}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)' }}>
              {currentCategory.description}
            </p>
          </div>

          {/* Available Questions Inside the Active Theme */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        {currentCategory.questions.map((qItem, idx) => {
          const isSaved = savedItems[`p3_${qItem.id}`];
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
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                  <span style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(192, 132, 252, 0.15)',
                    border: '1.5px solid rgba(192, 132, 252, 0.4)',
                    color: 'var(--accent-purple)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35, color: '#ffffff' }}>
                    {qItem.q}
                  </h3>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button
                    onClick={() => handleSpeak(qItem.peelAnswer, qItem.id)}
                    className="glass-button"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
                  >
                    {isCurrentAudio ? <Pause size={14} color="var(--accent-rose)" /> : <Volume2 size={14} color="var(--accent-purple)" />}
                    <span>{isCurrentAudio ? 'Stop' : 'Listen'}</span>
                  </button>

                  <button
                    onClick={() => handleSave(qItem)}
                    className="glass-button"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
                  >
                    {isSaved ? <Check size={14} color="var(--accent-emerald)" /> : <Bookmark size={14} />}
                    <span>{isSaved ? 'Saved' : 'Notes'}</span>
                  </button>

                  <button
                    onClick={() => {
                      onIncrementTopicPractice(currentCategory.id);
                      onLaunchSpeakingStudio({
                        topicId: currentCategory.id,
                        title: `Part 3: ${qItem.q}`,
                        category: currentCategory.category,
                        masterScript: qItem.peelAnswer
                      });
                    }}
                    className="glass-button glass-button-primary"
                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.75rem' }}
                  >
                    <Mic size={14} />
                    <span>Answer Aloud</span>
                  </button>
                </div>
              </div>

              {/* PEEL Model Answer */}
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
                "{qItem.peelAnswer}"
              </div>

              {/* Band 8 Vocab & Signpost */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>C2 Academic Vocab:</span>
                  {qItem.vocab.map((v, vIdx) => (
                    <span key={vIdx} className="glass-badge" style={{ color: 'var(--accent-purple)', fontSize: '0.7rem' }}>
                      {v}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                  <Compass size={13} />
                  <span>Signpost: "{qItem.signpost}"</span>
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
                setSelectedThemeId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="glass-button"
              style={{
                padding: '0.85rem 2rem',
                borderRadius: '1rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                background: 'rgba(192, 132, 252, 0.15)',
                borderColor: 'var(--accent-purple)',
                color: '#fff'
              }}
            >
              ← Back to Discussion Themes
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
