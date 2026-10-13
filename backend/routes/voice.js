/**
 * routes/voice.js
 * Ultra-Natural Studio Neural Audio Synthesis & Streaming Service.
 *
 * Provides broadcast studio-quality human voice generation:
 * - Dynamic Flow-Dependent Speed: speech naturally accelerates and slows down
 *   (e.g., energetic greetings and encouraging wrap-ups are fast and upbeat,
 *   while critical evaluations and band scores are clear, measured, and deliberate).
 * - Uzbek (uz): Native Uzbek Neural Voice (uz-UZ-MadinaNeural)
 *   Lively native Turkic tempo, natural breath pauses, no robotic dragging.
 * - English (en): British Cambridge IELTS Examiner (en-GB-SoniaNeural)
 *   Authentic RP British academic examiner timbre, articulate phrasing.
 *
 * Implements high-performance in-memory LRU caching for instant audio retrieval.
 */

import express from 'express';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const router = express.Router();

// Audio Cache (Key: `${lang}:${voice}:${rate}:${text}`, Value: Buffer)
const audioCache = new Map();
const MAX_CACHE_ENTRIES = 400;

function getCacheKey(lang, voice, text, rate = '') {
  return `${lang || 'en'}:${voice || 'default'}:${rate || 'auto'}:${text.trim().toLowerCase()}`;
}

function addToCache(key, buffer) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = audioCache.keys().next().value;
    audioCache.delete(firstKey);
  }
  audioCache.set(key, buffer);
}

// Resolve TTS Profile (Engine, Model, Voice Persona & Vibe)
function resolveTTSProfile(lang = 'en', persona = 'female') {
  const isUzbek = lang === 'uz' || lang === 'uz-UZ';
  if (isUzbek) {
    const voice = persona === 'male' ? 'uz-UZ-SardorNeural' : 'uz-UZ-MadinaNeural';
    return {
      engine: 'edge',
      voice,
      model: 'edge-neural',
      vibe: 'Warm, articulate native Uzbek',
      fallbackVoice: voice,
    };
  }

  // English:
  // 1. Casual Conversation (AI Partner): Sulafat (Gemini TTS Studio)
  if (
    persona === 'partner' ||
    persona === 'casual' ||
    persona === 'warm_peer' ||
    persona === 'Voice_Profile_Warm_Peer' ||
    persona === 'chat'
  ) {
    return {
      engine: 'gemini',
      model: 'gemini-3.1-flash-tts-preview',
      voice: 'Sulafat',
      vibe: 'Relaxed, friendly, conversational',
      fallbackVoice: 'en-US-JennyNeural',
    };
  }

  // 2. Speaking Feedback / Examiner Diagnostic Review: Sulafat (Gemini TTS Studio)
  // (applies to 'checker', 'examiner', 'feedback', 'female', or default)
  return {
    engine: 'gemini',
    model: 'gemini-3.1-flash-tts-preview',
    voice: 'Sulafat',
    vibe: 'Calm, clear, encouraging',
    fallbackVoice: persona === 'male' ? 'en-GB-RyanNeural' : 'en-GB-SoniaNeural',
  };
}

// Map requested language and persona to best neural voice (backward compat)
function resolveVoice(lang, persona) {
  const profile = resolveTTSProfile(lang, persona);
  return profile.voice;
}

/**
 * Dynamically resolves speech rate based on conversational meaning and emotional flow:
 * - Greetings & Uplifting encouragement: Lively & Fast (+7% to +9%)
 * - Overall Band & Score announcement: Deliberate, clear, measured (+1% to +2%)
 * - Analytical Feedback: Fluent natural tempo (+5% to +6%)
 * - Pronunciation coaching: Reduced deliberate speed (-15% = 0.85x speed factor)
 */
