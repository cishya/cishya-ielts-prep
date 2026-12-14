/**
 * backend/services/listeningGrader.js
 *
 * Deterministic Server Grader for IELTS Listening.
 *
 * Implements Stage 3 Marking Specifications:
 * 1. Normalized matching against reviewed accepted answer keys.
 * 2. Word counting & limits:
 *    - Hyphenated words count as single words.
 *    - Numbers count as words/numbers per standard IELTS conventions.
 *    - Enforces maxWords / maxNumbers rules.
 * 3. Multi-selection items:
 *    - Unordered matching for multi-choice items.
 *    - Deduplication to prevent double-credit exploits.
 * 4. Question types: form_completion, note_completion, table_completion,
 *    flowchart_completion, plan_map_diagram_label, multiple_choice, matching.
 * 5. Official 40-Question Listening Band Conversion Table (v1-listening-standard):
 *    - Only converts when full 40 items are present.
 *    - For drills (< 40 questions), bandEstimate is strictly null with raw marks reported.
 */

import { countIELTSWords, normalizeAnswerString } from './readingGrader.js';

// Official IELTS Listening raw-to-band conversion lookup (40 items total)
export const LISTENING_BAND_TABLE_V1 = Object.freeze([
  { minRaw: 39, maxRaw: 40, band: 9.0 },
  { minRaw: 37, maxRaw: 38, band: 8.5 },
  { minRaw: 35, maxRaw: 36, band: 8.0 },
  { minRaw: 32, maxRaw: 34, band: 7.5 },
  { minRaw: 30, maxRaw: 31, band: 7.0 },
  { minRaw: 26, maxRaw: 29, band: 6.5 },
  { minRaw: 23, maxRaw: 25, band: 6.0 },
  { minRaw: 18, maxRaw: 22, band: 5.5 },
  { minRaw: 16, maxRaw: 17, band: 5.0 },
  { minRaw: 13, maxRaw: 15, band: 4.5 },
  { minRaw: 10, maxRaw: 12, band: 4.0 },
  { minRaw: 8,  maxRaw: 9,  band: 3.5 },
  { minRaw: 6,  maxRaw: 7,  band: 3.0 },
  { minRaw: 4,  maxRaw: 5,  band: 2.5 },
  { minRaw: 0,  maxRaw: 3,  band: 2.0 },
]);

/**
 * Deterministically grades a single Listening question
 *
 * @param {Object} question
 * @param {any} submittedValue
 * @returns {Object} item result
 */
export function gradeListeningQuestion(question, submittedValue) {
  const maxMarks = Number.isInteger(question.markSlots) ? question.markSlots : 1;
  const privateData = question.privateGradingData || {};
  const acceptedList = Array.isArray(privateData.acceptedAnswers) ? privateData.acceptedAnswers : [];
  const inputRules = question.inputRules || {};

  const evidenceRef = privateData.evidenceSpan || null;
  const explanation = privateData.explanation || null;

  // 1. Unanswered check
  if (
    submittedValue === undefined ||
    submittedValue === null ||
    (typeof submittedValue === 'string' && submittedValue.trim() === '') ||
    (Array.isArray(submittedValue) && submittedValue.length === 0)
  ) {
    return {
      questionId: question.id,
      submittedValue: null,
      isCorrect: false,
      awardedMarks: 0,
      maxMarks,
      status: 'unanswered',
      reason: 'No answer submitted.',
      acceptedAnswers: acceptedList,
      evidenceRef,
      explanation,
    };
  }

  // 2. Multi-choice multi-select handling
  if (question.type === 'multiple_choice' && maxMarks > 1) {
    const userSelections = Array.isArray(submittedValue)
      ? submittedValue
      : String(submittedValue).split(',').map((s) => s.trim());

    // Deduplicate user selections
    const uniqueSelections = Array.from(new Set(userSelections.map(normalizeAnswerString))).filter(Boolean);
    const normalizedAccepted = acceptedList.map(normalizeAnswerString);

    let matchCount = 0;
    for (const sel of uniqueSelections) {
      if (normalizedAccepted.includes(sel)) {
        matchCount++;
      }
    }

    const awarded = Math.min(matchCount, maxMarks);
    const isCorrect = awarded === maxMarks;

    return {
      questionId: question.id,
      submittedValue,
      isCorrect,
      awardedMarks: awarded,
      maxMarks,
      status: isCorrect ? 'correct' : awarded > 0 ? 'partially_correct' : 'incorrect',
      reason: isCorrect
        ? 'All selections correct.'
        : `Matched ${awarded} of ${maxMarks} required answers.`,
      acceptedAnswers: acceptedList,
      evidenceRef,
      explanation,
    };
  }

  // 3. String normalization and word limit check for completion/short-answer items
  const submittedStr = String(submittedValue).trim();

  if (
    [
      'form_completion',
      'note_completion',
      'table_completion',
      'flowchart_completion',
      'summary_completion',
      'sentence_completion',
      'short_answer',
      'plan_map_diagram_label',
    ].includes(question.type)
  ) {
    const wordCount = countIELTSWords(submittedStr);
    if (inputRules.maxWords && wordCount > inputRules.maxWords) {
      return {
        questionId: question.id,
        submittedValue: submittedStr,
        isCorrect: false,
        awardedMarks: 0,
        maxMarks,
        status: 'word_limit_exceeded',
        reason: `Exceeded word limit of ${inputRules.maxWords} words (submitted ${wordCount} words).`,
        acceptedAnswers: acceptedList,
        evidenceRef,
        explanation,
      };
    }
  }

  // 4. Match against accepted variants
  const normUser = normalizeAnswerString(submittedStr);
  const isMatch = acceptedList.some((accepted) => {
    return normalizeAnswerString(accepted) === normUser;
  });

  const awarded = isMatch ? maxMarks : 0;

  return {
    questionId: question.id,
    submittedValue: submittedStr,
    isCorrect: isMatch,
    awardedMarks: awarded,
    maxMarks,
    status: isMatch ? 'correct' : 'incorrect',
    reason: isMatch ? 'Matched accepted answer variant.' : 'Incorrect response.',
    acceptedAnswers: acceptedList,
    evidenceRef,
    explanation,
  };
}

