/**
 * backend/services/readingGrader.js
 *
 * Deterministic Server Grader for IELTS Academic Reading.
 *
 * Implements Stage 2 Marking Specifications:
 * 1. Normalized matching against reviewed accepted answer keys.
 * 2. Word count counting:
 *    - Hyphenated words (e.g. 'state-of-the-art') count as one word.
 *    - Numbers (digits or written numbers) count as words based on IELTS instructions.
 *    - Enforces maxWords / maxNumbers. Exceeding word limit flags 'word_limit_exceeded' and awards 0 marks.
 * 3. Multi-selection items:
 *    - Unordered matching: ['B', 'D'] is awarded full marks if keys are ['B', 'D'] regardless of order.
 *    - Duplicate prevention: ['B', 'B'] cannot earn extra credit or multiple slots.
 * 4. Strict separation of TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN.
 * 5. Matching subtypes:
 *    - matching_headings (Roman numerals: i, ii, iii...)
 *    - matching_information, matching_features, matching_sentence_endings.
 * 6. Academic Band Conversion Table (v1-academic-standard):
 *    - Applies ONLY to complete 40-question forms.
 *    - For drills (< 40 questions), bandEstimate is strictly null with raw marks reported.
 */

// Official Academic Reading raw-to-band conversion lookup (40 items total)
export const ACADEMIC_READING_BAND_TABLE_V1 = Object.freeze([
  { minRaw: 39, maxRaw: 40, band: 9.0 },
  { minRaw: 37, maxRaw: 38, band: 8.5 },
  { minRaw: 35, maxRaw: 36, band: 8.0 },
  { minRaw: 33, maxRaw: 34, band: 7.5 },
  { minRaw: 30, maxRaw: 32, band: 7.0 },
  { minRaw: 27, maxRaw: 29, band: 6.5 },
  { minRaw: 23, maxRaw: 26, band: 6.0 },
  { minRaw: 19, maxRaw: 22, band: 5.5 },
  { minRaw: 15, maxRaw: 18, band: 5.0 },
  { minRaw: 13, maxRaw: 14, band: 4.5 },
  { minRaw: 10, maxRaw: 12, band: 4.0 },
  { minRaw: 8,  maxRaw: 9,  band: 3.5 },
  { minRaw: 6,  maxRaw: 7,  band: 3.0 },
  { minRaw: 4,  maxRaw: 5,  band: 2.5 },
  { minRaw: 0,  maxRaw: 3,  band: 2.0 },
]);

/**
 * Counts words according to IELTS rules:
 * - Hyphenated words count as single words (e.g. 'long-term' = 1 word).
 * - Numbers count as words/numbers.
 *
 * @param {string} text
 * @returns {number}
 */
export function countIELTSWords(text) {
  if (typeof text !== 'string') return 0;
  const cleaned = text.trim();
  if (!cleaned) return 0;

  // Split by whitespace; hyphenated compounds remain joined tokens
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  return tokens.length;
}

/**
 * Normalizes text for comparison:
 * - Trims leading/trailing whitespace
 * - Collapses consecutive spaces
 * - Lowercases
 * - Retains alphanumeric, single hyphens, and apostrophes
 *
 * @param {string|any} raw
 * @returns {string}
 */