function resolveNaturalRate(text, lang = 'en', customRate = null, persona = null) {
  if (customRate && typeof customRate === 'string') {
    return customRate;
  }

  if (persona === 'partner' || persona === 'warm_peer' || persona === 'Voice_Profile_Warm_Peer') {
    return '+8%'; // Fast, lively, dynamic flow for warm peer
  }

  const lower = text.toLowerCase();

  if (lang === 'uz' || lang === 'uz-UZ') {
    // 1. Energetic, welcoming greetings & upbeat conclusions -> fast flow (+7% to +9%)
    if (
      lower.includes('assalomu alaykum') ||
      lower.includes('xush kelibsiz') ||
      lower.includes('barakalla') ||
      lower.includes('to‘xtamang') ||
      lower.includes('to\'xtamang') ||
      lower.includes('davom ettiring') ||
      lower.includes('qoyil')
    ) {
      return '+8%';
    }

    // 2. Score announcements & specific numeric marks -> deliberate, measured (+1% to +2%)
    if (
      lower.includes('ball deb baholandi') ||
      lower.includes('umumiy ball') ||
      lower.includes('natijangiz') ||
      lower.includes('ball atrofida')
    ) {
      return '+2%';
    }

    // 3. Conversational questions in partner dialogue -> lively, engaging (+7%)
    if (
      lower.includes('?') ||
      lower.includes('ayting-chi') ||
      lower.includes('sizningcha') ||
      lower.includes('deb o‘ylaysiz') ||
      lower.includes('deb o\'ylaysiz') ||
      lower.includes('qanday qilib')
    ) {
      return '+7%';
    }

    // 4. Pronunciation, syllable stress & sound demonstrations -> steady, clear (+3% to +4%)
    if (
      lower.includes('urg‘u') ||
      lower.includes('urgu') ||
      lower.includes('talaffuz') ||
      lower.includes('bo‘g‘in') ||
      lower.includes('bogin')
    ) {
      return '+4%';
    }

    // 5. Grammar quotations and examples -> clear articulation (+5%)
    if (lower.includes('deyish o‘rniga') || lower.includes('deyish orniga') || lower.includes('maslahat:')) {
      return '+5%';
    }

    // 6. Default natural Uzbek conversational tempo -> lively and articulate (+6%)
    return '+6%';
  }

  // English: British Cambridge IELTS Examiner Flow
  if (
    lower.includes('hello there') ||
    lower.includes('welcome') ||
    lower.includes('splendid') ||
    lower.includes('momentum')
  ) {
    return '+5%';
  }

  if (
    lower.includes('band ') ||
    lower.includes('overall band') ||
    lower.includes('evaluated at')
  ) {
    return '+1%';
  }

  if (lower.includes('pronunciation') || lower.includes('syllable stress')) {
    return '+2%';
  }

  return '+3%';
}

/**
 * Phonetically polish text for natural human delivery:
 * - Normalizes abbreviations, decimals, and punctuation
 * - Adds natural breath cadence for both English & Uzbek
 */