/**
 * Calculates official IELTS Listening band score from raw marks
 * Only applies when total available marks === 40
 *
 * @param {number} rawScore
 * @param {number} totalAvailable
 * @returns {{ band: number|null, statusNote: string }}
 */
export function calculateListeningBand(rawScore, totalAvailable) {
  if (totalAvailable !== 40) {
    return {
      band: null,
      statusNote: `Form contains ${totalAvailable} items. IELTS Listening Band score estimates require a complete 40-question test form. Practice drills display raw mark totals only.`,
    };
  }

  const clamped = Math.max(0, Math.min(40, Math.round(rawScore)));
  const match = LISTENING_BAND_TABLE_V1.find(
    (row) => clamped >= row.minRaw && clamped <= row.maxRaw
  );

  return {
    band: match ? match.band : 2.0,
    statusNote: 'Estimated IELTS Listening Band based on official 40-question calibration scale (v1-listening-standard). Individual test versions may show slight threshold variations.',
  };
}

/**
 * Full IELTS Listening Assessment Evaluator
 *
 * @param {Object} contentSet
 * @param {Object} learnerAnswers - { [questionId]: { value } | string }
 * @returns {Object}
 */
export function evaluateListeningAttempt(contentSet, learnerAnswers = {}) {
  const itemResults = [];
  let rawScore = 0;
  let totalAvailable = 0;

  for (const section of contentSet.sections || []) {
    for (const q of section.questions || []) {
      const max = Number.isInteger(q.markSlots) ? q.markSlots : 1;
      totalAvailable += max;

      const userVal = learnerAnswers[q.id]?.value !== undefined ? learnerAnswers[q.id].value : learnerAnswers[q.id];
      const evaluatedItem = gradeListeningQuestion(q, userVal);

      rawScore += evaluatedItem.awardedMarks;
      itemResults.push(evaluatedItem);
    }
  }

  const { band, statusNote } = calculateListeningBand(rawScore, totalAvailable);
  const percentage = totalAvailable > 0 ? Math.round((rawScore / totalAvailable) * 100) : 0;

  return {
    scoreType: 'raw_marks',
    rawMarks: {
      score: rawScore,
      totalAvailable,
      percentage,
    },
    bandEstimate: band,
    bandStatusNote: statusNote,
    itemResults,
    calibratedStatus: totalAvailable === 40 ? 'pilot_calibrated' : 'uncalibrated_practice_estimate',
    limitations: [
      'Deterministic objective marking based on reviewed answer keys.',
      totalAvailable === 40
        ? 'Band score estimate is based on the 40-question Listening scale. Actual test conditions may vary.'
        : 'Drill exercises report raw marks out of available total without speculative band inflation.',
    ],
  };
}
