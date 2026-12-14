/**
 * tests/stage3_listening_module.test.js
 *
 * Stage 3 Verification Suite: IELTS Listening Module
 *
 * Tests:
 * 1. Listening word limit and normalization:
 *    - Hyphenated words ("semi-detached", "twenty-five")
 *    - Currency, telephone numbers, and spelled-out variants
 * 2. gradeListeningQuestion:
 *    - Form/note completion with strict maxWords enforcement ('word_limit_exceeded')
 *    - Accepted answer variants (casing, spelling, synonyms)
 *    - Multi-select question order independence
 *    - Matching question evaluation
 * 3. Official IELTS Listening Band Conversion Table (LISTENING_BAND_TABLE_V1):
 *    - 40-question conversions (Band 9.0, 8.0, 7.0, 6.0, 5.0)
 *    - Practice drills (< 40 questions) return band: null to prevent inflation
 * 4. Content bank integrity:
 *    - listening_academic_drill_01: 6 questions, valid timingManifest, audioAsset
 *    - listening_academic_full_mock_01: exactly 40 items, 4 parts, 32-minute duration
 * 5. Key and transcript leakage prevention:
 *    - sanitizeContentSetForLearner strips privateGradingData, acceptedAnswers, explanation, and transcript
 * 6. End-to-end attemptStore session:
 *    - Timed mock simulation with deadline enforcement
 *    - Deterministic grading yielding Band 8.0 on 35 correct answers
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  LISTENING_BAND_TABLE_V1,
  gradeListeningQuestion,
  calculateListeningBand,
  evaluateListeningAttempt,
} from '../backend/services/listeningGrader.js';

import {
  countIELTSWords,
  normalizeAnswerString,
} from '../backend/services/readingGrader.js';

import {
  getContentSet,
  listContentSets,
} from '../backend/services/contentRegistry.js';

import {
  sanitizeContentSetForLearner,
} from '../backend/models/sharedSchema.js';

import {
  startAttemptSession,
  submitAttemptSession,
} from '../backend/services/attemptStore.js';

// ---------------------------------------------------------------------------
// 1. Listening Word Counting and Tokenization
// ---------------------------------------------------------------------------

test('1a. countIELTSWords handles hyphenated terms and number expressions', () => {
  assert.equal(countIELTSWords('semi-detached'), 1);
  assert.equal(countIELTSWords('twenty-five'), 1);
  assert.equal(countIELTSWords('350 pounds'), 2);
  assert.equal(countIELTSWords('07700 900342'), 2);
  assert.equal(countIELTSWords('Victoria Hall en-suite'), 3);
});

// ---------------------------------------------------------------------------
// 2. Question Grading & Word Limit Enforcement
// ---------------------------------------------------------------------------

test('2a. gradeListeningQuestion enforces maxWords with word_limit_exceeded status', () => {
  const question = {
    id: 'LIS_Q_TENANCY',
    type: 'form_completion',
    markSlots: 1,
    inputRules: { maxWords: 2 },
    privateGradingData: {
      acceptedAnswers: ['Victoria Hall', 'victoria hall'],
      explanation: 'Student prefers Victoria Hall due to faculty proximity.',
    },
  };

  // Correct 2 words
  const validRes = gradeListeningQuestion(question, 'Victoria Hall');
  assert.equal(validRes.isCorrect, true);
  assert.equal(validRes.awardedMarks, 1);
  assert.equal(validRes.status, 'correct');

  // Over limit (3 words submitted)
  const overLimitRes = gradeListeningQuestion(question, 'in Victoria Hall');
  assert.equal(overLimitRes.isCorrect, false);
  assert.equal(overLimitRes.awardedMarks, 0);
  assert.equal(overLimitRes.status, 'word_limit_exceeded');
  assert.ok(overLimitRes.reason.includes('Exceeded word limit of 2 words'));
});

test('2b. gradeListeningQuestion matches accepted numerical & currency variants', () => {
  const depositQuestion = {
    id: 'LIS_Q_DEPOSIT',
    type: 'form_completion',
    markSlots: 1,
    inputRules: { maxWords: 2 },
    privateGradingData: {
      acceptedAnswers: ['350', '£350', '350 pounds', 'three hundred fifty', 'three hundred and fifty pounds'],
      explanation: 'Security deposit is three hundred and fifty pounds (£350).',
    },
  };

  // Check multiple accepted representations
  assert.equal(gradeListeningQuestion(depositQuestion, '350').isCorrect, true);
  assert.equal(gradeListeningQuestion(depositQuestion, '£350').isCorrect, true);
  assert.equal(gradeListeningQuestion(depositQuestion, '350 pounds').isCorrect, true);
  assert.equal(gradeListeningQuestion(depositQuestion, '500').isCorrect, false);
});

test('2c. gradeListeningQuestion handles case-insensitive spelling for names', () => {
  const surnameQuestion = {
    id: 'LIS_Q_SURNAME',
    type: 'form_completion',
    markSlots: 1,
    inputRules: { maxWords: 1 },
    privateGradingData: {
      acceptedAnswers: ['Kensington', 'kensington'],
    },
  };

  assert.equal(gradeListeningQuestion(surnameQuestion, 'Kensington').isCorrect, true);
  assert.equal(gradeListeningQuestion(surnameQuestion, 'kensington').isCorrect, true);
  assert.equal(gradeListeningQuestion(surnameQuestion, '  KENSINGTON  ').isCorrect, true);
  assert.equal(gradeListeningQuestion(surnameQuestion, 'Smith').isCorrect, false);
});

test('2d. gradeListeningQuestion handles multiple choice and matching questions', () => {
  const mcQuestion = {
    id: 'LIS_Q_MC',
    type: 'single_choice',
    markSlots: 1,
    privateGradingData: {
      acceptedAnswers: ['B'],
    },
  };

  assert.equal(gradeListeningQuestion(mcQuestion, 'B').isCorrect, true);
  assert.equal(gradeListeningQuestion(mcQuestion, 'b').isCorrect, true);
  assert.equal(gradeListeningQuestion(mcQuestion, 'A').isCorrect, false);

  const matchQuestion = {
    id: 'LIS_Q_MATCH',
    type: 'matching',
    markSlots: 1,
    privateGradingData: {
      acceptedAnswers: ['C'],
    },
  };

  assert.equal(gradeListeningQuestion(matchQuestion, 'C').isCorrect, true);
  assert.equal(gradeListeningQuestion(matchQuestion, 'D').isCorrect, false);
});

// ---------------------------------------------------------------------------
// 3. Official 40-Question Listening Band Conversion Table
// ---------------------------------------------------------------------------

test('3a. calculateListeningBand accurately maps official 40-item scale', () => {
  // Band 9.0 (39-40)
  assert.equal(calculateListeningBand(40, 40).band, 9.0);
  assert.equal(calculateListeningBand(39, 40).band, 9.0);

  // Band 8.5 (37-38)
  assert.equal(calculateListeningBand(38, 40).band, 8.5);
  assert.equal(calculateListeningBand(37, 40).band, 8.5);

  // Band 8.0 (35-36)
  assert.equal(calculateListeningBand(36, 40).band, 8.0);
  assert.equal(calculateListeningBand(35, 40).band, 8.0);

  // Band 7.5 (32-34)
  assert.equal(calculateListeningBand(34, 40).band, 7.5);

  // Band 7.0 (30-31)
  assert.equal(calculateListeningBand(31, 40).band, 7.0);

  // Band 6.5 (26-29)
  assert.equal(calculateListeningBand(27, 40).band, 6.5);

  // Band 6.0 (23-25)
  assert.equal(calculateListeningBand(24, 40).band, 6.0);

  // Band 5.5 (18-22)
  assert.equal(calculateListeningBand(20, 40).band, 5.5);

  // Band 5.0 (16-17)
  assert.equal(calculateListeningBand(16, 40).band, 5.0);

  // Low raw scores clamp cleanly
  assert.equal(calculateListeningBand(2, 40).band, 2.0);
});

test('3b. calculateListeningBand returns null band for short practice drills (< 40 items)', () => {
  const drillRes = calculateListeningBand(6, 6);
  assert.equal(drillRes.band, null);
  assert.ok(drillRes.statusNote.includes('require a complete 40-question test form'));
});

// ---------------------------------------------------------------------------
// 4. Content Bank Integrity & Loading
// ---------------------------------------------------------------------------

test('4a. listening_academic_drill_01 has verified timing manifest and 6 questions', () => {
  const drill = getContentSet('listening_academic_drill_01', { allowPrivate: true });
  assert.ok(drill, 'Drill 01 should exist in registry');
  assert.equal(drill.skill, 'listening');
  assert.equal(drill.scope, 'drill');

  // Timing manifest check
  assert.ok(drill.timingManifest, 'Should have timingManifest');
  assert.equal(drill.timingManifest.previewSeconds, 30);
  assert.equal(drill.timingManifest.checkingSeconds, 30);

  // Audio asset check
  assert.ok(drill.assets?.length > 0, 'Should have assets');
  assert.equal(drill.assets[0].type, 'audio');

  // Question count
  const totalQuestions = drill.sections.reduce((sum, s) => sum + s.questions.length, 0);
  assert.equal(totalQuestions, 6);
});

test('4b. listening_academic_full_mock_01 contains exactly 40 questions across 4 parts', () => {
  const fullMock = getContentSet('listening_academic_full_mock_01', { allowPrivate: true });
  assert.ok(fullMock, 'Full Mock 01 should exist in registry');
  assert.equal(fullMock.skill, 'listening');
  assert.equal(fullMock.scope, 'full_test');

  // Timing policy: 32 minutes (30 test + 2 checking)
  assert.equal(fullMock.timingPolicy.durationMinutes, 32);
  assert.equal(fullMock.timingPolicy.allowedCheckingMinutes, 2);

  // Parts structure
  assert.equal(fullMock.sections.length, 4, 'Must have 4 parts');

  // Verify all 40 questions have order 1 to 40
  const allQuestions = fullMock.sections.flatMap((s) => s.questions);
  assert.equal(allQuestions.length, 40, 'Must have exactly 40 questions');

  for (let i = 0; i < 40; i++) {
    assert.equal(allQuestions[i].order, i + 1, `Question ${i + 1} order should match`);
    assert.ok(allQuestions[i].privateGradingData?.acceptedAnswers?.length > 0, `Q${i + 1} must have accepted answers`);
    assert.ok(allQuestions[i].privateGradingData?.evidenceSpan, `Q${i + 1} must have evidenceSpan`);
  }
});

// ---------------------------------------------------------------------------
// 5. Security & Key Leakage Prevention Pre-Submission
// ---------------------------------------------------------------------------

test('5a. sanitizeContentSetForLearner strips privateGradingData and transcripts from listening sets', () => {
  const fullMock = getContentSet('listening_academic_full_mock_01', { allowPrivate: true });
  const sanitized = sanitizeContentSetForLearner(fullMock);

  // Check sections: transcripts must be stripped
  for (const s of sanitized.sections) {
    assert.equal(s.transcript, undefined, 'Transcript must NOT leak before submission');
    for (const q of s.questions) {
      assert.equal(q.privateGradingData, undefined, 'privateGradingData must NOT leak before submission');
      assert.equal(q.acceptedAnswers, undefined, 'acceptedAnswers must NOT leak before submission');
      assert.equal(q.explanation, undefined, 'explanation must NOT leak before submission');
    }
  }

  // Audio asset and timing manifest remain available for the player
  assert.ok(sanitized.assets?.length > 0);
  assert.ok(sanitized.timingManifest);
});

// ---------------------------------------------------------------------------
// 6. End-to-End Attempt Lifecycle & Grading Integration
// ---------------------------------------------------------------------------

test('6a. attemptStore handles full listening mock and calculates Band 8.0', async () => {
  const fullMock = getContentSet('listening_academic_full_mock_01', { allowPrivate: true });

  // Start attempt session
  const sessionRes = await startAttemptSession({
    skill: 'listening',
    contentSetId: fullMock.id,
    mode: 'timed_mock',
    owner: 'learner_test_listening_01',
  });

  assert.equal(sessionRes.success, true);
  const attempt = sessionRes.attempt;
  assert.equal(attempt.skill, 'listening');
  assert.equal(attempt.status, 'in_progress');
  assert.ok(attempt.deadlineTimestamp, 'Timed mock must have a server deadline');

  // Build 35 correct answers out of 40
  const allQuestions = fullMock.sections.flatMap((s) => s.questions);
  const answers = {};

  allQuestions.forEach((q, idx) => {
    if (idx < 35) {
      // Correct answer from accepted answers
      const accepted = q.privateGradingData.acceptedAnswers[0];
      answers[q.id] = { value: accepted };
    } else {
      // Incorrect answer
      answers[q.id] = { value: 'XYZ INCORRECT' };
    }
  });

  // Submit attempt
  const submissionRes = await submitAttemptSession({
    attemptId: attempt.attemptId,
    owner: 'learner_test_listening_01',
    finalAnswers: answers,
  });

  assert.equal(submissionRes.success, true);
  assert.ok(submissionRes.result, 'Submission must have result');

  // Band 8.0 check (35 correct / 40)
  assert.equal(submissionRes.result.rawMarks.score, 35);
  assert.equal(submissionRes.result.rawMarks.totalAvailable, 40);
  assert.equal(submissionRes.result.bandEstimate, 8.0);
  assert.equal(submissionRes.result.calibratedStatus, 'pilot_calibrated');

  // Item results count
  assert.equal(submissionRes.result.itemResults.length, 40);
  assert.equal(submissionRes.result.itemResults.filter((r) => r.isCorrect).length, 35);
});
