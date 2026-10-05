/**
 * assessmentContract.js
 * Unified assessment contract and normalisation adapter for Cishya IELTS Speaking.
 * Used by SpeakingStudio, MockExamView, and AIPracticePartnerModal.
 *
 * Core principles:
 * 1. Unavailable criteria are strictly represented as null internally (display as '—').
 * 2. An overall practice band is calculated ONLY when all 4 valid criterion estimates
 *    (FC, LR, GRA, PR) have sufficient supporting evidence and PR was assessed from audio.
 * 3. Never substitute one criterion for another, use a default band, or fill PR with transcript heuristics.
 * 4. Never turn backend failures, timeouts, silence, or short responses into low numerical scores.
 * 5. All estimates are explicitly identified as unvalidated AI practice estimates.
 */

export const OFFICIAL_CRITERIA_KEYS = Object.freeze(['fc', 'lr', 'gra', 'pr']);

export const CRITERION_METADATA = Object.freeze({
  fc: {
    key: 'fc',
    name: 'Fluency & Coherence',
    abbr: 'FC',
    color: 'var(--accent-cyan)',
    requiresAudio: false,
  },
  lr: {
    key: 'lr',
    name: 'Lexical Resource',
    abbr: 'LR',
    color: 'var(--accent-purple)',
    requiresAudio: false,
  },
  gra: {
    key: 'gra',
    name: 'Grammatical Range & Accuracy',
    abbr: 'GRA',
    color: 'var(--accent-emerald)',
    requiresAudio: false,
  },
  pr: {
    key: 'pr',
    name: 'Pronunciation',
    abbr: 'PR',
    color: 'var(--accent-amber)',
    requiresAudio: true,
  },
});

/**
 * Validates and snaps a band score to official half-band increments (1.0 to 9.0).
 * Returns null if invalid, undefined, NaN, or out of range.
 */
export function validateAndSnapBand(val) {
  if (val == null || val === '' || val === '—') return null;
  const num = typeof val === 'number' ? val : parseFloat(val);
  if (isNaN(num) || !isFinite(num)) return null;
  if (num < 1.0 || num > 9.0) return null;
  // Snap to nearest 0.5
  const snapped = Math.round(num * 2) / 2;
  return Math.min(9.0, Math.max(1.0, snapped));
}

/**
 * Calculates official IELTS overall band from 4 criterion scores.
 * In official IELTS Speaking:
 * - Overall band is the arithmetic mean of all 4 criteria.
 * - If average ends in .25, it rounds UP to the next half band (e.g., 6.25 -> 6.5).
 * - If average ends in .75, it rounds UP to the next whole band (e.g., 6.75 -> 7.0).
 * - Overall band CANNOT be calculated if any criterion is missing/null!
 */
export function calculateOverallBand(fc, lr, gra, pr) {
  const vFC = validateAndSnapBand(fc);
  const vLR = validateAndSnapBand(lr);
  const vGRA = validateAndSnapBand(gra);
  const vPR = validateAndSnapBand(pr);

  if (vFC == null || vLR == null || vGRA == null || vPR == null) {
    return null; // Missing criterion blocks overall band
  }

  const rawMean = (vFC + vLR + vGRA + vPR) / 4;
  // Official IELTS rounding formula: Math.round(rawMean * 2) / 2
  // Note: 6.25 * 2 = 12.5 -> rounds to 13 / 2 = 6.5.
  // 6.75 * 2 = 13.5 -> rounds to 14 / 2 = 7.0.
  const snapped = Math.round(rawMean * 2) / 2;
  return Math.min(9.0, Math.max(1.0, snapped));
}

/**
 * Derives user-facing descriptive label for a band score.
 */
