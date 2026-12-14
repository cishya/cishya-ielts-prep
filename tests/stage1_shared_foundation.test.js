/**
 * tests/stage1_shared_foundation.test.js
 *
 * Stage 1 Verification Suite: Shared Foundation & Content Workflow
 *
 * Tests:
 * 1. ContentSet and Question validation rules
 * 2. Learner payload sanitizer strictly prevents answer key leakage
 * 3. ContentRegistry status workflow (draft -> reviewed -> published -> retired)
 * 4. Attempt creation with server-enforced deadline for timed mocks
 * 5. Autosave version sequencing rejects stale client updates
 * 6. Expired mock deadlines reject modifications
 * 7. Duplicate submission idempotency (prevents double grading & double charge)
 * 8. Deterministic objective grading matches private keys accurately
 * 9. Technical interruption recording never penalizes ability
 * 10. Legacy Speaking adapter preserves historical scores in unified Result envelope
 * 11. Ownership boundary enforcement blocks unauthorized access
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateContentSet,
  validateQuestion,
  sanitizeContentSetForLearner,
  createAttemptEnvelope,
  validateAutosavePayload,
  createResultEnvelope,
  adaptLegacySpeakingResult,
} from '../backend/models/sharedSchema.js';

import {
  getContentSet,
  listContentSets,
  importContentSet,
  updateContentSetStatus,
} from '../backend/services/contentRegistry.js';

import {
  startAttemptSession,
  getAttemptSession,
  autosaveAttemptSession,
  submitAttemptSession,
  recordInterruption,
} from '../backend/services/attemptStore.js';

// ---------------------------------------------------------------------------
// 1. ContentSet and Question Validation
// ---------------------------------------------------------------------------

test('1a. validateQuestion rejects unsupported question types and missing prompts', () => {
  const badQ = {
    id: 'Q_BAD',
    skill: 'reading',
    type: 'unsupported_hallucinated_type',
    instructions: 'Do something',
    prompt: '',
  };
  const val = validateQuestion(badQ);
  assert.equal(val.valid, false);
  assert.ok(val.errors.some((e) => e.includes('Unsupported question type')));
  assert.ok(val.errors.some((e) => e.includes('Question prompt must be a non-empty string')));
});

test('1b. validateContentSet requires at least one section with valid questions', () => {
  const emptyCS = {
    id: 'CS_EMPTY',
    skill: 'reading',
    testProfile: 'academic',
    scope: 'drill',
    revision: '1.0',
    status: 'draft',
    timingPolicy: { durationMinutes: 10 },
    provenance: { author: 'Test Author', permittedUse: 'Test' },
    sections: [],
  };
  const val = validateContentSet(emptyCS);
  assert.equal(val.valid, false);
  assert.ok(val.errors.some((e) => e.includes('ContentSet must have at least one section')));
});

test('1c. Publishing a ContentSet requires privateGradingData for objective questions', () => {
  const publishedWithoutKeys = {
    id: 'CS_NO_KEYS',
    skill: 'reading',
    testProfile: 'academic',
    scope: 'drill',
    revision: '1.0',
    status: 'published',
    timingPolicy: { durationMinutes: 15 },
    provenance: { author: 'Author', permittedUse: 'Permitted' },
    sections: [
      {
        id: 'sec_1',
        questions: [
          {
            id: 'Q_1',
            skill: 'reading',
            type: 'true_false_not_given',
            instructions: 'Choose TRUE, FALSE, or NOT GIVEN',
            prompt: 'Statement 1',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            markSlots: 1,
            // privateGradingData omitted!
          },
        ],
      },
    ],
  };
  const val = validateContentSet(publishedWithoutKeys);
  assert.equal(val.valid, false);
  assert.ok(val.errors.some((e) => e.includes('privateGradingData')));
});

// ---------------------------------------------------------------------------
// 2. Pre-submission Key Leakage Prevention
// ---------------------------------------------------------------------------

test('2a. sanitizeContentSetForLearner completely removes privateGradingData, acceptedAnswers, and explanations', () => {
  const rawSet = getContentSet('reading_academic_seed_01', { allowPrivate: true });
  assert.ok(rawSet, 'Seed reading set must exist in registry');
  assert.ok(rawSet.sections[0].questions[0].privateGradingData, 'Admin view contains privateGradingData');

  const sanitized = sanitizeContentSetForLearner(rawSet);
  for (const section of sanitized.sections) {
    for (const q of section.questions) {
      assert.equal(q.privateGradingData, undefined, 'privateGradingData must be deleted');
      assert.equal(q.acceptedAnswers, undefined, 'acceptedAnswers must be deleted');
      assert.equal(q.explanation, undefined, 'explanation must be deleted');
      assert.equal(q.teacherNotes, undefined, 'teacherNotes must be deleted');
    }
  }
});

// ---------------------------------------------------------------------------
// 3. Content Registry Lifecycle
// ---------------------------------------------------------------------------

test('3a. ContentRegistry status workflow prevents publishing without required keys', () => {
  const draftId = `draft_test_${Date.now()}`;
  const draftSet = {
    id: draftId,
    skill: 'reading',
    testProfile: 'academic',
    scope: 'drill',
    revision: '1.0.0',
    status: 'draft',
    timingPolicy: { durationMinutes: 20 },
    provenance: { author: 'Unit Test', permittedUse: 'Test Internal' },
    sections: [
      {
        id: 'sec_draft',
        questions: [
          {
            id: 'Q_DRAFT_1',
            skill: 'reading',
            type: 'single_choice',
            instructions: 'Select one',
            prompt: 'Draft question',
            options: ['A', 'B'],
            markSlots: 1,
            // No private grading keys yet
          },
        ],
      },
    ],
  };

  const imported = importContentSet(draftSet);
  assert.equal(imported.success, true);

  // Attempting to publish without answers must fail
  const publishAttempt = updateContentSetStatus(draftId, 'published');
  assert.equal(publishAttempt.success, false);
  assert.ok(publishAttempt.error.includes('Cannot publish'));
});

// ---------------------------------------------------------------------------
// 4. Attempt Creation & Server-Enforced Deadlines
// ---------------------------------------------------------------------------

test('4a. startAttemptSession assigns server-enforced deadline for timed_mock', async () => {
  const owner = `user_test_${Date.now()}`;
  const res = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'timed_mock',
  });

  assert.equal(res.success, true);
  assert.equal(res.attempt.status, 'in_progress');
  assert.equal(res.attempt.mode, 'timed_mock');
  assert.ok(res.attempt.deadlineTimestamp > Date.now());

  // Learner-facing content must have NO answers
  assert.equal(res.contentSet.sections[0].questions[0].privateGradingData, undefined);
});

test('4b. startAttemptSession creates no deadline for practice mode', async () => {
  const owner = `user_test_practice_${Date.now()}`;
  const res = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  assert.equal(res.success, true);
  assert.equal(res.attempt.deadlineTimestamp, null);
});

// ---------------------------------------------------------------------------
// 5. Versioned Autosave & Stale Update Rejection
// ---------------------------------------------------------------------------

test('5a. autosave rejects stale or lower autosaveVersion with 409', async () => {
  const owner = `user_autosave_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  const attemptId = startRes.attempt.attemptId;

  // Initial version is 1. Client sends version 2 -> accepted
  const save1 = autosaveAttemptSession({
    attemptId,
    owner,
    autosaveVersion: 2,
    answers: { R_A01_Q1: 'B' },
  });
  assert.equal(save1.success, true);
  assert.equal(save1.autosaveVersion, 2);

  // Client resends stale version 2 or version 1 -> rejected with code 409
  const saveStale = autosaveAttemptSession({
    attemptId,
    owner,
    autosaveVersion: 2,
    answers: { R_A01_Q1: 'A' },
  });
  assert.equal(saveStale.success, false);
  assert.equal(saveStale.code, 409);
  assert.ok(saveStale.error.includes('Stale autosave version'));
});

// ---------------------------------------------------------------------------
// 6. Expired Deadline Enforcement
// ---------------------------------------------------------------------------

test('6a. validateAutosavePayload blocks updates after deadline has expired', () => {
  const expiredAttempt = {
    attemptId: 'att_expired',
    status: 'in_progress',
    mode: 'timed_mock',
    deadlineTimestamp: Date.now() - 60000, // expired 1 minute ago
    autosaveVersion: 3,
  };

  const val = validateAutosavePayload({
    attempt: expiredAttempt,
    payload: { autosaveVersion: 4 },
    nowMs: Date.now(),
  });

  assert.equal(val.valid, false);
  assert.equal(val.code, 'deadline_expired');
});

// ---------------------------------------------------------------------------
// 7. Submission Idempotency & Quota Preservation
// ---------------------------------------------------------------------------

test('7a. submitAttemptSession is idempotent: repeated submission returns existing result', async () => {
  const owner = `user_submit_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  const attemptId = startRes.attempt.attemptId;

  // First submission
  const sub1 = await submitAttemptSession({
    attemptId,
    owner,
    finalAnswers: {
      R_A01_Q1: 'B',
      R_A01_Q2: 'TRUE',
      R_A01_Q3: 'FALSE',
    },
  });

  assert.equal(sub1.success, true);
  assert.equal(sub1.result.scoreType, 'raw_marks');
  assert.equal(sub1.result.rawMarks.score, 3);
  assert.equal(sub1.result.rawMarks.totalAvailable, 3);
  assert.equal(sub1.result.rawMarks.percentage, 100);

  // Second duplicate submission
  const sub2 = await submitAttemptSession({
    attemptId,
    owner,
    finalAnswers: { R_A01_Q1: 'B' },
  });

  assert.equal(sub2.success, true);
  assert.equal(sub2.isDuplicate, true);
  assert.equal(sub2.result.resultId, sub1.result.resultId);
});

// ---------------------------------------------------------------------------
// 8. Deterministic Objective Grading
// ---------------------------------------------------------------------------

test('8a. Objective grading correctly calculates marks, errors, and unattempted items', async () => {
  const owner = `user_partial_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  const attemptId = startRes.attempt.attemptId;

  // Q1 correct ('B'), Q2 wrong ('FALSE' instead of 'TRUE'), Q3 unattempted (omitted)
  const submitRes = await submitAttemptSession({
    attemptId,
    owner,
    finalAnswers: {
      R_A01_Q1: 'B',
      R_A01_Q2: 'FALSE',
    },
  });

  assert.equal(submitRes.success, true);
  const { rawMarks, itemResults } = submitRes.result;

  assert.equal(rawMarks.score, 1);
  assert.equal(rawMarks.totalAvailable, 3);

  const q1Result = itemResults.find((i) => i.questionId === 'R_A01_Q1');
  const q2Result = itemResults.find((i) => i.questionId === 'R_A01_Q2');
  const q3Result = itemResults.find((i) => i.questionId === 'R_A01_Q3');

  assert.equal(q1Result.status, 'correct');
  assert.equal(q2Result.status, 'incorrect');
  assert.equal(q3Result.status, 'unanswered');

  // Review payload now discloses evidence and explanation
  assert.ok(q1Result.explanation.length > 0);
});

// ---------------------------------------------------------------------------
// 9. Technical Interruption Reporting
// ---------------------------------------------------------------------------

test('9a. Technical interruptions are recorded on attempt without penalizing status', async () => {
  const owner = `user_interrupt_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  const attemptId = startRes.attempt.attemptId;
  const recorded = recordInterruption(attemptId, owner, 'network_timeout_during_playback');
  assert.equal(recorded, true);

  const check = getAttemptSession(attemptId, owner);
  assert.equal(check.attempt.technicalInterruptions.length, 1);
  assert.equal(check.attempt.technicalInterruptions[0].reason, 'network_timeout_during_playback');
  // Attempt remains in progress rather than failed with low band
  assert.equal(check.attempt.status, 'in_progress');
});

// ---------------------------------------------------------------------------
// 10. Legacy Speaking Adapter Compatibility
// ---------------------------------------------------------------------------

test('10a. adaptLegacySpeakingResult cleanly envelopes historical records without score changes', () => {
  const legacyRecord = {
    assessmentId: 'spk_20261012_test',
    sessionId: 'sess_123',
    owner: 'student_42',
    topicTitle: 'Describe a memorable journey',
    rubricVersion: '2026.2',
    provisionalBand: 6.5,
    scores: {
      fc: '6.5',
      lr: '7.0',
      gra: '6.0',
      pr: '6.5',
    },
    criterionAssessments: {
      fc: { band: 6.5 },
      lr: { band: 7.0 },
      gra: { band: 6.0 },
      pr: { band: 6.5 },
    },
  };

  const adapted = adaptLegacySpeakingResult(legacyRecord);
  assert.equal(adapted.skill, 'speaking');
  assert.equal(adapted.scoreType, 'criterion_rubric');
  assert.equal(adapted.bandEstimate, 6.5);
  assert.equal(adapted.criterionEstimates.fc, 6.5);
  assert.equal(adapted.criterionEstimates.lr, 7.0);
  assert.equal(adapted.criterionEstimates.gra, 6.0);
  assert.equal(adapted.criterionEstimates.pr, 6.5);
  assert.equal(adapted.reviewPayload.topicTitle, 'Describe a memorable journey');
});

// ---------------------------------------------------------------------------
// 11. Ownership Boundaries
// ---------------------------------------------------------------------------

test('11a. getAttemptSession blocks access when owner does not match', async () => {
  const realOwner = `real_owner_${Date.now()}`;
  const startRes = await startAttemptSession({
    owner: realOwner,
    skill: 'reading',
    contentSetId: 'reading_academic_seed_01',
    mode: 'practice',
  });

  const attemptId = startRes.attempt.attemptId;
  const intruderAccess = getAttemptSession(attemptId, 'intruder_user');
  assert.equal(intruderAccess.success, false);
  assert.equal(intruderAccess.code, 403);
});