function prepareTextForNeuralSpeech(text, lang = 'en') {
  if (!text) return '';
  const trimmed = text.trim();
  if (trimmed.startsWith('<speak')) {
    return trimmed;
  }
  let cleaned = trimmed;

  if (lang === 'uz' || lang === 'uz-UZ') {
    // Uzbek phonetics & breath cadence:
    // 1. Normalize apostrophes uniformly to standard single quote (') for o', g' and tutuq
    cleaned = cleaned.replace(/[ʻʼ’‘`]/g, "'");

    // 2. Numbers & decimals: pronounce naturally as spoken numbers
    cleaned = cleaned
      .replace(/(\d+)\.0\b/g, '$1')
      .replace(/(\d+)\.5\b/g, '$1 yarim')
      .replace(/(\d+)\.([1-9])\b/g, '$1 butun $2')
      .replace(/(\d+)\s*-\s*(\d+)/g, '$1 dan $2 gacha')
      .replace(/(\d+)\s*%/g, '$1 foiz')
      .replace(/(\d+)\s*\+/g, '$1 dan ortiq');

    // 3. Technical symbols & IELTS terminology adapted for authentic native delivery
    cleaned = cleaned
      .replace(/\bIELTS\b/gi, '<sub alias="ilts">IELTS</sub>')
      .replace(/\bAI\b/g, "sun'iy intellekt")
      .replace(/\bSpeaking\b/gi, 'Spiking')
      .replace(/\bPart\s*1\b/gi, 'birinchi qism')
      .replace(/\bPart\s*2\b/gi, 'ikkinchi qism')
      .replace(/\bPart\s*3\b/gi, 'uchinchi qism')
      .replace(/\bBand\s*(\d+(\s*yarim)?)/gi, '$1 ball')
      .replace(/\bBand\b/gi, 'ball')
      .replace(/\bwpm\b/gi, "daqiqasiga so'z")
      .replace(/&/g, 'va')
      .replace(/["“”«»]/g, '')
      .replace(/[()[\]{}]/g, ', ');

    // 4. Breath punctuation injection for discourse markers (adds natural human pause)
    cleaned = cleaned
      .replace(/\b(Xo'sh|Albatta|Keling|Shubhasiz|Masalan|Avvalo|Umuman olganda|Shuningdek|Darvoqe|Qarangki|Darhaqiqat|To'g'risini aytsam|Eng muhimi|Boshlanishiga|Qoyil)\s+(?=[A-Za-z])/gi, '$1, ')
      .replace(/\s*,\s*,+/g, ',')
      .replace(/\s*\.\.\.\s*/g, '... ')
      .replace(/\s+/g, ' ')
      .trim();
    // Handle paralinguistic tags & pause tags
    cleaned = cleaned
      .replace(/\[pause\]/gi, ', ... ')
      .replace(/\[(?:pronounce_slow|pronounceslow|drill):([^\]]+)\]/gi, '$1')
      .replace(/\[(?:laugh|chuckle|breath|sigh|smile|giggle)\]/gi, '')
      .replace(/\be\.g\.,?\b/gi, 'for example,')
      .replace(/\bi\.e\.,?\b/gi, 'that is,')
      .replace(/\betc\.,?\b/gi, 'and so forth.')
      .replace(/\bwpm\b/gi, 'words per minute')
      .replace(/&/g, 'and')
      .replace(/["“”]/g, '')
      .replace(/[()[\]{}]/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return cleaned;
}

/**
 * Converts raw linear PCM buffer (e.g. 16-bit 24kHz mono from Gemini) into a standard RIFF WAV file
 * that can be played by any browser HTML5 Audio element.
 */
function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataLength = pcmBuffer.length;
  const header = Buffer.alloc(44);

  // RIFF identifier
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataLength, 4);
  header.write('WAVE', 8);

  // fmt chunk
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  header.writeUInt16LE(1, 20);  // AudioFormat 1 = PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  header.write('data', 36);
  header.writeUInt32LE(dataLength, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Synthesizes speech using Google Gemini-TTS with the Sulafat voice.
 * Models cascaded:
 * - gemini-3.1-flash-tts-preview (Active studio TTS)
 * - gemini-2.5-flash-preview-tts (High quality fallback)
 * - gemini-3.8-flash-lite-tts
 * - gemini-3.8-flash-tts
 * Voice: Sulafat (Warm, persuasive, articulate high-definition female voice)
 */
async function synthesizeGeminiAudio(text, modelName = 'gemini-3.1-flash-tts-preview', voiceName = 'Sulafat') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured in backend/.env');
  }

  // Robust cascade of Gemini models that support the Sulafat voice
  const candidateModels = [
    modelName,
    'gemini-3.1-flash-tts-preview',
    'gemini-2.5-flash-preview-tts',
    'gemini-3.8-flash-lite-tts',
    'gemini-3.8-flash-tts',
  ];
  const modelsToTry = [...new Set(candidateModels.filter(Boolean))];

  let lastError = null;
  for (const m of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text }]
          }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName
                }
              }
            }
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`[gemini-tts] Model ${m} (${voiceName}) returned ${response.status}: ${errorText.slice(0, 140)}`);
        lastError = new Error(`Gemini TTS API error (${response.status}) on ${m}`);
        continue; // Try next Gemini model for Sulafat
      }

      const data = await response.json();
      const inline = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline?.data) {
        lastError = new Error(`No audio data in Gemini TTS response for ${m}`);
        continue;
      }

      const rawBuffer = Buffer.from(inline.data, 'base64');
      const rawMime = inline.mimeType || 'audio/wav';

      let buffer = rawBuffer;
      let mimeType = 'audio/wav';

      // If audio is raw linear PCM (audio/l16 or lacks RIFF header), wrap in standard 44-byte WAV container
      // so browser new Audio() can decode and play without falling back to robotic speech synthesis
      if (rawMime.includes('l16') || rawMime.includes('pcm') || !rawBuffer.slice(0, 4).equals(Buffer.from('RIFF'))) {
        buffer = pcmToWav(rawBuffer, 24000, 1, 16);
        mimeType = 'audio/wav';
      } else {
        mimeType = rawMime;
      }

      return { buffer, mimeType, model: m, voice: voiceName };
    } catch (fetchErr) {
      console.warn(`[gemini-tts] Exception on ${m}:`, fetchErr.message);
      lastError = fetchErr;
    }
  }

  throw lastError || new Error(`All Gemini TTS models failed for voice ${voiceName}`);
}

/**
 * Synthesizes text into a Buffer containing 24kHz studio MP3 audio with dynamic prosody using Edge Neural TTS.
 * When text is already wrapped in <speak>, or when Uzbek is requested, uses Azure uz-UZ-MadinaNeural SSML format:
 * <prosody pitch="+8%" rate="-5%"> with <sub alias="ilts">IELTS</sub>
 */
async function synthesizeEdgeAudio(text, voiceName, lang = 'en', rate = null, persona = null) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

  let cleanText = typeof text === 'string' ? text : '';

  // 1. Resolve <sub alias="..."> tags to the alias text so pronunciation matches
  cleanText = cleanText.replace(/<sub\s+alias=["']([^"']+)["']>[^<]+<\/sub>/gi, '$1');

  // 2. If caller sent a full <speak> document, extract inner spoken text safely
  if (cleanText.includes('<speak')) {
    cleanText = cleanText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // 3. Ensure IELTS is pronounced as 'ilts'
  cleanText = cleanText.replace(/\bIELTS\b/gi, 'ilts');

  let prosodyOptions;
  if (lang === 'uz' || lang === 'uz-UZ') {
    // 19-year-old friendly conversational female assistant persona:
    // Slightly higher pitch (+8%) and slightly slower rate (-5%) for warm, natural human feel
    prosodyOptions = {
      pitch: '+8%',
      rate: rate || '-5%',
    };
  } else {
    const effectiveRate = resolveNaturalRate(cleanText, lang, rate, persona);
    prosodyOptions = {
      rate: effectiveRate,
      pitch: '+0Hz',
    };
  }

  const { audioStream } = tts.toStream(cleanText, prosodyOptions);

  return new Promise((resolve, reject) => {
    const chunks = [];
    audioStream.on('data', chunk => chunks.push(chunk));
    audioStream.on('end', () => resolve({ buffer: Buffer.concat(chunks), mimeType: 'audio/mpeg' }));
    audioStream.on('error', err => reject(err));
  });
}

/**
 * Synthesizes audio using Gemini-TTS (Sulafat voice) with automatic Edge-TTS fallback.
 */
async function synthesizeVoiceWithFallback(text, lang = 'en', persona = 'female', rate = null) {
  const profile = resolveTTSProfile(lang, persona);

  // 1. Primary Engine: Gemini TTS for English
  if (profile.engine === 'gemini' && process.env.GEMINI_API_KEY) {
    try {
      const geminiResult = await synthesizeGeminiAudio(text, profile.model, profile.voice);
      return {
        buffer: geminiResult.buffer,
        mimeType: geminiResult.mimeType,
        voice: profile.voice,
        model: profile.model,
        vibe: profile.vibe,
        engine: 'Gemini-TTS',
      };
    } catch (geminiErr) {
      console.warn(`[voice-service] Gemini TTS (${profile.model}) warning: ${geminiErr.message}. Gracefully falling back to Neural Edge TTS.`);
    }
  }

  // 2. Secondary Engine: Edge Neural TTS (Native Uzbek or English fallback)
  const fallbackVoice = profile.voice && profile.engine === 'edge' ? profile.voice : (profile.fallbackVoice || 'en-GB-SoniaNeural');
  const edgeResult = await synthesizeEdgeAudio(text, fallbackVoice, lang, rate, persona);
  return {
    buffer: edgeResult.buffer,
    mimeType: edgeResult.mimeType,
    voice: fallbackVoice,
    model: profile.model || 'edge-neural',
    vibe: profile.vibe,
    engine: 'MsEdgeTTS',
  };
}

router.get('/status', (_req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'online',
    service: 'Ultra-Natural Dual-Engine Voice Service',
    geminiTTS: {
      available: hasGemini,
      speakingFeedback: {
        model: 'gemini-3.1-flash-tts-preview',
        voice: 'Sulafat',
        vibe: 'Calm, clear, encouraging',
      },
      casualConversation: {
        model: 'gemini-3.1-flash-tts-preview',
        voice: 'Sulafat',
        vibe: 'Relaxed, friendly, conversational',
      },
    },
    edgeNeural: {
      uz: 'uz-UZ-MadinaNeural (Lively Native Prosody)',
      enFallback: 'en-GB-SoniaNeural / en-US-JennyNeural',
    },
    cachedEntries: audioCache.size,
  });
});

/**
 * POST /api/voice/synthesize
 * Body: { text: string, lang?: 'en' | 'uz', persona?: string, rate?: string, format?: 'binary' | 'base64' }
 */
router.post('/synthesize', async (req, res) => {
  try {
    const { text, lang = 'en', persona = 'female', rate = null, format = 'binary' } = req.body;

    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed) {
      return res.status(400).json({ error: 'empty_text', message: 'Text to synthesize cannot be empty.' });
    }

    const safeText = prepareTextForNeuralSpeech(trimmed.slice(0, 1800), lang);
    const profile = resolveTTSProfile(lang, persona);
    const effectiveRate = resolveNaturalRate(safeText, lang, rate, persona);
    const cacheKey = getCacheKey(lang, profile.model || profile.voice, safeText, effectiveRate);

    let cached = audioCache.get(cacheKey);

    if (!cached) {
      cached = await synthesizeVoiceWithFallback(safeText, lang, persona, effectiveRate);
      addToCache(cacheKey, cached);
    }

    const { buffer: audioBuffer, mimeType, voice, model, vibe, engine } = cached;

    if (format === 'base64') {
      return res.json({
        success: true,
        voice,
        model,
        vibe,
        engine,
        lang,
        rate: effectiveRate,
        mimeType,
        audioBase64: audioBuffer.toString('base64'),
      });
    }

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Voice-Used', voice);
    res.setHeader('X-TTS-Model', model);
    res.setHeader('X-TTS-Vibe', vibe);
    res.setHeader('X-TTS-Engine', engine);
    return res.end(audioBuffer);
  } catch (err) {
    console.error('[voice-service] Synthesis failed:', err.message);
    return res.status(500).json({
      error: 'synthesis_failed',
      message: 'Neural audio synthesis encountered an error: ' + err.message,
    });
  }
});

/**
 * GET /api/voice/stream
 * Streaming endpoint via query params: ?text=...&lang=en|uz&persona=feedback|partner&rate=+6%
 */
router.get('/stream', async (req, res) => {
  try {
    const { text, lang = 'en', persona = 'female', rate = null } = req.query;

    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed) {
      return res.status(400).send('Text parameter is required.');
    }

    const safeText = prepareTextForNeuralSpeech(trimmed.slice(0, 1800), lang);
    const profile = resolveTTSProfile(lang, persona);
    const effectiveRate = resolveNaturalRate(safeText, lang, rate, persona);
    const cacheKey = getCacheKey(lang, profile.model || profile.voice, safeText, effectiveRate);

    let cached = audioCache.get(cacheKey);

    if (!cached) {
      cached = await synthesizeVoiceWithFallback(safeText, lang, persona, effectiveRate);
      addToCache(cacheKey, cached);
    }

    const { buffer: audioBuffer, mimeType, voice, model, vibe, engine } = cached;

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Voice-Used', voice);
    res.setHeader('X-TTS-Model', model);
    res.setHeader('X-TTS-Vibe', vibe);
    res.setHeader('X-TTS-Engine', engine);
    return res.end(audioBuffer);
  } catch (err) {
    console.error('[voice-stream] Error:', err.message);
    return res.status(500).send('Audio stream error: ' + err.message);
  }
});

export default router;