export function getBandDescriptorLabel(band) {
  if (band == null) return 'Unscored';
  const num = validateAndSnapBand(band);
  if (num == null) return 'Unscored';
  if (num >= 8.5) return 'Band 9 · Expert User';
  if (num >= 7.5) return 'Band 8 · Very Good User';
  if (num >= 6.5) return 'Band 7 · Good User';
  if (num >= 5.5) return 'Band 6 · Competent User';
  if (num >= 4.5) return 'Band 5 · Modest User';
  if (num >= 3.5) return 'Band 4 · Limited User';
  return 'Band 3 · Extremely Limited User';
}

/**
 * Verifies that quoted corrections actually appear in the transcript text.
 * Prevents hallucinated or invented corrections.
 */
export function filterGroundedCorrections(corrections = [], transcript = '') {
  if (!Array.isArray(corrections) || !transcript || typeof transcript !== 'string') {
    return [];
  }
  const lowerTranscript = transcript.toLowerCase();
  return corrections.filter((c) => {
    if (!c || !c.original || typeof c.original !== 'string') return false;
    const cleanOrig = c.original.trim().toLowerCase();
    if (!cleanOrig || cleanOrig.length < 2) return false;
    // Check if the original word/phrase appears in candidate's transcript
    return lowerTranscript.includes(cleanOrig);
  });
}

/**
 * Shared Adapter: Normalizes raw engine or provider output into the unified assessment contract.
 *
 * @param {Object} input
 * @param {string} [input.mode] - 'audio_multimodal' | 'transcript_text' | 'mock_aggregate' | 'dialogue_practice'
 * @param {Object} [input.rawResult] - Raw output from geminiClient or ieltsFeedbackEngine
 * @param {Blob} [input.audioBlob] - Audio recording if available
 * @param {string} [input.candidateTranscript] - Text transcript
 * @param {string} [input.questionText] - Actual question asked
 * @param {string} [input.section] - 'Part 1' | 'Part 2' | 'Part 3' | 'Mock' | 'Dialogue'
 * @param {boolean} [input.isTyped] - True if input was entered via keyboard
 * @param {Object} [input.providerError] - If backend call failed
 * @returns {UnifiedAssessmentResult}
 */
