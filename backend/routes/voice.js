/**
 * routes/voice.js
 * Unified Sulafat Voice API Endpoint for Cishya IELTS Platform.
 *
 * Implements:
 * - One consistent voice (Sulafat) across English and Uzbek.
 * - Dynamic delivery modes: conversation, supportive, examiner.
 * - Same-origin security with credentials held exclusively in backend secrets.
 * - Exact Uzbek letter normalization and pronunciation notes.
 * - High-speed in-memory LRU caching.
 * - Honest recoverable error handling (NO silent fallback to browser/robot male voices).
 */

import express from 'express';
import { sulafatVoiceService, VoiceServiceError, normalizeUzbek } from '../services/sulafatVoiceService.js';

const router = express.Router();

// GET /api/voice/status
router.get('/status', (_req, res) => {
  try {
    const status = sulafatVoiceService.status();
    return res.json({
      status: 'online',
      service: 'Cishya Unified Sulafat Voice Service',
      voiceIdentity: 'Sulafat',
      assistantIdentity: 'Cishya AI',
      ...status,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/voice/synthesize
 * Body: {
 *   text: string,
 *   language?: 'en' | 'uz',       // Speech language
 *   mode?: 'conversation' | 'supportive' | 'examiner', // Delivery mode
 *   lang?: string,               // Backward compatibility alias for language
 *   persona?: string,            // Backward compatibility alias for mode
 *   format?: 'binary' | 'base64'
 * }
 */
router.post('/synthesize', async (req, res) => {
  try {
    const {
      text,
      language,
      lang,
      mode,
      persona,
      format = 'binary'
    } = req.body || {};

    let trimmedText = typeof text === 'string' ? text.trim() : '';
    // Strip any rogue SSML/XML tags so text is 100% human speech
    trimmedText = trimmedText
      .replace(/<sub\s+alias=["']([^"']+)["']>.*?<\/sub>/gi, '$1')
      .replace(/<break[^>]*>/gi, ', ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!trimmedText) {
      return res.status(400).json({
        error: 'empty_text',
        message: 'Text to synthesize cannot be empty.',
      });
    }

    // 1. Separate settings: Voice identity is always Sulafat
    // 2. Speech language: en | uz (default 'en')
    const rawLang = language || lang || 'en';
    const speechLanguage = (rawLang === 'uz' || rawLang === 'uz-UZ') ? 'uz' : 'en';

    // 3. Delivery mode: conversation | supportive | examiner (default 'conversation')
    let deliveryMode = mode;
    if (!deliveryMode) {
      if (persona === 'examiner') deliveryMode = 'examiner';
      else if (persona === 'feedback' || persona === 'supportive' || persona === 'checker') deliveryMode = 'supportive';
      else deliveryMode = 'conversation';
    }

    const { wavBuffer, audioBuffer, mimeType, fromCache } = await sulafatVoiceService.synthesize(
      trimmedText,
      speechLanguage,
      deliveryMode
    );
    const finalBuffer = audioBuffer || wavBuffer;
    const finalMime = mimeType || 'audio/wav';

    if (format === 'base64') {
      return res.json({
        success: true,
        voice: 'Sulafat',
        model: sulafatVoiceService.model,
        language: speechLanguage,
        mode: deliveryMode,
        fromCache,
        mimeType: finalMime,
        audioBase64: finalBuffer.toString('base64'),
      });
    }

    res.setHeader('Content-Type', finalMime);
    res.setHeader('Content-Length', finalBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Voice-Identity', 'Sulafat');
    res.setHeader('X-Speech-Language', speechLanguage);
    res.setHeader('X-Delivery-Mode', deliveryMode);
    res.setHeader('X-Audio-Cached', fromCache ? 'hit' : 'miss');

    return res.end(finalBuffer);
  } catch (err) {
    const status = err instanceof VoiceServiceError ? err.status : 500;
    const code = err.code || 'synthesis_failed';

    console.warn(`[voice-api] Synthesis failed (${status}):`, err.message);

    return res.status(status).json({
      error: err.message,
      code,
      status,
      voice: 'Sulafat',
      recoverable: true,
      recoveryHint: status === 429
        ? 'Gemini quota or rate limit reached. The AI partner is ready in text chat mode, or retry in a few moments.'
        : status === 503
        ? 'GEMINI_API_KEY is not configured on the backend.'
        : 'Please verify the sentence length or try again in a moment.'
    });
  }
});

/**
 * GET /api/voice/stream
 * Query: ?text=...&language=en|uz&mode=conversation|supportive|examiner
 */
router.get('/stream', async (req, res) => {
  try {
    const { text, language, lang, mode, persona } = req.query || {};

    let trimmedText = typeof text === 'string' ? text.trim() : '';
    trimmedText = trimmedText
      .replace(/<sub\s+alias=["']([^"']+)["']>.*?<\/sub>/gi, '$1')
      .replace(/<break[^>]*>/gi, ', ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!trimmedText) {
      return res.status(400).send('Text query parameter is required.');
    }

    const rawLang = language || lang || 'en';
    const speechLanguage = (rawLang === 'uz' || rawLang === 'uz-UZ') ? 'uz' : 'en';

    let deliveryMode = mode;
    if (!deliveryMode) {
      if (persona === 'examiner') deliveryMode = 'examiner';
      else if (persona === 'feedback' || persona === 'supportive') deliveryMode = 'supportive';
      else deliveryMode = 'conversation';
    }

    const { wavBuffer, audioBuffer, mimeType, fromCache } = await sulafatVoiceService.synthesize(
      trimmedText,
      speechLanguage,
      deliveryMode
    );
    const finalBuffer = audioBuffer || wavBuffer;
    const finalMime = mimeType || 'audio/wav';

    res.setHeader('Content-Type', finalMime);
    res.setHeader('Content-Length', finalBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Voice-Identity', 'Sulafat');
    res.setHeader('X-Speech-Language', speechLanguage);
    res.setHeader('X-Delivery-Mode', deliveryMode);
    res.setHeader('X-Audio-Cached', fromCache ? 'hit' : 'miss');

    return res.end(finalBuffer);
  } catch (err) {
    const status = err instanceof VoiceServiceError ? err.status : 500;
    return res.status(status).send(`Voice stream error (${status}): ${err.message}`);
  }
});

export { normalizeUzbek };
export default router;
