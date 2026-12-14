import React, { useState, useEffect, useRef } from 'react';
import { SHADOWING_CLIPS } from '../data/shadowingData';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  MicOff, 
  Repeat, 
  Bookmark, 
  Check, 
  Plus, 
  Trash2, 
  Radio, 
  Volume2,
  Sparkles,
  ExternalLink,
  Info,
  Sliders,
  Lock
} from 'lucide-react';
import { isContentUnlocked } from '../utils/planConfig';
import AcousticIntonationMirror from './common/AcousticIntonationMirror';

export default function ShadowingLab({ onSaveNote, onIncrementShadowing, user, onOpenPlans, onOpenFeatureLock }) {
  // Load custom clips from localStorage
  const [customClips, setCustomClips] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_custom_shadowing');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const allClips = [...customClips, ...SHADOWING_CLIPS];
  const [selectedClipId, setSelectedClipId] = useState(allClips[0]?.id || SHADOWING_CLIPS[0].id);
  const clip = allClips.find(c => c.id === selectedClipId) || allClips[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isLoopingSentence, setIsLoopingSentence] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // User Shadow Mic
  const [userRecording, setUserRecording] = useState(false);
  const [userAudioUrl, setUserAudioUrl] = useState(null);
  const [savedNotes, setSavedNotes] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);

  // Custom YouTube form state
  const [customUrl, setCustomUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customSpeaker, setCustomSpeaker] = useState('');
  const [customTranscript, setCustomTranscript] = useState('');

  // Refs
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  const userMediaRecorderRef = useRef(null);
  const userAudioChunksRef = useRef([]);
  const transcriptContainerRef = useRef(null);
  const tickerIntervalRef = useRef(null);

  // Stable state refs
  const activeSentenceIndexRef = useRef(0);
  const isLoopingRef = useRef(false);
  const isPlayingRef = useRef(false);
  const playbackSpeedRef = useRef(1.0);

  useEffect(() => {
    activeSentenceIndexRef.current = activeSentenceIndex;
  }, [activeSentenceIndex]);

  useEffect(() => {
    isLoopingRef.current = isLoopingSentence;
  }, [isLoopingSentence]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  // Extract YouTube ID from link
  const extractYouTubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
  };

  // Synchronized Transcript Auto-Scroll into view
  useEffect(() => {
    const activeElement = document.getElementById(`sentence-card-${activeSentenceIndex}`);
    if (activeElement && transcriptContainerRef.current) {
      activeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [activeSentenceIndex]);

  // Send postMessage command to YouTube iframe
  const sendPlayerCommand = (func, args = []) => {
    try {
      if (iframeRef.current && iframeRef.current.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      }
    } catch (e) {
      console.warn('postMessage command warning:', e);
    }
  };

  // Reset states on clip selection change
  useEffect(() => {
    const initialStart = clip?.sentences?.[0]?.start || 0;
    setActiveSentenceIndex(0);
    setCurrentTime(initialStart);
    setIsPlaying(false);

    // Attach YT.Player listener if available
    const setupYTPlayer = () => {
      if (window.YT && window.YT.Player) {
        try {
          if (playerRef.current && typeof playerRef.current.destroy === 'function') {
            playerRef.current.destroy();
          }
        } catch (e) {}

        try {
          playerRef.current = new window.YT.Player('yt-shadow-iframe', {
            events: {
              onStateChange: (event) => {
                if (event.data === 1) { // PLAYING
                  setIsPlaying(true);
                } else if (event.data === 2) { // PAUSED
                  setIsPlaying(false);
                } else if (event.data === 0) { // ENDED
                  setIsPlaying(false);
                  if (onIncrementShadowing) onIncrementShadowing();
                }
              }
            }
          });
        } catch (err) {
          console.warn('YT.Player attach note:', err);
        }
      }
    };

    const timer = setTimeout(setupYTPlayer, 600);
    return () => clearTimeout(timer);
  }, [clip?.id, clip?.youtubeId]);

  // Listen for YouTube iframe postMessage infoDelivery events
  useEffect(() => {
    const handleWindowMessage = (event) => {
      try {
        if (typeof event.data === 'string') {
          const data = JSON.parse(event.data);
          if (data.event === 'infoDelivery' && data.info) {
            if (typeof data.info.currentTime === 'number') {
              const liveTime = data.info.currentTime;
              setCurrentTime(liveTime);

              const sentences = clip?.sentences || [];
              const curIdx = activeSentenceIndexRef.current;
              const curSent = sentences[curIdx];

              // Looping check
              if (isLoopingRef.current && curSent && liveTime >= curSent.end) {
                sendPlayerCommand('seekTo', [curSent.start, true]);
                return;
              }

              // Match sentence
              const matchedIdx = sentences.findIndex(s => liveTime >= s.start && liveTime < s.end);
              if (matchedIdx !== -1 && matchedIdx !== curIdx) {
                setActiveSentenceIndex(matchedIdx);
              }
            }

            if (data.info.playerState === 1) {
              setIsPlaying(true);
            } else if (data.info.playerState === 2) {
              setIsPlaying(false);
            } else if (data.info.playerState === 0) {
              setIsPlaying(false);
              if (onIncrementShadowing) onIncrementShadowing();
            }
          }
        }
      } catch (e) {}
    };

    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, [clip]);

  // High-precision synchronization ticker (250ms)
  useEffect(() => {
    if (isPlaying) {
      tickerIntervalRef.current = setInterval(() => {
        setCurrentTime((prevTime) => {
          const nextTime = Math.round((prevTime + 0.25 * playbackSpeedRef.current) * 100) / 100;
          const sentences = clip?.sentences || [];
          const curIdx = activeSentenceIndexRef.current;
          const curSent = sentences[curIdx];

          // Check if looping active
          if (isLoopingRef.current && curSent) {
            const loopEnd = curSent.end || (curSent.start + 8);
            if (nextTime >= loopEnd) {
              const loopStart = curSent.start || 0;
              sendPlayerCommand('seekTo', [loopStart, true]);
              return loopStart;
            }
            return nextTime;
          }

          // Sentence matching
          const match = sentences.findIndex(s => nextTime >= s.start && nextTime < s.end);
          if (match !== -1 && match !== curIdx) {
            setActiveSentenceIndex(match);
          } else if (match === -1 && nextTime >= (sentences[sentences.length - 1]?.end || 60)) {
            setIsPlaying(false);
            setActiveSentenceIndex(0);
            sendPlayerCommand('pauseVideo');
            if (onIncrementShadowing) onIncrementShadowing();
            return 0;
          }

          return nextTime;
        });
      }, 250);
    } else {
      clearInterval(tickerIntervalRef.current);
    }

    return () => clearInterval(tickerIntervalRef.current);
  }, [isPlaying, clip]);

  // Master Play / Pause Toggle
  const handleTogglePlay = () => {
    if (isPlaying) {
      sendPlayerCommand('pauseVideo');
      setIsPlaying(false);
    } else {
      sendPlayerCommand('playVideo');
      setIsPlaying(true);
      // Ensure we start from current sentence position
      const curSentence = clip?.sentences?.[activeSentenceIndex];
      if (curSentence && currentTime === 0) {
        sendPlayerCommand('seekTo', [curSentence.start, true]);
        setCurrentTime(curSentence.start);
      }
    }
  };

  // Jump to sentence and shadow immediately
  const handleSelectSentence = (idx) => {
    setActiveSentenceIndex(idx);
    const target = clip?.sentences?.[idx];
    if (target) {
      const targetStart = target.start || 0;
      setCurrentTime(targetStart);
      sendPlayerCommand('seekTo', [targetStart, true]);
      sendPlayerCommand('playVideo');
      setIsPlaying(true);
    }
  };

  // Change playback speed
  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    sendPlayerCommand('setPlaybackRate', [speed]);
  };

  // Restart from beginning
  const handleRestart = () => {
    const startSec = clip?.sentences?.[0]?.start || 0;
    setActiveSentenceIndex(0);
    setCurrentTime(startSec);
    sendPlayerCommand('seekTo', [startSec, true]);
    sendPlayerCommand('playVideo');
    setIsPlaying(true);
  };

  // Add Custom YouTube Video
  const handleAddCustomVideo = (e) => {
    e.preventDefault();
    const ytId = extractYouTubeId(customUrl);
    if (!ytId) {
      alert('Please enter a valid YouTube video or shorts URL.');
      return;
    }

    const rawSentences = customTranscript
      .split(/(?<=[.?!])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 3);

    let runningTime = 0;
    const formattedSentences = rawSentences.length > 0 
      ? rawSentences.map((st, idx) => {
          const estimatedDuration = Math.max(Math.round(st.split(' ').length * 0.45), 4);
          const start = runningTime;
          const end = runningTime + estimatedDuration;
          runningTime = end;
          return {
            id: idx + 1,
            start,
            end,
            text: st,
            stress: "Authentic Cadence",
            tip: "Shadow the speaker's vocal pitch and natural rhythm."
          };
        })
      : [
          {
            id: 1,
            start: 0,
            end: 15,
            text: customTranscript.trim() || "Practice shadowing directly along with the audio and video.",
            stress: "General Cadence",
            tip: "Speak aloud concurrently with the speaker."
          }
        ];

    const newClip = {
      id: 'custom_yt_' + Date.now(),
      title: customTitle.trim() || 'Custom YouTube Practice',
      speaker: customSpeaker.trim() || 'YouTube Speaker',
      podcast: 'User Added YouTube Video',
      youtubeId: ytId,
      duration: 'Full Video',
      category: 'Custom YouTube Drill',
      accent: 'Authentic Speaker',
      overview: 'Shadow this YouTube video line-by-line or play uninterrupted for up to an hour.',
      sentences: formattedSentences,
      isCustom: true
    };

    const updated = [newClip, ...customClips];
    setCustomClips(updated);
    localStorage.setItem('cishya_custom_shadowing', JSON.stringify(updated));
    setSelectedClipId(newClip.id);
    setActiveSentenceIndex(0);
    setCurrentTime(0);

    setCustomUrl('');
    setCustomTitle('');
    setCustomSpeaker('');
    setCustomTranscript('');
    setShowAddModal(false);
  };

  // Delete Custom Video
  const handleDeleteCustomClip = (clipId, e) => {
    e.stopPropagation();
    const filtered = customClips.filter(c => c.id !== clipId);
    setCustomClips(filtered);
    localStorage.setItem('cishya_custom_shadowing', JSON.stringify(filtered));
    if (selectedClipId === clipId) {
      setSelectedClipId(SHADOWING_CLIPS[0].id);
      setActiveSentenceIndex(0);
      setCurrentTime(0);
    }
  };

  // User Shadow Microphone Recording
  const toggleUserMic = async () => {
    if (userRecording) {
      if (userMediaRecorderRef.current) {
        userMediaRecorderRef.current.stop();
      }
      setUserRecording(false);
    } else {
      setUserAudioUrl(null);
      userAudioChunksRef.current = [];
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        userMediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) userAudioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(userAudioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setUserAudioUrl(url);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setUserRecording(true);
      } catch (err) {
        alert('Could not access microphone: ' + err.message);
      }
    }
  };

  // Save Note / Sentence to Vault
  const handleSaveSentence = (s) => {
    if (onSaveNote) {
      onSaveNote({
        id: 'shadow_' + Date.now(),
        topic: `Shadowing: ${clip.speaker} (${clip.title})`,
        type: 'Native Cadence & Expression',
        text: s.text,
        meaning: `Stress pattern: ${s.stress}`,
        example: s.tip,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedNotes(prev => ({ ...prev, [s.id]: true }));
    }
  };

  return (
    <div className="container-max" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                <Radio size={13} />
                Real-Time Video Synchronized Shadowing
              </span>
              <span className="glass-badge" style={{ color: 'var(--accent-purple)' }}>
                100% Verbatim Native Speech
              </span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Native Shadowing Lab
            </h1>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', maxWidth: '720px', marginTop: '0.25rem' }}>
              Watch authentic video, listen to real native cadences, and shadow sentence-by-sentence. Every transcript chunk is synchronized directly with the video playback. Click any chunk to jump and shadow immediately.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="glass-button glass-button-primary"
            style={{ padding: '0.75rem 1.25rem' }}
          >
            <Plus size={16} />
            <span>Add YouTube Link (Up to 1 hr)</span>
          </button>
        </div>
      </div>

      {/* Clip Selector Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.75rem',
        overflowX: 'auto',
        paddingBottom: '0.75rem',
        marginBottom: '1.5rem'
      }}>
        {allClips.map((c) => {
          const isSelected = c.id === selectedClipId;
          const planId = user?.plan || 'free';
          const isUnlocked = c.isCustom || isContentUnlocked('shadowing', c.id, planId);

          return (
            <button
              key={c.id}
              onClick={() => {
                if (!isUnlocked) {
                  if (onOpenFeatureLock) {
                    onOpenFeatureLock('shadowing-library');
                  } else if (onOpenPlans) {
                    onOpenPlans('plus');
                  }
                  return;
                }
                setSelectedClipId(c.id);
                setActiveSentenceIndex(0);
                setCurrentTime(0);
                setIsPlaying(false);
              }}
              style={{
                flex: '0 0 250px',
                padding: '0.9rem 1.1rem',
                borderRadius: '1rem',
                border: isSelected ? '1.5px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                background: isSelected ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.03)',
                boxShadow: isSelected ? '0 0 20px rgba(56, 189, 248, 0.25)' : 'none',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
              aria-label={isUnlocked ? c.title : `${c.title} — Included in Plus and Pro`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span className="glass-badge" style={{ fontSize: '0.65rem', color: 'var(--accent-purple)' }}>
                    {c.isCustom ? 'Custom YouTube' : c.duration}
                  </span>
                  {!isUnlocked && (
                    <span className="glass-badge" style={{ fontSize: '0.62rem', color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Lock size={10} /> Included in Plus
                    </span>
                  )}
                </div>
                {c.isCustom && (
                  <span
                    onClick={(e) => handleDeleteCustomClip(c.id, e)}
                    style={{ color: '#fca5a5', cursor: 'pointer', padding: '2px' }}
                    title="Delete custom video"
                  >
                    <Trash2 size={13} />
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: '0.925rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c.title}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '0.2rem' }}>
                {c.speaker}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Shadowing Player Console */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 1.55fr)', gap: '1.5rem' }} className="shadow-grid">
        
        {/* Left Column: Real Video Monitor & Controls */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          <div>
            {/* Real YouTube Video Player Embed */}
            <div style={{
              width: '100%',
              borderRadius: '1rem',
              overflow: 'hidden',
              background: '#000',
              border: '1.5px solid var(--glass-border-strong)',
              marginBottom: '1.25rem',
              boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
              aspectRatio: '16/9',
              position: 'relative'
            }}>
              {clip?.youtubeId ? (
                <iframe
                  ref={iframeRef}
                  key={clip.youtubeId}
                  id="yt-shadow-iframe"
                  src={`https://www.youtube.com/embed/${clip.youtubeId}?enablejsapi=1&rel=0&playsinline=1&controls=1&start=${clip.sentences?.[0]?.start || 0}`}
                  title={clip.title}
                  style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Video Preview Not Available
                </div>
              )}
            </div>

            {/* Video Meta Info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>{clip.title}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>{clip.speaker} · {clip.podcast}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <a
                  href={`https://www.youtube.com/watch?v=${clip.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-badge"
                  style={{ color: '#fff', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  title="Watch full video on YouTube"
                >
                  <ExternalLink size={11} />
                  <span>YouTube</span>
                </a>
                <span className="glass-badge" style={{ color: 'var(--accent-purple)' }}>{clip.accent}</span>
              </div>
            </div>

            {/* Synchronized Timeline Progress Bar */}
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '0.85rem',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              border: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', marginBottom: '0.4rem' }}>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  Active Line: {activeSentenceIndex + 1} of {clip?.sentences?.length || 0}
                </span>
                <span style={{ color: isPlaying ? 'var(--accent-emerald)' : 'var(--text-muted)', fontWeight: 600 }}>
                  {isPlaying ? '● Live Video Sync Active' : 'Ready'}
                </span>
              </div>

              {/* Progress Bar */}
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                <div 
                  style={{ 
                    height: '100%', 
                    background: 'var(--liquid-gradient)', 
                    width: `${Math.min(((activeSentenceIndex + 1) / (clip?.sentences?.length || 1)) * 100, 100)}%`,
                    transition: 'width 0.3s ease'
                  }} 
                />
              </div>
            </div>

            {/* Playback Speed & Looping Tools */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Speed:</span>
                {[0.8, 1.0, 1.25].map(spd => (
                  <button
                    key={spd}
                    onClick={() => handleSpeedChange(spd)}
                    style={{
                      padding: '0.25rem 0.55rem',
                      borderRadius: '0.5rem',
                      border: playbackSpeed === spd ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                      background: playbackSpeed === spd ? 'rgba(56, 189, 248, 0.2)' : 'rgba(0,0,0,0.2)',
                      color: playbackSpeed === spd ? '#fff' : 'var(--text-muted)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* Loop Sentence Toggle */}
              <button
                onClick={() => setIsLoopingSentence(!isLoopingSentence)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '0.65rem',
                  border: isLoopingSentence ? '1.5px solid var(--accent-emerald)' : '1px solid rgba(255,255,255,0.1)',
                  background: isLoopingSentence ? 'rgba(52, 211, 153, 0.25)' : 'rgba(0,0,0,0.2)',
                  color: isLoopingSentence ? '#6ee7b7' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  cursor: 'pointer'
                }}
              >
                <Repeat size={14} />
                <span>{isLoopingSentence ? 'Loop Line: ON' : 'Loop Current Line'}</span>
              </button>
            </div>
          </div>

          {/* Master Video Controls + Shadow Mic */}
          <div>
            <div style={{ display: 'flex', gap: '0.65rem', marginBottom: '1rem' }}>
              <button
                onClick={handleTogglePlay}
                className="glass-button glass-button-primary"
                style={{ flex: 1, padding: '0.85rem' }}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                <span>{isPlaying ? 'Pause Video Playback' : 'Play & Synchronize Video'}</span>
              </button>

              <button
                onClick={handleRestart}
                className="glass-button"
                style={{ padding: '0.85rem 1rem' }}
                title="Restart from beginning"
              >
                <RotateCcw size={16} />
              </button>
            </div>

            {/* Shadow & Compare Mic */}
            <div style={{
              background: 'rgba(0,0,0,0.25)',
              borderRadius: '0.85rem',
              border: '1px solid var(--glass-border)',
              padding: '0.85rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-rose)' }}>
                  🎙️ Shadow & Compare Mic:
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Speak alongside the speaker
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  onClick={toggleUserMic}
                  className="glass-button"
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    fontSize: '0.8rem',
                    background: userRecording ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255,255,255,0.06)',
                    borderColor: userRecording ? 'rgba(239, 68, 68, 0.5)' : 'var(--glass-border)',
                    color: userRecording ? '#fca5a5' : '#fff'
                  }}
                >
                  {userRecording ? <MicOff size={15} /> : <Mic size={15} />}
                  <span>{userRecording ? 'Stop Recording' : 'Record Your Shadow'}</span>
                </button>

                {userAudioUrl && (
                  <audio controls src={userAudioUrl} style={{ width: '130px', height: '32px' }} />
                )}
              </div>
            </div>

            {/* 🎙️ Acoustic Pitch & Intonation Mirror */}
            <AcousticIntonationMirror
              sentence={clip?.sentences?.[activeSentenceIndex]}
              isRecording={userRecording}
              userAudioUrl={userAudioUrl}
              currentTime={currentTime}
              isPlaying={isPlaying}
            />
          </div>

        </div>

        {/* Right Column: Line-by-Line Synchronized Transcript */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                Synchronized Transcript ({clip?.sentences?.length || 0} Chunks)
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                Click ANY sentence to jump & shadow it immediately
              </span>
            </div>
          </div>

          <div 
            ref={transcriptContainerRef}
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.85rem', 
              maxHeight: '560px', 
              overflowY: 'auto',
              paddingRight: '0.35rem'
            }}
          >
            {clip?.sentences?.map((s, idx) => {
              const isActive = activeSentenceIndex === idx;
              const isSaved = savedNotes[s.id];

              return (
                <div
                  id={`sentence-card-${idx}`}
                  key={s.id}
                  onClick={() => handleSelectSentence(idx)}
                  style={{
                    padding: '1rem',
                    borderRadius: '0.85rem',
                    border: isActive ? '2px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.06)',
                    background: isActive ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.25s',
                    boxShadow: isActive ? '0 0 25px rgba(56, 189, 248, 0.35)' : 'none',
                    transform: isActive ? 'scale(1.01)' : 'scale(1)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        background: isActive ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                        color: isActive ? '#000' : 'var(--text-muted)',
                        padding: '0.1rem 0.45rem',
                        borderRadius: '99px'
                      }}>
                        {idx + 1}
                      </span>
                      {isActive && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                          ● Active Synchronized Line
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveSentence(s);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: isSaved ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        fontSize: '0.7rem'
                      }}
                    >
                      {isSaved ? <Check size={13} /> : <Bookmark size={13} />}
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <p style={{
                    fontSize: '0.95rem',
                    lineHeight: 1.6,
                    color: isActive ? '#ffffff' : 'var(--text-sub)',
                    fontWeight: isActive ? 700 : 400
                  }}>
                    {s.text}
                  </p>

                  <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ fontSize: '0.75rem', color: isActive ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                      <strong>Stress Focus: </strong>{s.stress}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      💡 {s.tip}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Add Custom YouTube Video Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Add YouTube Shadowing Video
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Paste any YouTube video or podcast link (up to 1 hour). Paste its transcript to automatically generate synchronized chunks for line-by-line shadowing.
            </p>

            <form onSubmit={handleAddCustomVideo} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-sub)', marginBottom: '0.35rem' }}>
                  YouTube Video Link:
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://www.youtube.com/watch?v=... or shorts URL"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '0.75rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-sub)', marginBottom: '0.35rem' }}>
                    Title:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Science of Habits"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="glass-input"
                    style={{ width: '100%', padding: '0.75rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-sub)', marginBottom: '0.35rem' }}>
                    Speaker Name:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Huberman"
                    value={customSpeaker}
                    onChange={(e) => setCustomSpeaker(e.target.value)}
                    className="glass-input"
                    style={{ width: '100%', padding: '0.75rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-sub)', marginBottom: '0.35rem' }}>
                  Spoken Transcript (Paste text with sentences):
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste the spoken transcript here. Punctuation (. ! ?) will automatically split into individual shadowing chunks."
                  value={customTranscript}
                  onChange={(e) => setCustomTranscript(e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '0.75rem', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="glass-button"
                  style={{ padding: '0.75rem 1.25rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="glass-button glass-button-primary"
                  style={{ padding: '0.75rem 1.5rem' }}
                >
                  Add Video to Shadowing Lab
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