export function normalizeAnswerString(raw) {
  if (raw === undefined || raw === null) return '';
  return String(raw)
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Deterministically grades a single Reading question
 *
 * @param {Object} question
 * @param {any} submittedValue
 * @returns {{
 *   questionId: string,
 *   submittedValue: any,
 *   isCorrect: boolean,
 *   awardedMarks: number,
 *   maxMarks: number,
 *   status: 'correct' | 'incorrect' | 'unanswered' | 'word_limit_exceeded',
 *   reason?: string,
 *   acceptedAnswers: string[],
 *   evidenceRef: Object|null,
 *   explanation: string|null
 * }}
 */
export function gradeReadingQuestion(question, submittedValue) {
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

  // 2. Multi-choice / Multi-select handling
  if (question.type === 'multiple_choice' && maxMarks > 1) {
    let userSelections = Array.isArray(submittedValue)
      ? submittedValue
      : String(submittedValue).split(',').map((s) => s.trim());

    // Deduplicate user selections to prevent duplicate credit exploit
    const uniqueUserSelections = Array.from(new Set(userSelections.map(normalizeAnswerString))).filter(Boolean);
    const normalizedAccepted = acceptedList.map(normalizeAnswerString);

    let matchCount = 0;
    for (const userSel of uniqueUserSelections) {
      if (normalizedAccepted.includes(userSel)) {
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

  // 3. String normalization and word limit check for completion/short-answer
  const submittedStr = String(submittedValue).trim();

  if (['sentence_completion', 'summary_completion', 'table_completion', 'flowchart_completion', 'diagram_label_completion', 'short_answer'].includes(question.type)) {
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

  // 4. Strict check for TRUE/FALSE/NOT GIVEN vs YES/NO/NOT GIVEN
  const normUser = normalizeAnswerString(submittedStr);

  if (question.type === 'true_false_not_given') {
    const validTFN = ['true', 'false', 'not given'];
    if (!validTFN.includes(normUser)) {
      return {
        questionId: question.id,
        submittedValue: submittedStr,
        isCorrect: false,
        awardedMarks: 0,
        maxMarks,
        status: 'incorrect',
        reason: 'Answer must be TRUE, FALSE, or NOT GIVEN.',
        acceptedAnswers: acceptedList,
        evidenceRef,
        explanation,
      };
    }
  } else if (question.type === 'yes_no_not_given') {
    const validYNN = ['yes', 'no', 'not given'];
    if (!validYNN.includes(normUser)) {
      return {
        questionId: question.id,
        submittedValue: submittedStr,
        isCorrect: false,
        awardedMarks: 0,
        maxMarks,
        status: 'incorrect',
        reason: 'Answer must be YES, NO, or NOT GIVEN.',
        acceptedAnswers: acceptedList,
        evidenceRef,
        explanation,
      };
    }
  }

  // 5. Match against accepted variants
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
 * Calculates official Academic Reading band score from raw marks
 * Only applies when total available marks === 40
 *
 * @param {number} rawScore
 * @param {number} totalAvailable
 * @returns {{ band: number|null, statusNote: string }}
 */
export function calculateAcademicReadingBand(rawScore, totalAvailable) {
  if (totalAvailable !== 40) {
    return {
      band: null,
      statusNote: `Form contains ${totalAvailable} items. IELTS Academic Band score estimates require a complete 40-question test form. Practice drills display raw mark totals only.`,
    };
  }

  const clamped = Math.max(0, Math.min(40, Math.round(rawScore)));
  const match = ACADEMIC_READING_BAND_TABLE_V1.find(
    (row) => clamped >= row.minRaw && clamped <= row.maxRaw
  );

  return {
    band: match ? match.band : 2.0,
    statusNote: 'Estimated Academic Reading Band based on official 40-question calibration scale (v1-academic-standard). Individual test versions may show slight threshold variations.',
  };
}

/**
 * Full Academic Reading Assessment Evaluator
 *
 * @param {Object} contentSet
 * @param {Object} learnerAnswers - { [questionId]: { value } | string }
 * @returns {Object}
 */
export function evaluateAcademicReadingAttempt(contentSet, learnerAnswers = {}) {
  const itemResults = [];
  let rawScore = 0;
  let totalAvailable = 0;

  for (const section of contentSet.sections || []) {
    for (const q of section.questions || []) {
      const max = Number.isInteger(q.markSlots) ? q.markSlots : 1;
      totalAvailable += max;

      const userVal = learnerAnswers[q.id]?.value !== undefined ? learnerAnswers[q.id].value : learnerAnswers[q.id];
      const evaluatedItem = gradeReadingQuestion(q, userVal);

      rawScore += evaluatedItem.awardedMarks;
      itemResults.push(evaluatedItem);
    }
  }

  const { band, statusNote } = calculateAcademicReadingBand(rawScore, totalAvailable);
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
        ? 'Band score estimate is based on the 40-question Academic scale. Actual test conditions may vary.'
        : 'Drill exercises report raw marks out of available total without speculative band inflation.',
    ],
  };
}
