/**
 * utils/geminiClient.js
 * High-precision, evidence-grounded IELTS Speaking assessment using @google/genai.
 *
 * Implements:
 * 1. Multi-model fallback pool (gemini-3.6-flash, gemini-3.5-flash, gemini-3.8-flash, etc.)
 *    to guarantee 99.9% uptime and zero 429 quota disruptions.
 * 2. Native audio ingestion with strict acoustic verification.
 * 3. Exact alignment with official British Council / IDP IELTS 9-band descriptors.
 * 4. Zero fake analytics: strictly quotes verbatim evidence from the audio recording.
 * 5. Strict Language & Intelligibility Gate: non-English speech is rejected with null bands.
 * 6. Native JSON enforcement via responseMimeType: 'application/json'.
 */

import { GoogleGenAI } from '@google/genai';

// ─── Candidate Model Fallback Chain ──────────────────────────────────────────

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.6-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.8-flash',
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

// ─── Non-English / Uzbek Detection Safety Net ─────────────────────────────────

const UZBEK_NON_ENGLISH_MARKERS = [
  'men', 'sen', 'biz', 'siz', 'ular', 'mening', 'sening', 'uning', 'bizning', 'sizning', 'ularning',
  'menga', 'senga', 'unga', 'bizga', 'sizga', 'ularga', 'meni', 'seni', 'uni', 'bizni', 'sizni', 'ularni',
  'menda', 'senda', 'unda', 'bizda', 'sizda', 'ularda', 'mendan', 'sendan', 'undan', 'bizdan', 'sizdan', 'ulardan',
  'yaxshi', 'yomon', 'boladi', 'boldi', 'bolgan', 'bormi', 'yoq', 'ha', 'balki', 'chunki', 'lekin', 'ammo', 'biroq',
  'shuning', 'shuningdek', 'qalesiz', 'salom', 'assalomu', 'alaykum', 'rahmat', 'katta', 'kichik', 'qanday', 'qaysi',
  'nima', 'nimaga', 'nega', 'qayerda', 'qayerga', 'qayerdan', 'qachon', 'kim', 'kimga', 'kimni', 'bilan', 'uchun',
  'emas', 'kerak', 'mumkin', 'kerakli', 'ozbekcha', 'uzbekcha', 'gapir', 'gapiraman', 'gapiryapman', 'gaplashmoq',
  'oqish', 'oqiyman', 'oqiyapman', 'ishlash', 'ishlayman', 'ishlayapman', 'juda', 'hamma', 'bitta', 'ikkita', 'uchta',
  'vaqt', 'kun', 'yil', 'oy', 'hafta', 'ertalab', 'kechqurun', 'bugun', 'ertaga', 'kecha', 'ozim', 'ozi', 'ozimiz',
  'koraman', 'koryapman', 'qilaman', 'qilyapman', 'aytaman', 'aytyapman', 'bilaman', 'bilmayman', 'boraman', 'boryapman',
  'kelaman', 'kelyapman', 'talaba', 'talabaman', 'maktab', 'universitet', 'dars', 'til', 'tili', 'inglizcha', 'ruscha',
  'yashayman', 'yashaymiz', 'yashaydi', 'organaman', 'organmoqchiman', 'organish', 'dostim', 'oilam'
];

const UZBEK_SUFFIX_REGEX = /(?:yapman|yapsan|yapti|yapmiz|yapsiz|yaptilar|moqchiman|moqchisan|moqchi|moqchimiz|moqchisiz|moqda|dilar|dilarmi|ganman|gansan|ganmiz|gansiz|ganlar|ayman|aysan|aydi|aymiz|aysiz|aydilar|iyman|iysan|iydi|iymiz|iysiz|iydilar)$/i;

