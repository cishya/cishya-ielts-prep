/**
 * utils/geminiClient.js
 * High-precision, evidence-grounded IELTS Speaking assessment using @google/genai.
 *
 * Implements:
 * 1. Multi-model fallback pool (gemini-3.6-flash, gemini-3.5-flash, etc.) for resilience.
 * 2. Native audio ingestion with acoustic verification.
 * 3. Alignment with public IELTS 9-band descriptors.
 * 4. Grounded evidence: strictly quotes verbatim speech from audio.
 * 5. Robust Language & Intelligibility Gate: differentiates non-English speech, silence,
 *    and insufficient evidence without falsely rejecting English sentences.
 * 6. Native JSON enforcement via responseMimeType: 'application/json'.
 */

import { GoogleGenAI } from '@google/genai';

// ─── Candidate Model Fallback Chain ──────────────────────────────────────────

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3.5-flash',
];

// ─── Supported MIME types ─────────────────────────────────────────────────────

const MIME_NORMALISE = {
  'audio/webm':   'audio/webm',
  'audio/x-webm': 'audio/webm',
  'audio/mp4':    'audio/mp4',
  'audio/mpeg':   'audio/mp3',
  'audio/mp3':    'audio/mp3',
  'audio/ogg':    'audio/ogg',
  'audio/wav':    'audio/wav',
  'audio/x-wav':  'audio/wav',
  'audio/wave':   'audio/wav',
  'audio/aac':    'audio/aac',
  'audio/flac':   'audio/flac',
};

function normaliseMime(raw) {
  const base = (raw || 'audio/webm').toLowerCase().split(';')[0].trim();
  return MIME_NORMALISE[base] || 'audio/webm';
}

function parseBandValue(val) {
  if (val == null || val === '' || val === '—' || typeof val === 'boolean') return null;
  if (typeof val === 'number') {
    if (!isFinite(val) || isNaN(val) || val < 1.0 || val > 9.0) return null;
    const snapped = Math.round(val * 2) / 2;
    return Math.min(9.0, Math.max(1.0, snapped));
  }
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!/^[1-9](?:[.,]\d+)?$/.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(',', '.');
  const num = Number(normalized);
  if (!isFinite(num) || isNaN(num) || num < 1.0 || num > 9.0) return null;
  const snapped = Math.round(num * 2) / 2;
  return Math.min(9.0, Math.max(1.0, snapped));
}


// ─── Non-English / Uzbek Detection Safety Net ─────────────────────────────────

// Unambiguous Uzbek vocabulary markers (excluding ambiguous English words like 'men')
const UNAMBIGUOUS_UZBEK_MARKERS = [
  'mening', 'sening', 'uning', 'bizning', 'sizning', 'ularning',
  'menga', 'senga', 'unga', 'bizga', 'sizga', 'ularga',
  'menda', 'senda', 'unda', 'bizda', 'sizda', 'ularda',
  'mendan', 'sendan', 'undan', 'bizdan', 'sizdan', 'ulardan',
  'yaxshi', 'yomon', 'boladi', 'boldi', 'bolgan', 'bormi', 'yoq', 'balki', 'chunki',
  'shuning', 'shuningdek', 'qalesiz', 'assalomu', 'alaykum', 'rahmat',
  'qayerda', 'qayerga', 'qayerdan', 'qachon', 'nimaga',
  'emas', 'kerakli', 'ozbekcha', 'uzbekcha', 'gapiraman', 'gapiryapman', 'gaplashmoq',
  'oqiyman', 'oqiyapman', 'ishlayman', 'ishlayapman',
  'kechqurun', 'ertaga', 'ozimiz',
  'koryapman', 'qilyapman', 'aytyapman', 'bilmayman', 'boryapman', 'kelyapman',
  'yashayman', 'yashaymiz', 'yashaydi', 'organaman', 'organmoqchiman', 'organish'
];

const ENGLISH_FUNCTION_WORDS = new Set([
  'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'about',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'and', 'or', 'but', 'because', 'so', 'if', 'when', 'where', 'which', 'that', 'this', 'these',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their',
  'often', 'usually', 'play', 'work', 'live', 'city', 'town', 'people', 'school', 'job'
]);

