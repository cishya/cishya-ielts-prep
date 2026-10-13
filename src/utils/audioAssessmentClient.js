/**
 * audioAssessmentClient.js
 * Browser-side client for the IELTS backend assessment API.
 *
 * Integration statuses:
 *   'unconfigured'  — API key missing, returns setup instructions
 *   'worker_down'   — Python worker not running
 *   'api_error'     — Provider error (e.g. rate limit, bad audio)
 *   'ok'            — Successful response
 *
 * All functions return { status, data?, error?, setupInstructions? }
 */

import { getAuthIdToken } from '../firebase.js';

const CONFIGURED_BACKEND = import.meta.env.VITE_BACKEND_URL;

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function postAudio(endpoint, audioBlob, extraFields = {}) {
  const form = new FormData();
  const ext = audioBlob.type.includes('mp4') ? 'mp4'
    : audioBlob.type.includes('ogg') ? 'ogg'
    : audioBlob.type.includes('wav') ? 'wav'
    : 'webm';
  form.append('audio', audioBlob, `recording.${ext}`);
  Object.entries(extraFields).forEach(([k, v]) => form.append(k, String(v)));

  const token = await getAuthIdToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Try configured URL, relative path (Vite proxy), and direct port 3001
  const targets = CONFIGURED_BACKEND
    ? [`${CONFIGURED_BACKEND}${endpoint}`]
    : [endpoint, `http://localhost:3001${endpoint}`];

  let lastError = null;

  for (const url of targets) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000); // 45s timeout

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: form,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const json = await res.json();

      if (!res.ok) {
        if (json.error === 'configuration_required') {
          return { status: 'unconfigured', error: json.message, setupInstructions: json.setupInstructions };
        }
        return { status: 'api_error', error: json.message || `HTTP ${res.status}`, raw: json };
      }

      return { status: 'ok', data: json };
    } catch (err) {
      clearTimeout(timeout);
      lastError = err;
      if (err.name === 'AbortError') {
        return { status: 'api_error', error: 'Request timed out after 45 seconds.' };
      }
      // Continue to next target candidate
    }
  }

  return { status: 'worker_down', error: lastError?.message || 'Cannot reach assessment backend.', setupInstructions: BACKEND_SETUP_INSTRUCTIONS };
}

// ─── API status check ─────────────────────────────────────────────────────────

export async function checkBackendStatus() {
  const targets = CONFIGURED_BACKEND
    ? [`${CONFIGURED_BACKEND}/api/status`]
    : ['/api/status', 'http://localhost:3001/api/status'];

  for (const url of targets) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const data = await res.json();
        return { reachable: true, ...data };
      }
    } catch {
      // Continue
    }
  }
  return { reachable: false, geminiConfigured: false, workerAvailable: false };
}

// ─── Gemini audio assessment ──────────────────────────────────────────────────

/**
 * Send audio to Gemini for full IELTS assessment.
 * @param {Blob} audioBlob — The candidate's recording (examiner audio must NOT be included)
 * @param {string} question — The examiner's question text
 * @param {string} part — 'Part 1' | 'Part 2' | 'Part 3'
 * @param {string} [candidateTranscript] — Optional Web Speech transcript for context
 * @returns {Promise<{status, data?, error?, setupInstructions?}>}
 */
export async function assessWithGemini(audioBlob, question, part, candidateTranscript = '') {
  if (!audioBlob || audioBlob.size < 1000) {
    return { status: 'api_error', error: 'Audio blob is empty or too small to assess.' };
  }

  return postAudio('/api/assess', audioBlob, {
    question,
    part,
    candidateTranscript,
  });
}

// ─── Word timestamps (Python worker) ─────────────────────────────────────────

/**
 * Get word-level timestamps from the Python faster-whisper worker.
 * @param {Blob} audioBlob
 * @returns {Promise<{status, data?, error?}>}
 *   data shape: { words: [{word, start, end, probability, uncertain}], full_transcript, ... }
 */
export async function getWordTimestamps(audioBlob) {
  if (!audioBlob || audioBlob.size < 1000) {
    return { status: 'api_error', error: 'Audio blob is empty.' };
  }
  return postAudio('/api/transcribe', audioBlob);
}

// ─── Pause detection (Python worker) ─────────────────────────────────────────

/**
 * Get speech activity and pause detection from the Python Silero VAD worker.
 * @param {Blob} audioBlob — Candidate's response audio only
 * @returns {Promise<{status, data?, error?}>}
 *   data shape: { speech_intervals, pause_intervals, total_speech_duration, ... }
 */
export async function detectPauses(audioBlob) {
  if (!audioBlob || audioBlob.size < 1000) {
    return { status: 'api_error', error: 'Audio blob is empty.' };
  }
  return postAudio('/api/vad', audioBlob);
}

// ─── Full pipeline orchestrator ───────────────────────────────────────────────

