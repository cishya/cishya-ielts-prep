/**
 * src/components/listening/ListeningAudioPlayer.jsx
 *
 * Dedicated Audio Player for IELTS Listening:
 * - Preflight user start action to bypass browser autoplay blocks
 * - Timed Mock Mode: Strict scheduled single-play at normal speed (1.0x), no scrubbing/seeking, no replaying
 * - Practice Mode: Scrubbable timeline, speed selector (0.75x, 1.0x, 1.25x), replay controls
 * - Timing stage state machine:
 *     1. 'preview' (Initial question reading time)
 *     2. 'playing' (Recording playing)
 *     3. 'checking' (2-minute final computer-format checking time)
 * - Volume slider remains fully accessible in all modes
 * - Audio stall / disconnection recovery detection
 */

import React, { useState, useRef, useEffect } from 'react';
import { formatTimeDisplay } from '../../utils/sharedAssessmentSchema';

export default function ListeningAudioPlayer({
  audioAsset,
  timingManifest,
  mode = 'practice', // 'practice' | 'timed_mock'
  onStageChange = null,
  onPlaybackEnd = null,
  onInterruption = null,
}) {
  const isMock = mode === 'timed_mock';

  // Stages: 'idle' -> 'preview' -> 'playing' -> 'checking' -> 'ended'
  const [stage, setStage] = useState('idle');
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(audioAsset?.durationSeconds || 180);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [stageSecondsLeft, setStageSecondsLeft] = useState(timingManifest?.previewSeconds || 30);
  const [isStalled, setIsStalled] = useState(false);

  const audioRef = useRef(null);
  const stageTimerRef = useRef(null);

  // Initialize audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(Math.floor(audio.duration));
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(Math.floor(audio.currentTime));
    };

    const handleEnded = () => {
      setIsPlaying(false);
      // Transition to final checking time
      const checkingSecs = timingManifest?.checkingSeconds || (isMock ? 120 : 30);
      setStage('checking');
      setStageSecondsLeft(checkingSecs);
      if (onStageChange) onStageChange('checking');
    };

    const handleWaiting = () => setIsStalled(true);
    const handlePlaying = () => setIsStalled(false);
    const handleError = () => {
      setIsStalled(true);
      if (onInterruption) onInterruption('audio_playback_device_error');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('error', handleError);
    };
  }, [timingManifest, isMock, onStageChange, onInterruption]);

  // Stage countdown timer (for preview time and checking time)
  useEffect(() => {
    if (stage === 'preview') {
      stageTimerRef.current = setInterval(() => {
        setStageSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(stageTimerRef.current);
            // Transition from preview to audio playback
            setStage('playing');
            if (onStageChange) onStageChange('playing');
            if (audioRef.current) {
              audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (stage === 'checking') {
      stageTimerRef.current = setInterval(() => {
        setStageSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(stageTimerRef.current);
            setStage('ended');
            if (onStageChange) onStageChange('ended');
            if (onPlaybackEnd) onPlaybackEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (stageTimerRef.current) clearInterval(stageTimerRef.current);
    };
  }, [stage, onStageChange, onPlaybackEnd]);

  // User click action to start the test and unlock browser audio
  const handleUserStart = () => {
    setHasStarted(true);
    const previewSecs = timingManifest?.previewSeconds || 30;
    setStage('preview');
    setStageSecondsLeft(previewSecs);
    if (onStageChange) onStageChange('preview');
  };

  const handleTogglePlayPause = () => {
    if (isMock) return; // In mock mode, playback is uninterrupted
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleReplayAudio = () => {
    if (isMock) return;
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      setCurrentTime(0);
      setStage('playing');
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleSeek = (e) => {
    if (isMock) return; // Seeking forbidden in mock mode
    const audio = audioRef.current;
    if (!audio) return;
    const target = parseFloat(e.target.value);
    audio.currentTime = target;
    setCurrentTime(target);
  };

  const handleSpeedChange = (speed) => {
    if (isMock) return; // Mock must run at 1.0x
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = speed;
      setPlaybackSpeed(speed);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  // Pre-start banner (bypasses browser autoplay restrictions)
  if (!hasStarted) {
    return (
      <div
        style={{
          padding: '1.5rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15), rgba(59, 130, 246, 0.15))',
          border: '1px solid rgba(6, 182, 212, 0.3)',
          textAlign: 'center',
          backdropFilter: 'blur(16px)',
        }}
      >
        <div style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>🎧</div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.5rem 0' }}>
          Ready to Start Listening?
        </h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', margin: '0 0 1.25rem 0', maxWidth: '520px', marginInline: 'auto' }}>
          {isMock
            ? 'In Timed Mock mode, the recording plays only once at normal speed. You will have 45 seconds to preview questions before audio starts, and 2 minutes to check answers at the end.'
            : 'In Practice mode, you can control playback, adjust speed, and replay sections as needed.'}
        </p>
        <button
          type="button"
          onClick={handleUserStart}
          style={{
            padding: '0.75rem 2rem',
            borderRadius: '12px',
            border: 'none',
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(6, 182, 212, 0.4)',
          }}
        >
          ▶️ Unlock Audio & Start Test
        </button>
      </div>
    );
  }

  // Active Controller Banner
  return (
    <div
      style={{
        padding: '1rem 1.25rem',
        borderRadius: '16px',
        background: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
      }}
    >
      <audio ref={audioRef} src={audioAsset?.uri} preload="auto" />

      {/* Stage Banner & Notification */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              background:
                stage === 'preview'
                  ? 'rgba(245, 158, 11, 0.2)'
                  : stage === 'playing'
                  ? 'rgba(6, 182, 212, 0.2)'
                  : 'rgba(16, 185, 129, 0.2)',
              color:
                stage === 'preview'
                  ? '#f59e0b'
                  : stage === 'playing'
                  ? '#06b6d4'
                  : '#10b981',
              border:
                stage === 'preview'
                  ? '1px solid rgba(245, 158, 11, 0.4)'
                  : stage === 'playing'
                  ? '1px solid rgba(6, 182, 212, 0.4)'
                  : '1px solid rgba(16, 185, 129, 0.4)',
            }}
          >
            {stage === 'preview' && `⏱️ Question Preview: ${stageSecondsLeft}s`}
            {stage === 'playing' && '🔊 Recording Playing'}
            {stage === 'checking' && `📋 Checking Time: ${formatTimeDisplay(stageSecondsLeft)}`}
            {stage === 'ended' && '✅ Test Audio Completed'}
          </span>

          {isStalled && (
            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>
              ⚠️ Audio buffering / network delay
            </span>
          )}
        </div>

        {/* Volume Control */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem' }}>🔈</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            style={{ width: '80px', accentColor: '#06b6d4', cursor: 'pointer' }}
            title="Adjust volume"
          />
        </div>
      </div>

      {/* Progress & Timeline Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {!isMock && (
          <button
            type="button"
            onClick={handleTogglePlayPause}
            disabled={stage === 'preview' || stage === 'ended'}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(6, 182, 212, 0.2)',
              color: '#06b6d4',
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
        )}

        <span style={{ fontSize: '0.82rem', color: 'var(--text-sub, #cbd5e1)', fontVariantNumeric: 'tabular-nums' }}>
          {formatTimeDisplay(currentTime)}
        </span>

        {/* Timeline Slider */}
        <input
          type="range"
          min="0"
          max={duration || 180}
          value={currentTime}
          disabled={isMock} // Strictly locked in mock exam
          onChange={handleSeek}
          style={{
            flex: 1,
            accentColor: '#06b6d4',
            cursor: isMock ? 'not-allowed' : 'pointer',
            opacity: isMock ? 0.6 : 1,
          }}
          title={isMock ? 'Seeking is disabled during timed mock exam' : 'Seek timeline'}
        />

        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted, #94a3b8)', fontVariantNumeric: 'tabular-nums' }}>
          {formatTimeDisplay(duration)}
        </span>

        {/* Practice Mode Controls: Speed & Revive / Replay Recording */}
        {!isMock && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ display: 'flex', gap: '3px' }}>
              {[0.75, 1.0, 1.25].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  style={{
                    padding: '2px 6px',
                    borderRadius: '6px',
                    border: playbackSpeed === spd ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.08)',
                    background: playbackSpeed === spd ? 'rgba(168,85,247,0.2)' : 'transparent',
                    color: playbackSpeed === spd ? '#fff' : 'var(--text-muted)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReplayAudio}
              style={{
                padding: '3px 8px',
                borderRadius: '6px',
                border: '1px solid rgba(168, 85, 247, 0.4)',
                background: 'rgba(168, 85, 247, 0.2)',
                color: '#c084fc',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
              }}
              title="Revive / Replay recording from beginning"
            >
              🔄 Revive
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