const UZBEK_SUFFIX_REGEX = /(?:yapman|yapsan|yapti|yapmiz|yapsiz|yaptilar|moqchiman|moqchisan|moqchi|moqchimiz|moqchisiz|ayman|aysan|aydi|aymiz|iyman|iysan|iydi)$/i;

function checkNonEnglishSpeech(text) {
  if (!text || typeof text !== 'string') return { isNonEnglish: false };
  const lower = text.toLowerCase();
  const tokens = lower.match(/[\p{L}']+/gu) || [];
  if (tokens.length === 0) return { isNonEnglish: false };

  // 1. Check Cyrillic (strong indicator of non-English in this context)
  const cyrillic = text.match(/[\u0400-\u04FF]/g) || [];
  if (cyrillic.length >= 4) return { isNonEnglish: true, language: 'Uzbek (Cyrillic) / Russian' };

  // Count English function words
  const englishWordCount = tokens.filter(t => ENGLISH_FUNCTION_WORDS.has(t)).length;

  // If there is significant English structure (e.g. 2+ function words or >=25% English tokens),
  // do not reject as non-English based on ambiguous markers
  if (englishWordCount >= 2 || (tokens.length > 4 && englishWordCount / tokens.length >= 0.25)) {
    return { isNonEnglish: false };
  }

  // 2. Unambiguous Uzbek markers
  let uzbekMatches = 0;
  for (const m of UNAMBIGUOUS_UZBEK_MARKERS) {
    const rx = new RegExp(`\\b${m}\\b`, 'i');
    if (rx.test(lower)) uzbekMatches++;
  }
  if (uzbekMatches >= 2) return { isNonEnglish: true, language: 'Uzbek' };

  // 3. Uzbek agglutinative verb suffixes with zero English function words
  const suffixMatches = tokens.filter(t => UZBEK_SUFFIX_REGEX.test(t));
  if (suffixMatches.length >= 2 && englishWordCount === 0) {
    return { isNonEnglish: true, language: 'Uzbek' };
  }

  if (tokens.length <= 10 && uzbekMatches >= 1 && englishWordCount === 0) {
    return { isNonEnglish: true, language: 'Uzbek' };
  }

  return { isNonEnglish: false };
}

// ─── IELTS Practice System Instruction ────────────────────────────────────────

const IELTS_SYSTEM_INSTRUCTION = `
You are an AI practice evaluator providing formative feedback aligned with public IELTS Speaking Band Descriptors (Bands 1.0 to 9.0).
This is an unvalidated AI practice estimate, not an official test score or certified examiner assessment.

CRITICAL PRINCIPLES:
1. GROUNDED EVIDENCE:
   - Every identified strength, limitation, or correction MUST be directly supported by verbatim words actually spoken in the recording.
   - Do NOT invent or hallucinate errors, hesitations, or mispronunciations.
   - If the candidate speaks error-free English, "confirmedCorrections" MUST be an empty array [].
2. AUDIO-FIRST ASSESSMENT:
   - Evaluate speech directly from the audio recording and the supplied transcript.
   - Browser transcripts are approximate ASR representations and must not override clear audio acoustics.
   - Noise or uncertain recognition affects evidence availability, not an automatic band deduction.
3. BALANCED CRITERIA EVALUATION:
   - Fluency & Coherence (FC): Evaluate actual delivery, continuity, and meaningful progression. Explain observed disruption without diagnosing its cause from WPM alone. Do NOT impose a universal target speaking speed or fixed filler penalty.
   - Lexical Resource (LR): Consider precision, appropriateness, paraphrase, and flexibility in context. A common word used precisely is not an error; an unusual word used awkwardly is not automatically advanced. Do NOT grade by a vocabulary whitelist.
   - Grammatical Range & Accuracy (GRA): Consider the control and flexibility of structures actually used. Do NOT require a fixed checklist of tenses, inversions, conditionals, or connectors. Distinguish a recurring error from a slip, a self-repair, ordinary spoken ellipsis, or uncertain recognition.
   - Pronunciation (PR): Evaluate audible intelligibility, word/sentence stress, rhythm, and intonation from audio. Do NOT use transcript spelling or resemblance to a preferred national accent. Phoneme claims require supporting acoustic evidence.
   - Do NOT add a Writing-style fifth "task response" criterion or mechanical relevance penalty.
4. CALIBRATED RANGE (BANDS 1.0 TO 9.0):
   - Bands 8.0–9.0 are fully available when evidence warrants them. Lower bands remain available when evidence warrants them.
   - Uncertainty must NOT default to 5.5 or 6.0. Select the best-supported rubric level. If evidence is insufficient, withhold rather than inventing limitations.
5. LANGUAGE & QUALITY GATES:
   - Differentiate:
     * Non-English speech: Candidate speaks in Uzbek, Russian, or another language. (audioQuality.status = "cannot_assess", audioQuality.isEnglish = false, all bands = null, no numerical score awarded).
     * Silence / inaudible noise: No intelligible speech detected. (audioQuality.status = "cannot_assess", all bands = null).
     * Insufficient sample / limited evidence: Very brief response (<15s in Part 1, <45s in Part 2). (audioQuality.status = "limited_evidence", confidence = "low").
     * Assessable English speech: Assess all 4 criteria. Occasional names, borrowed terms, or minor code-switching do not disqualify an English response.
6. NOISY ENVIRONMENTS & COMPETING SOUNDS:
   - Candidates often record in real-world environments with fans, traffic, keyboard clicks, or distant voices.
   - Do NOT penalize acoustic background noise or reduce band scores solely for environmental sounds.
   - Do NOT mistake muffled syllables or background masking for candidate grammar errors. If a word is unclear due to environmental noise, classify as uncertain recognition and do NOT report it as a confirmed grammar mistake.
   - If competing speech occurs nearby, attribute only the candidate's speech and note in audioQuality.observations.
`;

// ─── Response JSON Schema ─────────────────────────────────────────────────────

const RESPONSE_SCHEMA_PROMPT = `
You must respond with valid JSON matching EXACTLY this structure:
{
  "assessmentNote": "AI practice estimate — evaluated against official IELTS Speaking band descriptors.",
  "candidateVerbatimTranscript": "<exact words heard directly in the audio recording, including verbal fillers like um/uh>",
  "topicRelevance": {
    "status": "fully_on_topic" | "partially_on_topic" | "off_topic" | "memorised_script",
    "relevanceScore": <number 0-100>,
    "questionAsked": "<the prompt question>",
    "candidateMainTopic": "<concise summary of what the candidate actually discussed>",
    "examinerVerdict": "<clear analysis of how well the question was answered and whether topic divergence occurred>",
    "penaltyApplied": "<explanation of any cap applied to FC or LR, or null if on-topic>"
  },
  "qualityObservations": [
    {
      "reason": "ambient_noise" | "competing_speech" | "low_level" | "clipping_suspected" | "playback_overlap",
      "observation": "<brief description>",
      "affectsEvaluation": false
    }
  ],
  "audioQuality": {
    "status": "assessable" | "limited_evidence" | "cannot_assess",
    "isEnglish": true | false,
    "languageDetected": "<e.g. English, Uzbek, Russian, unclear>",
    "rejectionReason": null | "<string explanation if cannot_assess>",
    "observations": ["<acoustic observation e.g. clear microphone, ambient room noise, fast speech rate>"]
  },
  "criteria": {
    "fc": {
      "band": <number 1.0-9.0 in 0.5 increments, or null if cannot_assess>,
      "confidence": "high" | "medium" | "low",
      "rubricMatch": "<exact statement of which IELTS band descriptor level this matches>",
      "strengths": ["<verbatim quoted evidence from recording showing fluency/cohesion>"],
      "limitations": ["<verbatim quoted evidence from recording showing hesitation/coherence limits>"],
      "whatPreventsHigher": "<specific actionable guidance on what is needed to reach the next band level>"
    },
    "lr": {
      "band": <number 1.0-9.0 in 0.5 increments, or null>,
      "confidence": "high" | "medium" | "low",
      "rubricMatch": "<description>",
      "strengths": ["<verbatim quoted vocabulary choices/collocations>"],
      "limitations": ["<verbatim quoted repetitive/inaccurate words>"],
      "whatPreventsHigher": "<actionable guidance>"
    },
    "gra": {
      "band": <number 1.0-9.0 in 0.5 increments, or null>,
      "confidence": "high" | "medium" | "low",
      "rubricMatch": "<description>",
      "strengths": ["<verbatim quoted complex sentences and accurate structures>"],
      "limitations": ["<verbatim quoted grammar errors or structural limitations>"],
      "whatPreventsHigher": "<actionable guidance>"
    },
    "pr": {
      "band": <number 1.0-9.0 in 0.5 increments, or null>,
      "confidence": "high" | "medium" | "low",
      "rubricMatch": "<description>",
      "intelligibility": "<how easily the candidate was understood>",
      "stressAndRhythm": "<word stress, sentence rhythm, and content word contrast>",
      "intonation": "<pitch variation and phrase ending contours>",
      "strengthsAndLimitations": ["<specific acoustic observations>"],
      "caveat": "Pronunciation assessment is based on acoustic analysis of speech clarity, stress, and intonation. Regional accent identity is not penalized."
    }
  },
  "provisionalBand": <number 1.0-9.0 in 0.5 increments, or null if cannot_assess>,
  "provisionalNote": "<summary note explaining the score or rejection reason>",
  "confirmedCorrections": [
    {
      "type": "grammar" | "vocabulary" | "collocation",
      "original": "<exact words heard in the audio>",
      "corrected": "<minimal natural correction preserving candidate meaning>",
      "explanation": "<clear grammatical or lexical rule explanation>",
      "severity": "major" | "minor"
    }
  ],
  "pronunciationObservations": [
    {
      "type": "word_stress" | "sentence_stress" | "intonation" | "sound" | "rhythm" | "connected_speech",
      "observation": "<specific acoustic observation>",
      "context": "<word or phrase in recording where this occurred>",
      "affectsIntelligibility": true | false
    }
  ],
  "priorityActions": [
    {
      "criterion": "FC" | "LR" | "GRA" | "PR",
      "title": "<short title>",
      "action": "<precise instruction tailored specifically to this recording>",
      "example": "<concrete phrase or framework to practice>"
    }
  ],
  "evidenceLimitations": ["<any limitation such as short duration, background echo, etc.>"]
}
`;

// ─── Parse JSON Robustly ──────────────────────────────────────────────────────

function cleanAndParseJson(text) {
  if (!text) throw Object.assign(new Error('Empty response from Gemini.'), { code: 'PARSE_ERROR' });

  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        /* continue */
      }
    }
    const err = new Error('Could not parse valid JSON from Gemini response.');
    err.code = 'PARSE_ERROR';
    err.rawResponse = cleaned.slice(0, 500);
    throw err;
  }
}