/**
 * Run the complete audio assessment pipeline.
 * Calls Gemini + timestamps + VAD in parallel.
 * Any individual failure is captured and labeled — it does NOT abort the whole pipeline.
 *
 * @param {Blob} audioBlob
 * @param {string} question
 * @param {string} part
 * @param {string} [candidateTranscript]
 * @returns {Promise<AudioAssessmentResult>}
 */
async function withAuxiliaryTimeout(promise, ms = 8000) {
  let timer;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ status: 'worker_down', error: `Optional worker timed out after ${ms}ms` }), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

export async function runFullAudioPipeline(audioBlob, question, part, candidateTranscript = '', options = {}) {
  let sourceAudioHash = options.sourceAudioHash || null;
  if (!sourceAudioHash && audioBlob) {
    try {
      const { computeAudioHash } = await import('./audioCaptureHelper.js');
      sourceAudioHash = await computeAudioHash(audioBlob);
    } catch {
      sourceAudioHash = `hash-${Date.now()}`;
    }
  }

  const [geminiResult, timestampResult, vadResult] = await Promise.allSettled([
    assessWithGemini(audioBlob, question, part, candidateTranscript),
    withAuxiliaryTimeout(getWordTimestamps(audioBlob), 8000),
    withAuxiliaryTimeout(detectPauses(audioBlob), 8000),
  ]);

  const gemini   = geminiResult.status === 'fulfilled' ? geminiResult.value : { status: 'api_error', error: geminiResult.reason?.message };
  const timestamps = timestampResult.status === 'fulfilled' ? timestampResult.value : { status: 'api_error', error: timestampResult.reason?.message };
  const vad      = vadResult.status === 'fulfilled' ? vadResult.value : { status: 'api_error', error: vadResult.reason?.message };

  // Determine overall pipeline status
  const geminiOk   = gemini.status === 'ok';
  const timestampOk = timestamps.status === 'ok';
  const vadOk      = vad.status === 'ok';

  // Merge quality observations and segments from Gemini and faster-whisper worker
  const rawGemini = geminiOk ? (gemini.data?.assessment || gemini.data) : null;
  const mergedQualityObservations = [
    ...(rawGemini?.qualityObservations || []),
    ...(timestamps.data?.quality_observations || []),
  ];
  const mergedSegments = timestamps.data?.segments || [];

  return {
    // Pipeline metadata
    pipelineStatus: {
      gemini:     { status: gemini.status,     configured: gemini.status !== 'unconfigured' },
      timestamps: { status: timestamps.status, configured: timestamps.status !== 'worker_down' },
      vad:        { status: vad.status,        configured: vad.status !== 'worker_down' },
    },

    sourceAudioHash,
    qualityObservations: mergedQualityObservations,
    segments: mergedSegments,
    signalMetrics: timestamps.data?.signal_metrics || null,

    // Gemini assessment data (or error) — unwraps { success: true, assessment: { ... } }
    geminiAssessment: rawGemini,
    geminiError:      geminiOk ? null : { status: gemini.status, message: gemini.error, setupInstructions: gemini.setupInstructions },

    // Word timestamps (or null if unavailable)
    wordTimestamps:   timestampOk ? timestamps.data : null,
    timestampError:   timestampOk ? null : { status: timestamps.status, message: timestamps.error },

    // Pause detection (or null if unavailable)
    pauseData:        vadOk ? vad.data : null,
    vadError:         vadOk ? null : { status: vad.status, message: vad.error },

    // Capability summary
    capabilities: {
      pronunciationAssessment: geminiOk,
      wordTimestamps:          timestampOk,
      pauseDetection:          vadOk,
      overallBandEstimate:     geminiOk, // only when all 4 criteria assessed
      qualityObservations:     mergedQualityObservations.length > 0,
      segmentUncertainty:      Boolean(timestamps.data?.capabilities?.uncertainty_detection),
    },

    // Integration state — controls what the UI shows
    integrationState: gemini.status === 'unconfigured'
      ? 'needs_configuration'
      : gemini.status === 'worker_down'
      ? 'backend_offline'
      : geminiOk
      ? (timestampOk && vadOk ? 'full' : 'partial')
      : 'assessment_failed',

    setupInstructions: gemini.setupInstructions || null,
  };
}

// ─── Setup instructions ───────────────────────────────────────────────────────

export const BACKEND_SETUP_INSTRUCTIONS = [
  'Navigate to the backend directory:  cd backend',
  'Install dependencies:  npm install',
  'Copy the environment file:  cp .env.example .env',
  'Edit .env and set GEMINI_API_KEY (get yours at https://aistudio.google.com/apikey)',
  'Start the backend:  npm run dev',
  'The backend will run on http://localhost:3001',
  '',
  'For word timestamps and pause detection (optional):',
  'Navigate to backend/python/',
  'Create a virtual environment and activate it',
  'Install:  pip install -r requirements.txt',
  'Start:  uvicorn main:app --host 0.0.0.0 --port 8001',
];
