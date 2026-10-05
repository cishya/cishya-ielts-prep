/**
 * routes/vad.js
 * POST /api/vad — Proxies audio to the Python worker for Voice Activity Detection (pause analysis).
 */

import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

router.post('/', async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({
      error: 'missing_audio',
      message: 'No audio file was uploaded. Send it as multipart/form-data with field name "audio".',
    });
  }

  const workerUrl = process.env.AUDIO_WORKER_URL || 'http://localhost:8001';
  const endpoint = `${workerUrl}/vad`;

  try {
    // Build a multipart form to forward to the Python worker
    const form = new globalThis.FormData();
    const blob = new Blob([file.buffer], { type: file.mimetype || 'audio/webm' });
    form.append('audio', blob, file.originalname || 'audio.webm');

    const workerRes = await fetch(endpoint, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(30_000), // 30 s timeout for VAD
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
    console.error('[vad] Worker unreachable:', err.message);

    const isUnavailable =
      err.code === 'ECONNREFUSED' ||
      err.name === 'AbortError' ||
      err.cause?.code === 'ECONNREFUSED';

    if (isUnavailable) {
      return res.status(503).json({
        available: false,
        reason: 'Python audio worker not running',
      });
    }

    return res.status(500).json({
      error: 'internal_error',
      message: 'Unexpected error while contacting the VAD worker.',
    });
  }
});

export default router;