// ─── Main Assessment Entry Point ──────────────────────────────────────────────

/**
 * Assess candidate audio using Gemini with multi-model fallback and strict rubric gates.
 *
 * @param {object} opts
 * @param {Buffer} opts.audioBuffer
 * @param {string} opts.mimeType
 * @param {string} opts.question
 * @param {string} opts.part
 * @param {string} [opts.candidateTranscript]
 */
export async function assessAudio({ audioBuffer, mimeType, question, part, candidateTranscript }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not set in backend/.env');
    err.code = 'MISSING_API_KEY';
    err.setupInstructions = [
      '1. Get an API key from https://aistudio.google.com/apikey',
      '2. Open backend/.env',
      '3. Set: GEMINI_API_KEY=your_key_here',
      '4. Restart the backend: npm run dev',
    ];
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const normMime = normaliseMime(mimeType);
  const audioBase64 = audioBuffer.toString('base64');

  const prompt = `Assess the candidate's spoken response in this practice IELTS Speaking test.

CONTEXT:
- Speaking Section: ${part}
- Question Asked: "${question}"
${candidateTranscript ? `- Browser Web Speech Transcript (for context only — may contain ASR errors): "${candidateTranscript.slice(0, 1000)}"` : ''}

INSTRUCTIONS:
1. Listen directly to the provided audio file.
2. Determine if the speech is in English. If it is in Uzbek or another language, or inaudible, reject immediately (status = "cannot_assess", all bands = null).
3. If English, transcribe verbatim what you heard in "candidateVerbatimTranscript" and assess all 4 criteria using the official band descriptors.
4. Ground every strength, limitation, and correction in verbatim quotes from what was ACTUALLY spoken.

${RESPONSE_SCHEMA_PROMPT}`;

  const contents = [
    {
      parts: [
        { text: prompt },
        { inlineData: { mimeType: normMime, data: audioBase64 } },
      ],
    },
  ];

  // Multi-model fallback execution
  const modelsToTry = Array.from(new Set(CANDIDATE_MODELS));
  let responseText = null;
  let modelUsed = null;
  let lastErr = null;

  for (const model of modelsToTry) {
    console.log(`[gemini] Trying model: ${model}...`);
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: IELTS_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          temperature: 0.15, // Low temperature for consistent, strict, examiner-level grading
        },
      });

      if (response?.text) {
        responseText = response.text;
        modelUsed = model;
        console.log(`[gemini] Assessment successfully generated using model: ${model}`);
        break;
      }
    } catch (err) {
      lastErr = err;
      const msg = err?.message || String(err);
      console.warn(`[gemini] Model ${model} failed (${msg.slice(0, 120)}...). Trying next candidate in pool...`);
      // If error is 429 quota or 503 unavailable or 404, loop continues to next model
    }
  }

  if (!responseText) {
    console.error('[gemini] All candidate models failed. Last error:', lastErr?.message);
    const err = new Error(`All Gemini models failed: ${lastErr?.message || 'Service unavailable'}`);
    err.code = 'GEMINI_API_ERROR';
    err.details = lastErr?.message || null;
    throw err;
  }

  const assessment = cleanAndParseJson(responseText);
  assessment.modelUsed = modelUsed;

  // ── Strict Post-Processing & Validation ───────────────────────────────────

  const aq = assessment.audioQuality || {};
  const verbatim = (assessment.candidateVerbatimTranscript || '').trim();
  const verbatimTokens = verbatim.toLowerCase().match(/[\p{L}']+/gu) || [];
  const verbatimLang = checkNonEnglishSpeech(verbatim);

  // Audio evidence is primary. Browser transcript is fallback only when verbatim is absent.
  const detectedNonEnglish = verbatimTokens.length > 0
    ? verbatimLang
    : checkNonEnglishSpeech(candidateTranscript || '');

  // Differentiate rejection states: no_speech, non_english, audio_unusable, insufficient_sample
  const isSilence = verbatimTokens.length === 0 && (aq.status === 'cannot_assess' || aq.observations?.some(o => /silence|inaudible|quiet|noise/i.test(o)));
  const isNonEnglish = detectedNonEnglish.isNonEnglish ||
    (verbatimTokens.length > 0 && aq.isEnglish === false) ||
    (verbatimTokens.length > 0 && aq.languageDetected && !['english', 'unclear', 'en', 'unknown', 'none', 'inaudible'].includes(aq.languageDetected.toLowerCase()));

  const allBandsNull =
    assessment.criteria &&
    assessment.criteria.fc?.band == null &&
    assessment.criteria.lr?.band == null &&
    assessment.criteria.gra?.band == null &&
    assessment.criteria.pr?.band == null;

  if (isSilence) {
    assessment.audioQuality = {
      ...aq,
      status: 'cannot_assess',
      isEnglish: null,
      languageDetected: null,
      rejectionReason: 'Silence or inaudible audio detected. Please check your microphone and try again.',
      observations: aq.observations || ['No intelligible speech heard.'],
    };
    assessment.provisionalBand = null;
    assessment.overallBand = null;
    if (assessment.criteria) {
      ['fc', 'lr', 'gra', 'pr'].forEach((k) => {
        if (assessment.criteria[k]) assessment.criteria[k].band = null;
      });
    }
    assessment.confirmedCorrections = [];
  } else if (isNonEnglish) {
    const lang = detectedNonEnglish.isNonEnglish
      ? detectedNonEnglish.language
      : (aq.languageDetected || 'Non-English');

    assessment.audioQuality = {
      ...aq,
      status: 'cannot_assess',
      isEnglish: false,
      languageDetected: lang,
      rejectionReason: aq.rejectionReason || `Non-English speech detected (${lang}). IELTS Speaking evaluates English proficiency exclusively. Please record your response in English.`,
      observations: aq.observations || [`Speech detected in ${lang}.`],
    };
    assessment.provisionalBand = null;
    assessment.overallBand = null;
    if (assessment.criteria) {
      ['fc', 'lr', 'gra', 'pr'].forEach((k) => {
        if (assessment.criteria[k]) assessment.criteria[k].band = null;
      });
    }
    assessment.confirmedCorrections = [];
  } else if (allBandsNull) {
    assessment.audioQuality = {
      ...aq,
      status: 'cannot_assess',
      isEnglish: true,
      languageDetected: 'English',
      rejectionReason: aq.rejectionReason || 'Insufficient sample or audio unusable to evaluate criterion bands.',
      observations: aq.observations || ['Audio sample had insufficient clear evidence to evaluate criterion bands.'],
    };
    assessment.provisionalBand = null;
    assessment.overallBand = null;
    if (assessment.criteria) {
      ['fc', 'lr', 'gra', 'pr'].forEach((k) => {
        if (assessment.criteria[k]) assessment.criteria[k].band = null;
      });
    }
    assessment.confirmedCorrections = [];
  } else {
    // ── Topic Relevance Observation ─────────────────────────────────────────
    const tr = assessment.topicRelevance || {};
    assessment.topicRelevance = {
      status: tr.status || 'fully_on_topic',
      relevanceScore: typeof tr.relevanceScore === 'number' ? tr.relevanceScore : 100,
      questionAsked: tr.questionAsked || question,
      candidateMainTopic: tr.candidateMainTopic || 'Response to prompt',
      examinerVerdict: tr.examinerVerdict || 'Addressed the prompt coherently.',
      penaltyApplied: null
    };

    // Sanitize bands: strictly parse half-band increments [1.0 - 9.0]; reject out-of-range & malformed values (no clamping!)
    const validBands = [];
    if (assessment.criteria) {
      ['fc', 'lr', 'gra', 'pr'].forEach((k) => {
        const crit = assessment.criteria[k];
        if (crit) {
          const parsed = parseBandValue(crit.band);
          crit.band = parsed;
          if (parsed != null) {
            validBands.push(parsed);
          }
        }
      });
    }

    // Honest provisional band calculation:
    // Full overall band is ONLY valid when all 4 criteria are present.
    if (validBands.length === 4) {
      const rawMean = validBands.reduce((a, b) => a + b, 0) / 4;
      assessment.rawMean = rawMean;
      assessment.provisionalBand = Math.round(rawMean * 2) / 2;
      assessment.overallBand = assessment.provisionalBand.toFixed(1);
    } else if (validBands.length > 0) {
      const rawMean = validBands.reduce((a, b) => a + b, 0) / validBands.length;
      assessment.rawMean = rawMean;
      assessment.provisionalBand = Math.round(rawMean * 2) / 2;
      assessment.overallBand = null; // Partial evidence: do not claim official 4-criteria overall
    } else {
      assessment.rawMean = null;
      assessment.provisionalBand = null;
      assessment.overallBand = null;
      assessment.audioQuality.status = 'cannot_assess';
    }

    // Ground corrections: only keep corrections where the original word/phrase appears in transcript
    const textToCheck = (verbatim || candidateTranscript || '').toLowerCase();
    if (Array.isArray(assessment.confirmedCorrections) && textToCheck) {
      assessment.confirmedCorrections = assessment.confirmedCorrections.filter((c) => {
        if (!c || !c.original || typeof c.original !== 'string') return false;
        const cleanOrig = c.original.trim().toLowerCase();
        return cleanOrig.length >= 2 && textToCheck.includes(cleanOrig);
      });
    } else if (!Array.isArray(assessment.confirmedCorrections)) {
      assessment.confirmedCorrections = [];
    }
  }

  return assessment;
}