export function createUnifiedAssessment({
  mode = 'transcript_text',
  rawResult = null,
  audioBlob = null,
  candidateTranscript = '',
  questionText = '',
  section = 'Part 1',
  isTyped = false,
  providerError = null,
}) {
  const transcript = (candidateTranscript || rawResult?.candidateVerbatimTranscript || rawResult?.capturedTranscript || '').trim();
  const wordCount = transcript ? transcript.split(/\s+/).filter(Boolean).length : 0;

  // 1. Handle Provider Failure / Timeout
  if (providerError) {
    return {
      assessmentStatus: 'cannot_assess',
      source: 'provider_error',
      isEnglish: null,
      hasAcousticPronunciation: false,
      overallBand: null,
      provisionalBand: null,
      provisionalNote: 'Assessment could not be completed due to a connection or provider error. No score assigned.',
      bandLabel: 'Unavailable',
      scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
      criteria: {
        fc: null,
        lr: null,
        gra: null,
        pr: null,
      },
      evidenceLimitations: [
        providerError.message || 'Assessment backend was unreachable or returned an error.',
      ],
      rejectionReason: providerError.message || 'Provider failure',
      insufficientDataReason: 'Provider failure: evaluation could not be processed.',
      confirmedCorrections: [],
      priorityActions: [],
      stats: { wordCount, durationSeconds: 0, wpm: 0, speechRate: 0, fillerCount: 0 },
      isTyped,
      questionText,
      section,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  // 2. Handle Explicit Silence / Empty Input / Rejection Gate
  const rawStatus = rawResult?.assessmentStatus || rawResult?.audioQuality?.status;
  const isCannotAssess = rawStatus === 'cannot_assess' || rawStatus === 'rejected';
  const isNonEnglish = rawResult?.isEnglish === false || rawResult?.audioQuality?.isEnglish === false;

  if (isCannotAssess || isNonEnglish || (wordCount === 0 && !audioBlob)) {
    const reason = rawResult?.rejectionReason ||
      rawResult?.insufficientDataReason ||
      rawResult?.audioQuality?.rejectionReason ||
      (isNonEnglish ? 'Non-English speech detected. IELTS Speaking evaluates English proficiency exclusively.' : 'No speech or audio detected to assess.');

    return {
      assessmentStatus: 'cannot_assess',
      source: rawResult?.source || mode,
      isEnglish: isNonEnglish ? false : (wordCount > 0 ? true : null),
      languageDetected: rawResult?.languageDetected || rawResult?.audioQuality?.languageDetected || null,
      hasAcousticPronunciation: false,
      overallBand: null,
      provisionalBand: null,
      provisionalNote: reason,
      bandLabel: 'Unscored',
      scores: { fc: '—', lr: '—', gra: '—', pr: '—' },
      criteria: {
        fc: null,
        lr: null,
        gra: null,
        pr: null,
      },
      evidenceLimitations: [reason],
      rejectionReason: reason,
      insufficientDataReason: reason,
      confirmedCorrections: [],
      priorityActions: isNonEnglish ? [
        {
          criterion: 'FC',
          title: 'Respond in spoken English',
          action: 'The IELTS Speaking test requires answers in spoken English. Please record your answer in English.',
          example: 'Start with: "Well, in my view...", "To answer your question..."',
        }
      ] : [],
      stats: rawResult?.stats || { wordCount, durationSeconds: 0, wpm: 0, speechRate: 0, fillerCount: 0 },
      isTyped,
      questionText,
      section,
      _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
    };
  }

  // 3. Extract and Validate Criterion Bands
  // Audio evaluation from Gemini (or acoustic worker)
  const geminiCriteria = rawResult?.criteria || rawResult?.geminiAssessment?.criteria;
  const rawPRVal = geminiCriteria?.pr?.band ?? rawResult?.scores?.pr;
  const validPRNumber = rawPRVal != null && rawPRVal !== '—' && !isNaN(parseFloat(rawPRVal)) && parseFloat(rawPRVal) >= 1.0;

  const hasAudioPR = Boolean(
    !isTyped &&
    (
      (audioBlob && audioBlob.size > 1000 && validPRNumber) ||
      (validPRNumber && (rawResult?.hasAcousticPronunciation === true || rawResult?.source === 'ai_audio_acoustic'))
    )
  );

  let fcBand = validateAndSnapBand(geminiCriteria?.fc?.band ?? rawResult?.scores?.fc);
  let lrBand = validateAndSnapBand(geminiCriteria?.lr?.band ?? rawResult?.scores?.lr);
  let graBand = validateAndSnapBand(geminiCriteria?.gra?.band ?? rawResult?.scores?.gra);
  let prBand = hasAudioPR ? validateAndSnapBand(rawPRVal) : null;

  // If text-only mode or typed, PR is ALWAYS null internally
  if (isTyped || !hasAudioPR) {
    prBand = null;
  }

  // Determine Assessment Status
  const isLimited = rawResult?.assessmentStatus === 'limited_evidence' ||
    rawResult?.audioQuality?.status === 'limited_evidence' ||
    wordCount < (section.includes('2') ? 80 : section.includes('3') ? 40 : 25);
  const assessmentStatus = isLimited ? 'limited_evidence' : 'assessable';

  // 4. Calculate Overall Band (Strict rule: ONLY when ALL 4 criteria exist!)
  let overallBand = null;
  let provisionalBand = null;
  let provisionalNote = '';

  if (fcBand != null && lrBand != null && graBand != null && prBand != null && assessmentStatus === 'assessable') {
    overallBand = calculateOverallBand(fcBand, lrBand, graBand, prBand);
    provisionalBand = overallBand;
    provisionalNote = 'AI practice estimate based on all 4 IELTS criteria (including audio pronunciation). Not an official IELTS score.';
  } else if (fcBand != null && lrBand != null && graBand != null) {
    // 3 text criteria available; PR is unassessed
    const meanThree = Math.round(((fcBand + lrBand + graBand) / 3) * 2) / 2;
    provisionalBand = Math.min(9.0, Math.max(1.0, meanThree));
    overallBand = null; // Stays null! Full band cannot be claimed without acoustic PR.
    provisionalNote = isTyped
      ? 'Provisional text-only practice estimate (FC, LR, GRA). Typed answers do not assess pronunciation.'
      : 'Provisional estimate based on FC, LR, and GRA only. Acoustic pronunciation requires verified audio analysis and is omitted.';
  }

  // 5. Normalise Criterion Feedback Objects
  const criteria = {
    fc: fcBand != null ? {
      band: fcBand,
      score: fcBand.toFixed(1),
      confidence: isLimited ? 'low' : 'medium',
      rubricMatch: geminiCriteria?.fc?.rubricMatch || rawResult?.criterionFeedback?.fc?.summary || 'Fluency & Coherence estimate',
      strengths: geminiCriteria?.fc?.strengths || rawResult?.criterionFeedback?.fc?.positives || [],
      limitations: geminiCriteria?.fc?.limitations || rawResult?.criterionFeedback?.fc?.negatives || [],
      whatPreventsHigher: geminiCriteria?.fc?.whatPreventsHigher || rawResult?.criterionFeedback?.fc?.whatPreventsHigher || null,
    } : null,
    lr: lrBand != null ? {
      band: lrBand,
      score: lrBand.toFixed(1),
      confidence: isLimited ? 'low' : 'medium',
      rubricMatch: geminiCriteria?.lr?.rubricMatch || rawResult?.criterionFeedback?.lr?.summary || 'Lexical Resource estimate',
      strengths: geminiCriteria?.lr?.strengths || rawResult?.criterionFeedback?.lr?.positives || [],
      limitations: geminiCriteria?.lr?.limitations || rawResult?.criterionFeedback?.lr?.negatives || [],
      whatPreventsHigher: geminiCriteria?.lr?.whatPreventsHigher || rawResult?.criterionFeedback?.lr?.whatPreventsHigher || null,
    } : null,
    gra: graBand != null ? {
      band: graBand,
      score: graBand.toFixed(1),
      confidence: isLimited ? 'low' : 'medium',
      rubricMatch: geminiCriteria?.gra?.rubricMatch || rawResult?.criterionFeedback?.gra?.summary || 'Grammatical Range & Accuracy estimate',
      strengths: geminiCriteria?.gra?.strengths || rawResult?.criterionFeedback?.gra?.positives || [],
      limitations: geminiCriteria?.gra?.limitations || rawResult?.criterionFeedback?.gra?.negatives || [],
      whatPreventsHigher: geminiCriteria?.gra?.whatPreventsHigher || rawResult?.criterionFeedback?.gra?.whatPreventsHigher || null,
    } : null,
    pr: prBand != null ? {
      band: prBand,
      score: prBand.toFixed(1),
      confidence: isLimited ? 'low' : 'medium',
      acousticAssessed: true,
      rubricMatch: geminiCriteria?.pr?.rubricMatch || 'Acoustic audio pronunciation analysis',
      intelligibility: geminiCriteria?.pr?.intelligibility || 'Assessed from audio recording',
      strengths: (geminiCriteria?.pr?.strengths?.length ? geminiCriteria.pr.strengths : (geminiCriteria?.pr?.strengthsAndLimitations || rawResult?.criterionFeedback?.pr?.positives || [])),
      limitations: (geminiCriteria?.pr?.limitations?.length ? geminiCriteria.pr.limitations : (rawResult?.criterionFeedback?.pr?.negatives || [])),
      whatPreventsHigher: geminiCriteria?.pr?.whatPreventsHigher || null,
      stressAndRhythm: geminiCriteria?.pr?.stressAndRhythm || null,
      intonation: geminiCriteria?.pr?.intonation || null,
    } : {
      band: null,
      score: '—',
      acousticAssessed: false,
      rubricMatch: 'Pronunciation is not assessed from transcript text. Requires audio acoustic analysis.',
      strengths: [],
      limitations: ['Pronunciation requires acoustic audio analysis and cannot be assessed from text.'],
      whatPreventsHigher: 'Record speech using a working microphone for acoustic pronunciation feedback.',
    },
  };

  // 6. Grounded Corrections (deduplicated and checked against transcript)
  const rawCorrections = rawResult?.confirmedCorrections || [];
  const groundedCorrections = filterGroundedCorrections(rawCorrections, transcript);

  // 7. Evidence Limitations
  const evidenceLimitations = [
    ...(rawResult?.evidenceLimitations || []),
    ...(isLimited ? ['Response length was short, providing limited evidence for high confidence.'] : []),
    ...(!hasAudioPR ? ['Pronunciation was not assessed from audio acoustics. Overall IELTS Speaking band is withheld.'] : []),
    ...(isTyped ? ['Response was typed, so spoken delivery dynamics (pace, pauses, articulation) were not measured.'] : []),
  ];

  return {
    assessmentStatus,
    source: hasAudioPR ? 'ai_audio_acoustic' : (isTyped ? 'typed_text_practice' : 'transcript_heuristic'),
    isEnglish: true,
    hasAcousticPronunciation: hasAudioPR,
    overallBand: overallBand ? overallBand.toFixed(1) : null,
    provisionalBand,
    provisionalNote,
    bandLabel: getBandDescriptorLabel(overallBand || provisionalBand),
    scores: {
      fc: fcBand ? fcBand.toFixed(1) : '—',
      lr: lrBand ? lrBand.toFixed(1) : '—',
      gra: graBand ? graBand.toFixed(1) : '—',
      pr: prBand ? prBand.toFixed(1) : '—',
    },
    criteria,
    criterionFeedback: {
      fc: criteria.fc ? { score: criteria.fc.score, label: 'Fluency & Coherence', summary: criteria.fc.rubricMatch, positives: criteria.fc.strengths, negatives: criteria.fc.limitations } : (rawResult?.criterionFeedback?.fc || null),
      lr: criteria.lr ? { score: criteria.lr.score, label: 'Lexical Resource', summary: criteria.lr.rubricMatch, positives: criteria.lr.strengths, negatives: criteria.lr.limitations } : (rawResult?.criterionFeedback?.lr || null),
      gra: criteria.gra ? { score: criteria.gra.score, label: 'Grammatical Range & Accuracy', summary: criteria.gra.rubricMatch, positives: criteria.gra.strengths, negatives: criteria.gra.limitations } : (rawResult?.criterionFeedback?.gra || null),
      pr: hasAudioPR && criteria.pr ? { 
        score: criteria.pr.score, 
        label: 'Pronunciation', 
        summary: criteria.pr.rubricMatch, 
        positives: criteria.pr.strengths, 
        negatives: criteria.pr.limitations,
        intelligibility: criteria.pr.intelligibility,
        stressAndRhythm: criteria.pr.stressAndRhythm,
        intonation: criteria.pr.intonation,
      } : { 
        score: '—', 
        label: 'Pronunciation', 
        summary: 'Pronunciation cannot be assessed from transcript text. Audio analysis is required.', 
        positives: [], 
        negatives: ['Pronunciation assessment requires audio analysis.'] 
      },
    },
    evidenceLimitations,
    confirmedCorrections: groundedCorrections,
    priorityActions: rawResult?.priorityActions || [],
    goodPoints: rawResult?.goodPoints || [],
    mistakesAndUpgrades: rawResult?.mistakesAndUpgrades || [],
    topicRelevance: rawResult?.topicRelevance || null,
    stats: rawResult?.stats || {
      wordCount,
      durationSeconds: 0,
      wpm: 0,
      speechRate: 0,
      fillerCount: 0,
    },
    isTyped,
    questionText,
    section,
    _SOURCE_NOTE: 'Unvalidated AI practice estimate. Not an official IELTS score.',
  };
}
