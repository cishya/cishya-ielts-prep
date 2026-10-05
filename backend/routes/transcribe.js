/**
 * routes/transcribe.js
 * POST /api/transcribe — Proxies audio to the Python worker for word-level timestamps.
 */

import express from 'express';
import fetch from 'node-fetch';
import FormData from 'node-fetch'; // node-fetch v3 bundles FormData via the global; we use the built-in FormData below

const router = express.Router();

const SETUP_INSTRUCTIONS = [
  'Install the Python audio worker: see backend/python-worker/README.md',
  'Run: pip install faster-whisper silero-vad flask',
  'Start the worker: python worker.py (default port 8001)',
  'Ensure AUDIO_WORKER_URL=http://localhost:8001 in backend/.env',
];

router.post('/', async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({
      error: 'missing_audio',
      message: 'No audio file was uploaded. Send it as multipart/form-data with field name "audio".',
    });
  }

  const workerUrl = process.env.AUDIO_WORKER_URL || 'http://localhost:8001';
  const endpoint = `${workerUrl}/transcribe`;

  try {
    // Build a multipart form to forward to the Python worker
    const form = new globalThis.FormData();
    const blob = new Blob([file.buffer], { type: file.mimetype || 'audio/webm' });
    form.append('audio', blob, file.originalname || 'audio.webm');

    const workerRes = await fetch(endpoint, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(60_000), // 60 s timeout for transcription
    });

    if (!workerRes.ok) {
      const body = await workerRes.text().catch(() => '');
      return res.status(502).json({
        error: 'worker_error',
        message: `Python worker returned ${workerRes.status}`,
        details: body.slice(0, 500),
      });
    }

    const data = await workerRes.json();
    return res.json({ available: true, ...data });
  } catch (err) {
    console.error('[transcribe] Worker unreachable:', err.message);

    // Connection refused / timeout → worker not running
    const isUnavailable =
      err.code === 'ECONNREFUSED' ||
      err.name === 'AbortError' ||
      err.cause?.code === 'ECONNREFUSED';

    if (isUnavailable) {
      return res.status(503).json({
        available: false,
        reason: 'Python audio worker not running',
        setupInstructions: SETUP_INSTRUCTIONS,
      });
    }

    return res.status(500).json({
      error: 'internal_error',
      message: 'Unexpected error while contacting the transcription worker.',
    });
  }
});

export default router;
