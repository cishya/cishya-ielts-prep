/**
 * tests/stage2_reading_module.test.js
 *
 * Stage 2 Verification Suite: IELTS Academic Reading Module
 *
 * Tests:
 * 1. countIELTSWords: Hyphenated words and number tokenization rules
 * 2. normalizeAnswerString: Trimming, case normalization, and spacing
 * 3. gradeReadingQuestion: Word limit enforcement ('word_limit_exceeded')
 * 4. Multi-select items: Order independence and duplicate credit prevention
 * 5. Strict differentiation between TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN
 * 6. Matching headings: Roman numeral options
 * 7. Academic Reading Band Table: 40-question conversion vs drill raw marks
 * 8. Complete 40-question mock exam validation (3 sections, 40 items, Band 8.0 test)
 * 9. Content registry verification: all published reading forms load cleanly
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  countIELTSWords,
  normalizeAnswerString,
  gradeReadingQuestion,
  calculateAcademicReadingBand,
  evaluateAcademicReadingAttempt,
} from '../backend/services/readingGrader.js';

import {
  getContentSet,
  listContentSets,
} from '../backend/services/contentRegistry.js';

import {
  startAttemptSession,
  submitAttemptSession,
} from '../backend/services/attemptStore.js';

// ---------------------------------------------------------------------------
// 1. IELTS Word Counting Rules
// ---------------------------------------------------------------------------

test('1a. countIELTSWords treats hyphenated compounds as a single word', () => {
  assert.equal(countIELTSWords('state-of-the-art'), 1);
  assert.equal(countIELTSWords('sun-baked mud bricks'), 3);
  assert.equal(countIELTSWords('well-known 1994 phenomenon'), 3);
  assert.equal(countIELTSWords('   '), 0);
  assert.equal(countIELTSWords(null), 0);
});

// ---------------------------------------------------------------------------
// 2. Answer String Normalization
// ---------------------------------------------------------------------------

test('2a. normalizeAnswerString strips outer whitespace and collapses inner spaces', () => {
  assert.equal(normalizeAnswerString('  Capillary   Moisture  '), 'capillary moisture');
  assert.equal(normalizeAnswerString('TRUE'), 'true');
  assert.equal(normalizeAnswerString(null), '');
});

// ---------------------------------------------------------------------------
// 3. Word Limit Enforcement
// ---------------------------------------------------------------------------

test('3a. gradeReadingQuestion rejects answers exceeding maxWords with word_limit_exceeded', () => {
  const q = {
    id: 'Q_COMPLETION',
    type: 'sentence_completion',
    markSlots: 1,
    inputRules: { maxWords: 2 },
    privateGradingData: {
      acceptedAnswers: ['shrinkage', 'drying shrinkage'],
      explanation: 'Shrinkage occurs during drying.',
    },
  };

  // Valid 1 word
  const resValid = gradeReadingQuestion(q, 'shrinkage');
  assert.equal(resValid.isCorrect, true);
  assert.equal(resValid.awardedMarks, 1);
  assert.equal(resValid.status, 'correct');

  // Valid 2 words
  const resValid2 = gradeReadingQuestion(q, 'drying shrinkage');
  assert.equal(resValid2.isCorrect, true);
  assert.equal(resValid2.awardedMarks, 1);

  // Exceeding 2 words: 3 words submitted
  const resOverLimit = gradeReadingQuestion(q, 'severe drying shrinkage');
  assert.equal(resOverLimit.isCorrect, false);
  assert.equal(resOverLimit.awardedMarks, 0);
  assert.equal(resOverLimit.status, 'word_limit_exceeded');
  assert.ok(resOverLimit.reason.includes('Exceeded word limit of 2 words'));
});

// ---------------------------------------------------------------------------
// 4. Multi-Select Order Independence & Duplicate Credit Prevention
// ---------------------------------------------------------------------------

test('4a. Multiple choice multi-select awards full marks regardless of selection order', () => {
  const q = {
    id: 'Q_MULTI',
    type: 'multiple_choice',
    markSlots: 2,
    options: ['A) Option A', 'B) Option B', 'C) Option C', 'D) Option D', 'E) Option E'],
    privateGradingData: {
      acceptedAnswers: ['B', 'D'],
    },
  };

  // Normal order
  const res1 = gradeReadingQuestion(q, ['B', 'D']);
  assert.equal(res1.isCorrect, true);
  assert.equal(res1.awardedMarks, 2);

  // Inverted order
  const res2 = gradeReadingQuestion(q, ['D', 'B']);
  assert.equal(res2.isCorrect, true);
  assert.equal(res2.awardedMarks, 2);

  // Duplicate selection exploit ['B', 'B'] must NOT earn double credit!
  const resDup = gradeReadingQuestion(q, ['B', 'B']);
  assert.equal(resDup.isCorrect, false);
  assert.equal(resDup.awardedMarks, 1, 'Duplicate selections cannot be counted twice');
});

// ---------------------------------------------------------------------------
// 5. TRUE/FALSE/NOT GIVEN vs YES/NO/NOT GIVEN Differentiation
// ---------------------------------------------------------------------------

test('5a. TRUE/FALSE/NOT GIVEN strictly rejects YES/NO inputs as invalid', () => {
  const qTFN = {
    id: 'Q_TFN',
    type: 'true_false_not_given',
    markSlots: 1,
    privateGradingData: { acceptedAnswers: ['TRUE'] },
  };

  const resWrongFamily = gradeReadingQuestion(qTFN, 'YES');
  assert.equal(resWrongFamily.isCorrect, false);
  assert.equal(resWrongFamily.awardedMarks, 0);
  assert.ok(resWrongFamily.reason.includes('Answer must be TRUE, FALSE, or NOT GIVEN'));

  const resCorrect = gradeReadingQuestion(qTFN, 'TRUE');
  assert.equal(resCorrect.isCorrect, true);
  assert.equal(resCorrect.awardedMarks, 1);
});

test('5b. YES/NO/NOT GIVEN strictly rejects TRUE/FALSE inputs as invalid', () => {
  const qYNN = {
    id: 'Q_YNN',
    type: 'yes_no_not_given',
    markSlots: 1,
    privateGradingData: { acceptedAnswers: ['YES'] },
  };

  const resWrongFamily = gradeReadingQuestion(qYNN, 'TRUE');
  assert.equal(resWrongFamily.isCorrect, false);
  assert.equal(resWrongFamily.awardedMarks, 0);
  assert.ok(resWrongFamily.reason.includes('Answer must be YES, NO, or NOT GIVEN'));

  const resCorrect = gradeReadingQuestion(qYNN, 'YES');
  assert.equal(resCorrect.isCorrect, true);
  assert.equal(resCorrect.awardedMarks, 1);
});

// ---------------------------------------------------------------------------
// 6. Matching Headings
// ---------------------------------------------------------------------------

test('6a. Matching headings matches Roman numerals accurately', () => {
  const qMatch = {
    id: 'Q_HEADINGS',
    type: 'matching_headings',
    markSlots: 1,
    privateGradingData: { acceptedAnswers: ['ii', 'ii) The chemical mechanics'] },
  };

  const res = gradeReadingQuestion(qMatch, 'ii');
  assert.equal(res.isCorrect, true);
  assert.equal(res.awardedMarks, 1);
});

// ---------------------------------------------------------------------------
// 7. Academic Band Table Calculation
// ---------------------------------------------------------------------------

test('7a. calculateAcademicReadingBand calculates official bands for 40 items', () => {
  assert.equal(calculateAcademicReadingBand(40, 40).band, 9.0);
  assert.equal(calculateAcademicReadingBand(39, 40).band, 9.0);
  assert.equal(calculateAcademicReadingBand(37, 40).band, 8.5);
  assert.equal(calculateAcademicReadingBand(35, 40).band, 8.0);
  assert.equal(calculateAcademicReadingBand(33, 40).band, 7.5);
  assert.equal(calculateAcademicReadingBand(30, 40).band, 7.0);
  assert.equal(calculateAcademicReadingBand(27, 40).band, 6.5);
  assert.equal(calculateAcademicReadingBand(23, 40).band, 6.0);
  assert.equal(calculateAcademicReadingBand(19, 40).band, 5.5);
  assert.equal(calculateAcademicReadingBand(15, 40).band, 5.0);
});

test('7b. calculateAcademicReadingBand returns null band for drill forms (< 40 items)', () => {
  const drillRes = calculateAcademicReadingBand(8, 8);
  assert.equal(drillRes.band, null);
  assert.ok(drillRes.statusNote.includes('require a complete 40-question test form'));
});

// ---------------------------------------------------------------------------
// 8. Complete 40-Question Academic Mock Test Form 1 Validation
// ---------------------------------------------------------------------------

test('8a. reading_academic_full_mock_01 contains exactly 40 items across 3 sections', () => {
  const fullMock = getContentSet('reading_academic_full_mock_01', { allowPrivate: true });
  assert.ok(fullMock, 'Full mock form must be present in registry');
  assert.equal(fullMock.sections.length, 3, 'Must have 3 sections');

  const totalQuestions = fullMock.sections.reduce((sum, s) => sum + s.questions.length, 0);
  assert.equal(totalQuestions, 40, 'Must have exactly 40 questions');
});

test('8b. End-to-end evaluation of full mock yields Band 8.0 when 35 items are correct', () => {
  const fullMock = getContentSet('reading_academic_full_mock_01', { allowPrivate: true });

  // Synthesize answers: first 35 correct, last 5 wrong
  const answers = {};
  let count = 0;
  for (const sec of fullMock.sections) {
    for (const q of sec.questions) {
      if (count < 35) {
        answers[q.id] = q.privateGradingData.acceptedAnswers[0];
      } else {
        answers[q.id] = 'INCORRECT_SYNTHETIC_ANSWER';
      }
      count++;
    }
  }

  const evalResult = evaluateAcademicReadingAttempt(fullMock, answers);
  assert.equal(evalResult.rawMarks.score, 35);
  assert.equal(evalResult.rawMarks.totalAvailable, 40);
  assert.equal(evalResult.bandEstimate, 8.0);
  assert.equal(evalResult.calibratedStatus, 'pilot_calibrated');
});

// ---------------------------------------------------------------------------
// 9. Full Lifecycle Attempt via attemptStore for Reading
// ---------------------------------------------------------------------------

test('9a. attemptStore grades full reading attempt and computes band score', async () => {
  const owner = `student_full_mock_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_drill_01',
    mode: 'timed_mock',
  });

  assert.equal(startRes.success, true);
  const attemptId = startRes.attempt.attemptId;

  // Submit all 8 answers for Drill 1
  const submitRes = await submitAttemptSession({
    attemptId,
    owner,
    finalAnswers: {
      R_D01_Q01: 'B',
      R_D01_Q02: 'FALSE',
      R_D01_Q03: 'FALSE',
      R_D01_Q04: 'NOT GIVEN',
      R_D01_Q05: 'TRUE',
      R_D01_Q06: 'shrinkage',
      R_D01_Q07: 'capillary moisture',
      R_D01_Q08: 'slingers',
    },
  });

  assert.equal(submitRes.success, true);
  assert.equal(submitRes.result.rawMarks.score, 8);
  assert.equal(submitRes.result.rawMarks.totalAvailable, 8);
  assert.equal(submitRes.result.rawMarks.percentage, 100);

  // Drill form reports null band to prevent band inflation
  assert.equal(submitRes.result.bandEstimate, null);
  assert.ok(submitRes.result.reviewPayload.bandStatusNote.includes('require a complete 40-question test form'));
});
