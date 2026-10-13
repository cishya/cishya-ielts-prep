/**
 * routes/assess.js
 * POST /api/assess — Receives audio + question context, calls Gemini, returns structured assessment.
 */

import express from 'express';
import { assessAudio } from '../utils/geminiClient.js';
import { validateAudio } from '../utils/audioValidator.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const file = req.file;
    const { question, part, candidateTranscript } = req.body;

    console.log(`[assess] Request received: file=${file ? file.size + 'B' : 'none'}, part=${part}, question="${question?.slice(0, 30)}..."`);

    // --- Validate presence of audio ---
    if (!file) {
      return res.status(400).json({
        error: 'missing_audio',
        message: 'No audio file was uploaded. Send it as multipart/form-data with field name "audio".',
      });
    }

    // --- Validate question ---
    if (!question || !question.trim()) {
      return res.status(400).json({
        error: 'missing_question',
        message: 'The "question" field is required.',
      });
    }

    // --- Validate audio buffer and MIME type ---
    const mimeType = file.mimetype || 'audio/webm';
    const validation = validateAudio(file.buffer, mimeType);
    if (!validation.valid) {
      console.warn('[assess] Audio validation failed:', validation.issue);
      return res.status(400).json({
        error: 'invalid_audio',
        message: validation.issue,
      });
    }

    // --- Compute immutable source audio hash ---
    import('crypto').then(() => {}); // ESM sanity
    const crypto = await import('crypto');
    const sourceAudioHash = crypto.createHash('sha256').update(file.buffer).digest('hex');

    // --- Call Gemini ---
    console.log('[assess] Calling Gemini for audio assessment...');
    const assessment = await assessAudio({
      audioBuffer: file.buffer,
      mimeType: validation.mimeType,
      question: question.trim(),
      part: (part || 'Part 1').trim(),
      candidateTranscript: candidateTranscript?.trim() || undefined,
    });

    if (assessment) {
      assessment.sourceAudioHash = sourceAudioHash;
    }

    console.log('[assess] Assessment complete. audioQuality:', JSON.stringify(assessment?.audioQuality), 'provisionalBand:', assessment?.provisionalBand);

    // If audio was rejected, silent, or unassessable, do not consume candidate quota
    if (assessment?.audioQuality?.status === 'cannot_assess') {
      if (req.quotaReservation?.refund) {
        req.quotaReservation.refund();
      }
    }

    return res.json({ success: true, assessment, sourceAudioHash });
  } catch (err) {
    console.error('[assess] Error:', err.message);

    // Missing API key → 503 with setup instructions
    if (err.code === 'MISSING_API_KEY') {
      return res.status(503).json({
        error: 'configuration_required',
        message: err.message,
        setupInstructions: err.setupInstructions,
      });
    }

    // Gemini API errors → 502
    if (err.code === 'GEMINI_API_ERROR') {
      return res.status(502).json({
        error: 'provider_error',
        message: err.message,
        details: err.details || null,
        setupInstructions: err.setupInstructions || null,
      });
    }

    // JSON parse failure — still a 502 (bad data from upstream)
    if (err.code === 'PARSE_ERROR') {
      return res.status(502).json({
        error: 'parse_error',
        message: err.message,
        rawResponseSnippet: err.rawResponse || null,
      });
    }

    // Catch-all 500
    return res.status(500).json({
      error: 'internal_error',
      message: 'An unexpected error occurred during assessment.',
    });
  }
});

export default router;
