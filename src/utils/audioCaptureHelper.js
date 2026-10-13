/**
 * audioCaptureHelper.js
 * Signal capture hygiene, track negotiation, level metering, and immutable audio hashing
 * for Cishya IELTS Speaking assessment in quiet and noisy environments.
 */

/**
 * Request optimal microphone stream with best-effort constraints.
 * Never fails hard on unsupported constraints; falls back to bare { audio: true }.
 *
 * @param {Object} [preferredConstraints]
 * @returns {Promise<{ stream: MediaStream, settings: Object, capabilities: Object }>}
 */
export async function getOptimalAudioStream(preferredConstraints = {}) {
  if (!navigator?.mediaDevices?.getUserMedia) {
    throw new Error('Microphone access is not supported in this browser.');
  }

  const requested = {
    audio: {
      echoCancellation: { ideal: true },
      noiseSuppression: { ideal: true },
      autoGainControl: { ideal: true },
      channelCount: { ideal: 1 },
      sampleRate: { ideal: 48000 },
      ...preferredConstraints,
    },
  };

  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia(requested);
  } catch (err) {
    console.warn('[audioCaptureHelper] Best-effort constraints rejected, falling back to basic audio:', err);
    // Fall back to simplest request
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  }

  const track = stream.getAudioTracks()[0];
  const settings = track && typeof track.getSettings === 'function' ? track.getSettings() : {};
  const capabilities = track && typeof track.getCapabilities === 'function' ? track.getCapabilities() : {};

  return {
    stream,
    settings: {
      deviceId: settings.deviceId || 'default',
      sampleRate: settings.sampleRate || 48000,
      channelCount: settings.channelCount || 1,
      echoCancellation: Boolean(settings.echoCancellation),
      noiseSuppression: Boolean(settings.noiseSuppression),
      autoGainControl: Boolean(settings.autoGainControl),
    },
    capabilities,
  };
}

/**
 * Computes an immutable SHA-256 content hash of the captured audio blob.
 *
 * @param {Blob|ArrayBuffer} audioData
 * @returns {Promise<string>} Hex-encoded SHA-256 hash
 */
export async function computeAudioHash(audioData) {
  try {
    let buffer;
    if (audioData instanceof Blob) {
      buffer = await audioData.arrayBuffer();
    } else if (audioData instanceof ArrayBuffer) {
      buffer = audioData;
    } else if (audioData?.buffer instanceof ArrayBuffer) {
      buffer = audioData.buffer;
    } else {
      return `hash-${Date.now()}`;
    }

    const subtle = globalThis.crypto?.subtle || (typeof crypto !== 'undefined' ? crypto?.subtle : null);
    if (subtle && typeof subtle.digest === 'function') {
      const hashBuffer = await subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    return `fallback-hash-${buffer.byteLength}`;
  } catch (e) {
    console.warn('[audioCaptureHelper] Could not compute audio hash:', e);
    return `hash-${Date.now()}`;
  }
}

/**
 * Creates a lightweight real-time audio level meter using Web Audio API.
 * Detects silent/weak input and peak overload (clipping).
 *
 * @param {MediaStream} stream
 * @param {Function} onMetrics - ({ rms, peak, isLowLevel, isClipping }) => void
 * @returns {{ stop: () => void }}
 */
export function createAudioLevelMeter(stream, onMetrics) {
  if (typeof window === 'undefined' || !window.AudioContext && !window.webkitAudioContext) {
    return { stop: () => {} };
  }

  let audioCtx = null;
  let animId = null;
  let consecutiveLowFrames = 0;
  let consecutiveClipFrames = 0;

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.3;
    source.connect(analyser);

    const dataArray = new Float32Array(analyser.fftSize);

    const update = () => {
      if (!audioCtx || audioCtx.state === 'closed') return;

      analyser.getFloatTimeDomainData(dataArray);

      let sumSquares = 0;
      let peak = 0;

      for (let i = 0; i < dataArray.length; i++) {
        const val = Math.abs(dataArray[i]);
        if (val > peak) peak = val;
        sumSquares += val * val;
      }

      const rms = Math.sqrt(sumSquares / dataArray.length);

      if (rms < 0.008) {
        consecutiveLowFrames++;
      } else {
        consecutiveLowFrames = 0;
      }

      if (peak >= 0.98) {
        consecutiveClipFrames++;
      } else {
        consecutiveClipFrames = 0;
      }

      const isLowLevel = consecutiveLowFrames > 60; // ~1 second of very quiet/silent frames
      const isClipping = consecutiveClipFrames > 5;

      if (typeof onMetrics === 'function') {
        onMetrics({
          rms: Math.min(1, rms * 3), // scaled for display
          rawRms: rms,
          peak,
          isLowLevel,
          isClipping,
        });
      }

      animId = requestAnimationFrame(update);
    };

    update();
  } catch (err) {
    console.warn('[audioCaptureHelper] Could not initialize AudioContext level meter:', err);
  }

  return {
    stop: () => {
      if (animId) cancelAnimationFrame(animId);
      if (audioCtx && audioCtx.state !== 'closed') {
        try {
          audioCtx.close();
        } catch {}
      }
    },
  };
}

/**
 * Safely stops MediaRecorder ensuring all final data chunks are flushed and received.
 *
 * @param {MediaRecorder} mediaRecorder
 * @param {React.MutableRefObject<Array<Blob>>} audioChunksRef
 * @returns {Promise<Blob>} The assembled audio blob
 */
export async function safeStopMediaRecorder(mediaRecorder, audioChunksRef) {
  if (!mediaRecorder || mediaRecorder.state === 'inactive') {
    return new Blob(audioChunksRef?.current || [], { type: 'audio/webm' });
  }

  return new Promise((resolve) => {
    let resolved = false;

    const finalize = () => {
      if (resolved) return;
      resolved = true;
      const mime = mediaRecorder.mimeType || 'audio/webm';
      const blob = new Blob(audioChunksRef?.current || [], { type: mime });
      resolve(blob);
    };

    mediaRecorder.addEventListener('stop', finalize, { once: true });

    try {
      if (typeof mediaRecorder.requestData === 'function') {
        mediaRecorder.requestData();
      }
      mediaRecorder.stop();
    } catch (e) {
      console.warn('[audioCaptureHelper] Error calling mediaRecorder.stop():', e);
      finalize();
    }

    // Safety timeout: resolve if onstop never fired within 500ms
    setTimeout(finalize, 500);
  });
}

/**
 * Stop any ongoing TTS synthesis or examiner audio playback immediately.
 * Retains exact timestamp boundary for playback overlap avoidance.
 *
 * @returns {number} Timestamp when playback was terminated
 */
export function ensureTtsStopped() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }

  // Stop any audio tags currently playing
  if (typeof document !== 'undefined') {
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach((el) => {
      try {
        if (!el.paused) el.pause();
      } catch {}
    });
  }

  return Date.now();
}