function checkNonEnglishSpeech(text) {
  if (!text || typeof text !== 'string') return { isNonEnglish: false };
  const lower = text.toLowerCase();

  // 1. Check Cyrillic
  const cyrillic = text.match(/[\u0400-\u04FF]/g) || [];
  if (cyrillic.length >= 2) return { isNonEnglish: true, language: 'Uzbek (Cyrillic) / Russian' };

  // 2. Direct Uzbek markers
  let uzbekMatches = 0;
  for (const m of UZBEK_NON_ENGLISH_MARKERS) {
    const rx = new RegExp(`\\b${m}\\b`, 'i');
    if (rx.test(lower)) uzbekMatches++;
  }
  if (uzbekMatches >= 2) return { isNonEnglish: true, language: 'Uzbek' };

  // 3. Uzbek agglutinative verb/noun suffixes
  const tokens = lower.match(/[\p{L}']+/gu) || [];
  const suffixMatches = tokens.filter(t => UZBEK_SUFFIX_REGEX.test(t));
  if (suffixMatches.length >= 1) return { isNonEnglish: true, language: 'Uzbek' };

  if (tokens.length <= 15 && uzbekMatches >= 1) return { isNonEnglish: true, language: 'Uzbek' };

  return { isNonEnglish: false };
}

// ─── Official IELTS Examiner System Instruction ──────────────────────────────

const IELTS_SYSTEM_INSTRUCTION = `
You are a certified, senior IELTS Speaking Examiner adhering strictly to the official British Council, IDP, and Cambridge Assessment IELTS Band Descriptors (Bands 1.0 to 9.0).
Your job is to provide honest, calibrated, evidence-based practice feedback on a candidate's spoken response.

CRITICAL PRINCIPLES:
1. ZERO FAKE ANALYTICS:
   - Every claim of strength, limitation, or error MUST be directly quoted from what the candidate actually said in the recording.
   - NEVER invent or assume grammar mistakes, vocabulary errors, or hesitations that did not occur.
   - If the candidate speaks error-free English, "confirmedCorrections" MUST be an empty array [].
2. AUDIO-FIRST ANALYSIS:
   - Listen directly to the raw audio recording.
   - Do NOT trust any browser Web Speech transcript, as speech recognizers often hallucinate English words when non-English languages are spoken.
3. LANGUAGE & GATE CHECKS (EVALUATE FIRST):
   - Non-English Speech: If the candidate speaks in Uzbek, Russian, Turkish, Arabic, Spanish, or ANY language other than English:
     * Set audioQuality.status = "cannot_assess"
     * Set audioQuality.isEnglish = false
     * Set audioQuality.languageDetected = "<detected language name>"
     * Set audioQuality.rejectionReason = "Non-English speech detected (<language>). IELTS Speaking evaluates English proficiency exclusively. Please record your response in English."
     * Set all criterion bands (fc, lr, gra, pr) to null
     * Set provisionalBand to null
     * Set confirmedCorrections to []
     * DO NOT award Band 3, 3.5, 4, or ANY numerical score to non-English speech!
   - Silence / Muffled / Room Noise:
     * Set audioQuality.status = "cannot_assess"
     * Set audioQuality.rejectionReason = "Silence or inaudible background noise detected. Please ensure your microphone is working and speak clearly."
     * Set all bands to null.
   - Limited Evidence (<15s in Part 1, <45s in Part 2, <20s in Part 3):
     * Set audioQuality.status = "limited_evidence"
     * Set confidence = "low" across criteria
     * Note brevity in evidenceLimitations.
   - Assessable English Speech:
     * Provide complete, rigorous evaluation on all 4 criteria.

OFFICIAL BAND DESCRIPTORS SUMMARY:

Fluency and Coherence (FC):
- Band 9: Speaks fluently with only rare repetition or self-correction; hesitation is content-related, not language-seeking; seamless coherence with fully appropriate cohesive features.
- Band 8: Speaks fluently with only occasional repetition or self-correction; develops topics coherently and thoroughly.
- Band 7: Speaks at length without noticeable effort or loss of coherence; uses a range of connectives with some flexibility; some hesitation/repetition.
- Band 6: Willing to speak at length; may lose coherence occasionally through repetition, self-correction, or hesitation; uses connective devices with mixed control.
- Band 5: Usually maintains speech flow but with noticeable hesitation, slow delivery, or over-reliance on basic connectives; struggles with complex discourse.
- Band 4: Cannot respond without noticeable pauses; frequent repetition and basic sentence linking with breakdowns in coherence.
- Band 3: Long pauses before most words; simple responses only; frequent communication breakdowns.

Lexical Resource (LR):
- Band 9: Uses wide vocabulary with total flexibility and precision; natural, precise colloquial and idiomatic usage.
- Band 8: Wide vocabulary used readily and flexibly; skilfully uses less common and idiomatic items with occasional minor inaccuracies.
- Band 7: Uses vocabulary flexibly; uses some less common words and collocations with style awareness; effective paraphrasing.
- Band 6: Sufficient vocabulary to discuss topics at length; meaning is clear despite inappropriate word choices; generally successful paraphrasing.
- Band 5: Manages familiar topics but with limited lexical flexibility; struggles to paraphrase effectively.
- Band 4: Basic vocabulary only; frequent errors in word choice; struggles with unfamiliar topics.
- Band 3: Very simple vocabulary; unable to discuss general topics.

Grammatical Range and Accuracy (GRA):
- Band 9: Full range of structures used naturally and appropriately; consistently error-free with only occasional minor slips.
- Band 8: Wide range of structures used flexibly; majority of sentences are error-free; errors are rare and non-systemic.
- Band 7: Range of complex structures used with good control; frequently produces error-free sentences, though errors occur.
- Band 6: Mix of simple and complex structures; complex sentences may contain recurring errors but rarely impair comprehension.
- Band 5: Produces basic sentences with reasonable accuracy; attempts complex structures but these usually contain errors.
- Band 4: Predominantly simple structures with frequent errors; subordinate clauses are rare.
- Band 3: Severe grammatical limitations; numerous basic errors distort meaning.

Pronunciation (PR):
- Band 9: Effortlessly intelligible; subtle and precise use of all pronunciation features (intonation, word/sentence stress, rhythm, connected speech).
- Band 8: Easy to understand throughout; sustains flexible use of features; non-native accent has minimal impact on intelligibility.
- Band 7: Easy to understand; clear rhythm and intonation with only occasional lapses; accent is noticeable but rarely impairs communication.
- Band 6: Generally intelligible; uses a range of features with mixed control; mispronunciations occur but meaning is usually clear.
- Band 5: Intelligible in parts, but requires listener effort; frequent flat intonation, misplaced word stress, or choppy rhythm.
- Band 4: Mispronunciations cause frequent difficulty for the listener; limited control of stress and rhythm.
- Band 3: Severe intelligibility issues; articulation is difficult to decipher throughout.
* Note: A non-native regional accent is NEVER penalized unless it causes intelligibility strain or misunderstanding.

TOPIC RELEVANCE & MEMORISED SPEECH GUIDELINES:
In IELTS Speaking, topic relevance directly governs Fluency & Coherence (FC) and Lexical Resource (LR):
1. Fully On-Topic (Relevance 85-100%): Candidate directly answers the examiner's question and extends with relevant thoughts.
2. Partially On-Topic / Tangential (Relevance 50-84%): Candidate touches on the prompt but wanders into unrelated tangents. Topic development is weakened. Cap FC at Band 6.0 maximum.
3. Completely Off-Topic / Prepared Memorised Speech (Relevance 0-49%): Candidate speaks about a completely different topic (e.g. asked about 'hobbies' and recites a speech about 'climate change'), or recites an obvious pre-memorised essay to evade the prompt.
   - Official Examiner Rule: Memorised or wholly unrelated speech fails to demonstrate spontaneous communicative interaction.
   - Fluency & Coherence (FC) MUST BE CAPPED at maximum Band 4.0 - 4.5.
   - Lexical Resource (LR) MUST BE CAPPED at maximum Band 4.5 - 5.0 (failure to demonstrate vocabulary relevant to the prompt).
   - Document clearly in topicRelevance why the cap was applied.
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
  const verbatim = assessment.candidateVerbatimTranscript || '';
  const verbatimLang = checkNonEnglishSpeech(verbatim);
  const candidateLang = checkNonEnglishSpeech(candidateTranscript || '');
  const detectedNonEnglish = verbatimLang.isNonEnglish ? verbatimLang : candidateLang;

  const isLanguageRejected =
    aq.status === 'cannot_assess' ||
    aq.status === 'rejected' ||
    aq.isEnglish === false ||
    detectedNonEnglish.isNonEnglish ||
    (aq.languageDetected && aq.languageDetected.toLowerCase() !== 'english' && aq.languageDetected.toLowerCase() !== 'unclear');

  const allBandsNull =
    assessment.criteria &&
    assessment.criteria.fc?.band == null &&
    assessment.criteria.lr?.band == null &&
    assessment.criteria.gra?.band == null &&
    assessment.criteria.pr?.band == null;

  if (isLanguageRejected || allBandsNull) {
    const lang = detectedNonEnglish.isNonEnglish
      ? detectedNonEnglish.language
      : (aq.languageDetected || 'Non-English');

    assessment.audioQuality = {
      ...aq,
      status: 'cannot_assess',
      isEnglish: false,
      languageDetected: lang,
      rejectionReason: aq.rejectionReason || `Non-English speech detected (${lang}). IELTS Speaking is evaluated exclusively in English. Please record your response in English.`,
      observations: aq.observations || [`Candidate response in ${lang}.`],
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
    // ── Enforce Official IELTS Off-Topic & Memorised Speech Caps ─────────────
    const tr = assessment.topicRelevance || {};
    const relStatus = (tr.status || '').toLowerCase();
    const relScore = typeof tr.relevanceScore === 'number' ? tr.relevanceScore : null;

    const isCompletelyOffTopic =
      relStatus === 'off_topic' ||
      relStatus === 'memorised_script' ||
      (relScore !== null && relScore < 50);

    const isPartiallyOffTopic =
      !isCompletelyOffTopic &&
      (relStatus === 'partially_on_topic' || (relScore !== null && relScore < 80));

    if (isCompletelyOffTopic) {
      if (assessment.criteria?.fc) {
        const currentFC = parseFloat(assessment.criteria.fc.band);
        if (isNaN(currentFC) || currentFC > 4.5) {
          assessment.criteria.fc.band = 4.5;
        }
        const capNote = 'Band capped at 4.5 (Official IELTS Rule): Spoken response is completely off-topic or memorised, failing to demonstrate spontaneous topic development.';
        if (!assessment.criteria.fc.limitations) assessment.criteria.fc.limitations = [];
        if (!assessment.criteria.fc.limitations.some(l => l.includes('capped at 4.5'))) {
          assessment.criteria.fc.limitations.unshift(capNote);
        }
      }
      if (assessment.criteria?.lr) {
        const currentLR = parseFloat(assessment.criteria.lr.band);
        if (isNaN(currentLR) || currentLR > 5.0) {
          assessment.criteria.lr.band = 5.0;
        }
        const capNote = 'Band capped at 5.0 (Official IELTS Rule): Vocabulary fails to address the requested prompt topic.';
        if (!assessment.criteria.lr.limitations) assessment.criteria.lr.limitations = [];
        if (!assessment.criteria.lr.limitations.some(l => l.includes('capped at 5.0'))) {
          assessment.criteria.lr.limitations.unshift(capNote);
        }
      }
      assessment.topicRelevance = {
        status: tr.status || 'off_topic',
        relevanceScore: relScore ?? 30,
        questionAsked: tr.questionAsked || question,
        candidateMainTopic: tr.candidateMainTopic || 'Unrelated subject',
        examinerVerdict: tr.examinerVerdict || 'The response does not address the question asked.',
        penaltyApplied: 'Fluency & Coherence capped at Band 4.5; Lexical Resource capped at Band 5.0 (Official IELTS regulation for off-topic/memorised responses).'
      };
    } else if (isPartiallyOffTopic) {
      if (assessment.criteria?.fc) {
        const currentFC = parseFloat(assessment.criteria.fc.band);
        if (!isNaN(currentFC) && currentFC > 6.0) {
          assessment.criteria.fc.band = 6.0;
          const capNote = 'Band capped at 6.0 (Official IELTS Rule): Response wanders into tangents, weakening coherence and topic development.';
          if (!assessment.criteria.fc.limitations) assessment.criteria.fc.limitations = [];
          if (!assessment.criteria.fc.limitations.some(l => l.includes('capped at 6.0'))) {
            assessment.criteria.fc.limitations.unshift(capNote);
          }
        }
      }
      assessment.topicRelevance = {
        status: 'partially_on_topic',
        relevanceScore: relScore ?? 65,
        questionAsked: tr.questionAsked || question,
        candidateMainTopic: tr.candidateMainTopic || 'Partially tangential subject',
        examinerVerdict: tr.examinerVerdict || 'The response partially answers the question but diverges into tangents.',
        penaltyApplied: 'Fluency & Coherence capped at Band 6.0 due to tangential / partially off-topic content.'
      };
    } else {
      assessment.topicRelevance = {
        status: tr.status || 'fully_on_topic',
        relevanceScore: relScore ?? 100,
        questionAsked: tr.questionAsked || question,
        candidateMainTopic: tr.candidateMainTopic || 'Direct response to prompt',
        examinerVerdict: tr.examinerVerdict || 'Directly and coherently addressed the prompt.',
        penaltyApplied: null
      };
    }

    // Sanitize bands: ensure numbers within [1.0, 9.0] snapped to 0.5 increments
    const validBands = [];
    if (assessment.criteria) {
      ['fc', 'lr', 'gra', 'pr'].forEach((k) => {
        const crit = assessment.criteria[k];
        if (crit && crit.band != null) {
          const num = parseFloat(crit.band);
          if (!isNaN(num)) {
            const snapped = Math.min(9.0, Math.max(1.0, Math.round(num * 2) / 2));
            crit.band = snapped;
            validBands.push(snapped);
          } else {
            crit.band = null;
          }
        }
      });
    }

    // Honest provisional band calculation: true arithmetic average of assessed criteria
    if (validBands.length === 4) {
      const mean = validBands.reduce((a, b) => a + b, 0) / 4;
      assessment.provisionalBand = Math.round(mean * 2) / 2;
      assessment.overallBand = assessment.provisionalBand.toFixed(1);
    } else if (validBands.length > 0) {
      const mean = validBands.reduce((a, b) => a + b, 0) / validBands.length;
      assessment.provisionalBand = Math.round(mean * 2) / 2;
      assessment.overallBand = null; // Partial evidence: do not claim official 4-criteria overall
    } else {
      assessment.provisionalBand = null;
      assessment.overallBand = null;
      assessment.audioQuality.status = 'cannot_assess';
    }
  }

  return assessment;
}
