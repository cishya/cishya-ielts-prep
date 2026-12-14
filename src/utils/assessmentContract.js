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
 * Strictly parses and validates a band value into an official IELTS half-band (1.0 to 9.0).
 * Handles numbers and clean string formats ("6.5", "6,5", "7").
 * Strictly rejects malformed strings ("6.5 maybe", "4,5,6", "6.5%"),
 * non-numeric prefixes, booleans, and out-of-range values (< 1.0 or > 9.0).
 */
export function parseBandValue(val) {
  if (val == null || val === '' || val === '—' || typeof val === 'boolean') return null;
  if (typeof val === 'number') {
    if (!isFinite(val) || isNaN(val) || val < 1.0 || val > 9.0) return null;
    const snapped = Math.round(val * 2) / 2;
    return Math.min(9.0, Math.max(1.0, snapped));
  }
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  // Match strictly whole numbers 1-9 or single decimal with dot or comma (e.g. "7", "6.5", "4,5")
  if (!/^[1-9](?:[.,]\d+)?$/.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(',', '.');
  const num = Number(normalized);
  if (!isFinite(num) || isNaN(num) || num < 1.0 || num > 9.0) return null;
  const snapped = Math.round(num * 2) / 2;
  return Math.min(9.0, Math.max(1.0, snapped));
}

export function validateAndSnapBand(val) {
  return parseBandValue(val);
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
  if (num >= 9.0) return 'Band 9 · Expert User';
  if (num >= 8.5) return 'Band 8.5 · Very Good User';
  if (num >= 8.0) return 'Band 8 · Very Good User';
  if (num >= 7.5) return 'Band 7.5 · Good User';
  if (num >= 7.0) return 'Band 7 · Good User';
  if (num >= 6.5) return 'Band 6.5 · Competent User';
  if (num >= 6.0) return 'Band 6 · Competent User';
  if (num >= 5.5) return 'Band 5.5 · Modest User';
  if (num >= 5.0) return 'Band 5 · Modest User';
  if (num >= 4.5) return 'Band 4.5 · Limited User';
  if (num >= 4.0) return 'Band 4 · Limited User';
  if (num >= 3.5) return 'Band 3.5 · Extremely Limited User';
  if (num >= 3.0) return 'Band 3 · Extremely Limited User';
  if (num >= 2.0) return 'Band 2 · Intermittent User';
  return 'Band 1 · Non User';
}

export const QUALITY_REASON_CODES = Object.freeze({
  LOW_LEVEL: 'low_level',
  CLIPPING_SUSPECTED: 'clipping_suspected',
  DECODE_FAILURE: 'decode_failure',
  UPLOAD_INCOMPLETE: 'upload_incomplete',
  COMPETING_SPEECH: 'competing_speech',
  PLAYBACK_OVERLAP: 'playback_overlap',
  TRANSCRIPTION_DISAGREEMENT: 'transcription_disagreement',
  LANGUAGE_UNCERTAIN: 'language_uncertain',
  TIMING_UNAVAILABLE: 'timing_unavailable',
  AMBIENT_NOISE: 'ambient_noise',
});

/**
 * Verifies that quoted corrections actually appear in the candidate transcript text,
 * are not within uncertain spans or competing background speech, and do not treat
 * ASR punctuation or casing alone as spoken grammar errors.
 */
export function filterGroundedCorrections(corrections = [], transcript = '', options = {}) {
  if (!Array.isArray(corrections) || !transcript || typeof transcript !== 'string') {
    return [];
  }
  const {
    uncertainSpans = [],
    competingSpans = [],
  } = options || {};

  const lowerTranscript = transcript.toLowerCase();

  return corrections.filter((c) => {
    if (!c || !c.original || typeof c.original !== 'string') return false;
    // Strip trailing/leading punctuation for fair comparison
    const cleanOrig = c.original.trim().replace(/^['"“‘.,;!?]+|['"”’.,;!?]+$/g, '').toLowerCase();
    if (!cleanOrig || cleanOrig.length < 2) return false;

    // Check if the word/phrase appears in candidate's transcript
    if (!lowerTranscript.includes(cleanOrig)) return false;

    // Rule: Never treat capitalization or punctuation differences alone as spoken grammar errors
    if (c.type === 'punctuation' || c.type === 'capitalization') return false;
    if (c.corrected && typeof c.corrected === 'string') {
      const cleanCorr = c.corrected.trim().replace(/^['"“‘.,;!?]+|['"”’.,;!?]+$/g, '').toLowerCase();
      if (cleanOrig === cleanCorr && c.type !== 'vocabulary') {
        // Casing/punctuation was the only difference — not a genuine spoken grammar error
        return false;
      }
    }

    // Rule: Exclude corrections that fall inside an uncertain or competing speaker interval
    if (Array.isArray(uncertainSpans) && uncertainSpans.length > 0) {
      const isInsideUncertain = uncertainSpans.some((span) => {
        if (typeof span === 'string') {
          return span.toLowerCase().includes(cleanOrig);
        }
        if (span?.text) {
          return span.text.toLowerCase().includes(cleanOrig);
        }
        if (span?.start != null && span?.end != null && c.start != null && c.end != null) {
          return Math.max(span.start, c.start) < Math.min(span.end, c.end);
        }
        return false;
      });
      if (isInsideUncertain) return false;
    }

    if (Array.isArray(competingSpans) && competingSpans.length > 0) {
      const isInsideCompeting = competingSpans.some((span) => {
        if (typeof span === 'string') {
          return span.toLowerCase().includes(cleanOrig);
        }
        if (span?.text) {
          return span.text.toLowerCase().includes(cleanOrig);
        }
        if (span?.start != null && span?.end != null && c.start != null && c.end != null) {
          return Math.max(span.start, c.start) < Math.min(span.end, c.end);
        }
        return false;
      });
      if (isInsideCompeting) return false;
    }

    return true;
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
  sourceAudioHash = null,
  captureMetadata = null,
  qualityObservations = null,
  segments = null,
  transforms = null,
  attemptVersion = 1,
  turnId = null,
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
  const geminiCriteria = rawResult?.criteria || rawResult?.geminiAssessment?.criteria;

  const isAcousticAssessment = mode === 'audio_multimodal' ||
    rawResult?.source === 'ai_audio_acoustic' ||
    rawResult?.hasAcousticPronunciation === true ||
    rawResult?.criteria?.pr?.acousticAssessed === true;

  let fcBand = null;
  let lrBand = null;
  let graBand = null;
  let prBand = null;

  if (geminiCriteria) {
    // Audio provider is the sole scoring authority: preserve explicit provider nulls!
    // No fallback to heuristic or default bands.
    fcBand = validateAndSnapBand(geminiCriteria.fc?.band);
    lrBand = validateAndSnapBand(geminiCriteria.lr?.band);
    graBand = validateAndSnapBand(geminiCriteria.gra?.band);
    const candidatePR = (!isTyped && isAcousticAssessment) ? validateAndSnapBand(geminiCriteria.pr?.band) : null;
    prBand = candidatePR;
  } else if (rawResult?.scores) {
    // Pure transcript / text practice mode (PR is strictly unassessed)
    fcBand = validateAndSnapBand(rawResult.scores.fc);
    lrBand = validateAndSnapBand(rawResult.scores.lr);
    graBand = validateAndSnapBand(rawResult.scores.gra);
    prBand = null;
  }

  // If explicitly typed text input, PR is ALWAYS null
  if (isTyped) {
    prBand = null;
  }

  const hasAudioPR = Boolean(prBand != null);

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
      diagnostics: rawResult?.pronunciationDiagnostics || rawResult?.criterionFeedback?.pr?.diagnostics || null,
    } : {
      band: null,
      score: '—',
      acousticAssessed: false,
      rubricMatch: rawResult?.criterionFeedback?.pr?.summary || 'Speech-grounded pronunciation and stress diagnostics.',
      strengths: (rawResult?.criterionFeedback?.pr?.positives && rawResult.criterionFeedback.pr.positives.length > 0) ? rawResult.criterionFeedback.pr.positives : (rawResult?.pronunciationDiagnostics?.strengths || []),
      limitations: (rawResult?.criterionFeedback?.pr?.negatives && rawResult.criterionFeedback.pr.negatives.length > 0) ? rawResult.criterionFeedback.pr.negatives : (rawResult?.pronunciationDiagnostics?.limitations || ['Acoustic analysis requires verified audio recording.']),
      whatPreventsHigher: rawResult?.criterionFeedback?.pr?.whatPreventsHigher || null,
      diagnostics: rawResult?.pronunciationDiagnostics || rawResult?.criterionFeedback?.pr?.diagnostics || null,
    },
  };

  // 6. Grounded Corrections (deduplicated, checked against transcript, excluding uncertain spans)
  const rawCorrections = rawResult?.confirmedCorrections || [];
  const uncertainSpans = rawResult?.uncertainSpans || (segments || []).filter((s) => s?.uncertainty === 'uncertain');
  const competingSpans = rawResult?.competingSpans || (segments || []).filter((s) => s?.speaker === 'competing');
  const groundedCorrections = filterGroundedCorrections(rawCorrections, transcript, {
    uncertainSpans,
    competingSpans,
  });

  // 7. Evidence Limitations & Quality Observations
  const resolvedQualityObservations = [
    ...(qualityObservations || []),
    ...(rawResult?.qualityObservations || []),
    ...(rawResult?.audioObservations?.map((o) => (typeof o === 'string' ? { reason: 'ambient_noise', detector: 'heuristic', measurement: o, limitations: [] } : o)) || []),
  ];

  const evidenceLimitations = [
    ...(rawResult?.evidenceLimitations || []),
    ...(isLimited ? ['Response length was short, providing limited evidence for high confidence.'] : []),
    ...(!hasAudioPR ? ['Pronunciation was not assessed from audio acoustics. Overall IELTS Speaking band is withheld.'] : []),
    ...(isTyped ? ['Response was typed, so spoken delivery dynamics (pace, pauses, articulation) were not measured.'] : []),
  ];

  // 8. Versioned Evidence Contract (Schema 2026.2)
  const resolvedAudioHash = sourceAudioHash || rawResult?.sourceAudioHash || rawResult?.identity?.sourceAudioHash || rawResult?.identity?.sourceAudioSha256 || null;

  const identity = {
    assessmentId: rawResult?.assessmentId || rawResult?.identity?.assessmentId || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `asm-${Date.now()}`),
    attemptVersion: attemptVersion || rawResult?.identity?.attemptVersion || 1,
    sessionId: rawResult?.sessionId || rawResult?.identity?.sessionId || null,
    turnId: turnId || rawResult?.identity?.turnId || null,
    sourceAudioHash: resolvedAudioHash,
    sourceAudioSha256: resolvedAudioHash,
    evaluationMode: mode,
  };

  const processing = {
    asrSchemaVersion: '2026.2',
    provider: rawResult?.processing?.provider || (hasAudioPR ? 'gemini_multimodal+faster_whisper' : 'ielts_engine'),
    modelRevision: rawResult?.processing?.modelRevision || rawResult?.modelUsed || 'v2026.10',
    runtimeVersion: 'node18+python3.10',
    configHash: rawResult?.processing?.configHash || 'cfg-std-2026',
    enhancementVersion: rawResult?.processing?.enhancementVersion || 'none',
    processingStatus: assessmentStatus,
  };

  const capture = {
    mimeType: audioBlob?.type || captureMetadata?.mimeType || 'audio/webm',
    sampleRate: captureMetadata?.sampleRate || 48000,
    channelCount: captureMetadata?.channelCount || 1,
    durationSeconds: rawResult?.stats?.durationSeconds || (audioBlob ? null : 0),
    trackSettings: captureMetadata?.trackSettings || null,
    echoCancellation: captureMetadata?.echoCancellation ?? null,
    noiseSuppression: captureMetadata?.noiseSuppression ?? null,
    autoGainControl: captureMetadata?.autoGainControl ?? null,
    playbackOverlapDetected: Boolean(captureMetadata?.playbackOverlapDetected || rawResult?.playbackOverlapDetected),
    qualityObservations: resolvedQualityObservations,
  };

  const capabilityFlags = {
    audioAssessed: Boolean(hasAudioPR || (audioBlob && mode === 'audio_multimodal')),
    finalTranscriptionAvailable: Boolean(transcript && transcript.length > 0),
    timingReliable: Boolean(rawResult?.wordTimestamps?.words?.length > 0),
    overlapDetectionAvailable: true,
    candidateAttributionSupported: true,
  };

  const coverage = {
    assessedIntervals: rawResult?.coverage?.assessedIntervals || [],
    uncertainIntervals: rawResult?.coverage?.uncertainIntervals || [],
    excludedIntervals: rawResult?.coverage?.excludedIntervals || [],
  };

  const reliability = assessmentStatus === 'cannot_assess' ? 'unavailable'
    : isLimited ? 'uncertain'
    : 'supported';

  return {
    schemaVersion: '2026.2',
    identity,
    processing,
    capture,
    transforms: transforms || rawResult?.transforms || [],
    segments: segments || rawResult?.segments || [],
    qualityObservations: resolvedQualityObservations,
    capabilityFlags,
    coverage,
    reliability,
    assessmentId: identity.assessmentId,
    sessionId: identity.sessionId,
    scope: section.toLowerCase().includes('mock') ? 'full_mock' : (isTyped ? 'text_practice' : 'single_answer'),
    rubricVersion: 'official_public_2026',
    calibrationVersion: 'unvalidated_practice_v1',
    rawMean: (fcBand != null && lrBand != null && graBand != null && prBand != null)
      ? parseFloat(((fcBand + lrBand + graBand + prBand) / 4).toFixed(3))
      : null,
    answerPracticeEstimate: overallBand ? overallBand.toFixed(1) : null,
    fullMockEstimate: mode === 'mock_aggregate' ? (overallBand ? overallBand.toFixed(1) : null) : null,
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
        diagnostics: criteria.pr.diagnostics,
      } : { 
        score: '—', 
        label: 'Pronunciation', 
        summary: rawResult?.criterionFeedback?.pr?.summary || 'Speech-grounded pronunciation diagnostics (word stress, connected speech, cadence, intonation).', 
        positives: rawResult?.criterionFeedback?.pr?.positives || rawResult?.pronunciationDiagnostics?.strengths || [], 
        negatives: rawResult?.criterionFeedback?.pr?.negatives || rawResult?.pronunciationDiagnostics?.limitations || [],
        diagnostics: rawResult?.pronunciationDiagnostics || rawResult?.criterionFeedback?.pr?.diagnostics || null,
        whatPreventsHigher: rawResult?.criterionFeedback?.pr?.whatPreventsHigher || null,
      },
    },
    pronunciationDiagnostics: rawResult?.pronunciationDiagnostics || rawResult?.criterionFeedback?.pr?.diagnostics || criteria?.pr?.diagnostics || null,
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
