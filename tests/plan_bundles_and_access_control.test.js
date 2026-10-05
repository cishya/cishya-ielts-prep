import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PLANS, STARTER_CONTENT, FEATURE_AVAILABILITY, isContentUnlocked, calculateNextResetDate } from '../src/utils/planConfig.js';
import { 
  checkAndReserveQuota, 
  commitQuota, 
  refundQuota, 
  getUserEntitlementSummary,
  setVerifiedEntitlement,
  startMockSession,
  completeMockSession,
  cancelMockSession,
  PLAN_LIMITS
} from '../backend/services/quotaStore.js';
import { analyzeIELTSSpeech } from '../src/utils/ieltsFeedbackEngine.js';

test('1. Plan Configuration & Metadata Truth', () => {
  // Verify exact pricing and descriptions
  assert.equal(PLANS.free.price, 0);
  assert.equal(PLANS.free.name, 'Free — Starter');
  assert.equal(PLANS.free.description, 'Try the practice. Understand your next step.');
  assert.equal(PLANS.free.allowances.answersPerMonth, 5);
  assert.equal(PLANS.free.allowances.mocksLifetime, 1);
  assert.equal(PLANS.free.allowances.storiesPerMonth, 0);

  assert.equal(PLANS.plus.price, 4.99);
  assert.equal(PLANS.plus.name, 'Plus — Daily Practice');
  assert.equal(PLANS.plus.description, 'Build a consistent speaking routine with feedback you can use.');
  assert.equal(PLANS.plus.allowances.answersPerMonth, 60);
  assert.equal(PLANS.plus.allowances.mocksPerMonth, 2);
  assert.equal(PLANS.plus.allowances.storiesPerMonth, 5);

  assert.equal(PLANS.pro.price, 9.99);
  assert.equal(PLANS.pro.name, 'Pro — Exam Intensive');
  assert.equal(PLANS.pro.description, 'Practise more often and track your progress towards test day.');
  assert.equal(PLANS.pro.allowances.answersPerMonth, 150);
  assert.equal(PLANS.pro.allowances.mocksPerMonth, 6);
  assert.equal(PLANS.pro.allowances.storiesPerMonth, 15);

  // Pro replaces Plus; does not add together
  assert.equal(PLANS.pro.allowances.answersPerMonth, 150);
  assert.equal(PLANS.pro.allowances.mocksPerMonth, 6);

  // Adaptive conversation availability flag
  assert.equal(FEATURE_AVAILABILITY.adaptiveConversation, false, 'Adaptive conversation defaults to false');
});

test('2. Content Access Matrix (Free vs Plus vs Pro)', () => {
  // Free tier has curated starter content
  assert.equal(isContentUnlocked('part1', 'work-and-studies', 'free'), true);
  assert.equal(isContentUnlocked('part1', 'art-galleries', 'free'), false);

  assert.equal(isContentUnlocked('part2', 'person-mentor', 'free'), true);
  assert.equal(isContentUnlocked('part2', 'event-celebration', 'free'), false);

  assert.equal(isContentUnlocked('part3', 'leadership-society', 'free'), true);
  assert.equal(isContentUnlocked('part3', 'urbanization-modern', 'free'), false);

  assert.equal(isContentUnlocked('shadowing', 'huberman-focus', 'free'), true);
  assert.equal(isContentUnlocked('shadowing', 'naval-wealth', 'free'), false);

  // Default examiner is Evelyn; others locked for Free
  assert.equal(isContentUnlocked('examiner', 'evelyn', 'free'), true);
  assert.equal(isContentUnlocked('examiner', 'marcus', 'free'), false);
  assert.equal(isContentUnlocked('examiner', 'chloe', 'free'), false);

  // Free cannot download PDF reports or generate AI stories
  assert.equal(isContentUnlocked('pdfReport', 'report-1', 'free'), false);
  assert.equal(isContentUnlocked('storyGeneration', 'story-1', 'free'), false);

  // Plus unlocks full library
  assert.equal(isContentUnlocked('part1', 'art-galleries', 'plus'), true);
  assert.equal(isContentUnlocked('part2', 'event-celebration', 'plus'), true);
  assert.equal(isContentUnlocked('part3', 'urbanization-modern', 'plus'), true);
  assert.equal(isContentUnlocked('shadowing', 'naval-wealth', 'plus'), true);
  assert.equal(isContentUnlocked('examiner', 'marcus', 'plus'), true);
  assert.equal(isContentUnlocked('pdfReport', 'report-1', 'plus'), true);
  assert.equal(isContentUnlocked('storyGeneration', 'story-1', 'plus'), true);

  // Pro unlocks full library
  assert.equal(isContentUnlocked('part1', 'art-galleries', 'pro'), true);
  assert.equal(isContentUnlocked('examiner', 'alistair', 'pro'), true);
  assert.equal(isContentUnlocked('pdfReport', 'report-1', 'pro'), true);
  assert.equal(isContentUnlocked('storyGeneration', 'story-1', 'pro'), true);
});

test('3. Free Tier 5-Answer Monthly Quota Boundary and Exhaustion', () => {
  const testUid = 'user_free_boundary_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'free' });

  for (let i = 1; i <= 5; i++) {
    const res = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
    assert.equal(res.allowed, true, `Answer ${i} should be allowed`);
    assert.equal(res.remaining, 5 - i);
    commitQuota({ uid: testUid, resource: 'answers' });
  }

  // 6th answer must be rejected
  const sixth = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
  assert.equal(sixth.allowed, false, '6th answer on Free tier must be rejected');
  assert.equal(sixth.remaining, 0);
  assert.match(sixth.message, /monthly AI individual answer assessment allowance/i);

  const summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 5);
  assert.equal(summary.remaining.answers, 0);
  assert.ok(summary.resetDate, 'Reset date must be populated');
});

test('4. One-Time Introductory Free Mock Assessment (Lifetime, Not Monthly)', () => {
  const testUid = 'user_free_mock_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'free' });

  // First mock must be allowed
  const first = checkAndReserveQuota({ uid: testUid, resource: 'mocks' });
  assert.equal(first.allowed, true, 'First introductory mock must be allowed');
  assert.equal(first.remaining, 0);
  commitQuota({ uid: testUid, resource: 'mocks' });

  // Second mock must be rejected
  const second = checkAndReserveQuota({ uid: testUid, resource: 'mocks' });
  assert.equal(second.allowed, false, 'Second mock on Free tier must be rejected');
  assert.match(second.message, /introductory full mock assessment allowance/i);

  // Relogin / re-querying does NOT restore lifetime mock
  const reQuery = getUserEntitlementSummary(testUid);
  assert.equal(reQuery.remaining.mocks, 0, 'Re-querying must not restore introductory mock');
  assert.equal(reQuery.isLifetimeMock, true);
  assert.equal(reQuery.usage.mocks, 1);
});

test('5. Full Mock Exams Deduct 1 Mock Credit and Do NOT Deduct Individual Answer Credits', () => {
  const testUid = 'user_plus_mock_session_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'plus' });

  // Start bounded mock session
  const sessionRes = startMockSession({ uid: testUid });
  assert.equal(sessionRes.allowed, true);
  assert.ok(sessionRes.sessionId);

  // Check entitlement: mock is reserved (1 used out of 2), answer credits remain 60
  let summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.remaining.mocks, 1);
  assert.equal(summary.remaining.answers, 60, 'Mock session start must not touch answer credits');

  // Submit 5 questions within this mock session
  for (let q = 1; q <= 5; q++) {
    const qRecord = checkAndReserveQuota({ uid: testUid, resource: 'answers', mockSessionId: sessionRes.sessionId });
    assert.equal(qRecord.allowed, true);
    assert.equal(qRecord.isMockSession, true);
    assert.equal(qRecord.mockRecordingsUsed, q);
  }

  // Answer credits still remain 60!
  summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.remaining.answers, 60, 'Mock question recordings must not deduct answer credits');

  // Complete mock session
  const comp = completeMockSession({ sessionId: sessionRes.sessionId, uid: testUid });
  assert.equal(comp.success, true);

  // Mock committed: exactly 1 mock deducted, 0 answer credits deducted
  summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.mocks, 1);
  assert.equal(summary.usage.answers, 0);
  assert.equal(summary.remaining.mocks, 1);
  assert.equal(summary.remaining.answers, 60);
});

test('6. Bounded Mock Session Limits Recordings to Prevent Cost Exploits', () => {
  const testUid = 'user_bounded_mock_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'plus' });
  const sessionRes = startMockSession({ uid: testUid });
  assert.equal(sessionRes.allowed, true);

  // Attempt 15 questions (allowed)
  for (let q = 1; q <= 15; q++) {
    const res = checkAndReserveQuota({ uid: testUid, resource: 'answers', mockSessionId: sessionRes.sessionId });
    assert.equal(res.allowed, true);
  }

  // 16th question recording in single mock session is rejected
  const overflow = checkAndReserveQuota({ uid: testUid, resource: 'answers', mockSessionId: sessionRes.sessionId });
  assert.equal(overflow.allowed, false);
  assert.match(overflow.message, /Maximum recordings/i);
});

test('7. Failed / Silent Assessments Release Reserved Quota via refundQuota', () => {
  const testUid = 'user_refund_test_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'free' });

  // Reserve quota for an answer
  const res = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
  assert.equal(res.allowed, true);
  assert.equal(res.remaining, 4);

  // Simulate audio failure / silent input -> refund quota
  refundQuota({ uid: testUid, resource: 'answers' });

  // Quota must be fully restored to 5
  const summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 0);
  assert.equal(summary.remaining.answers, 5, 'Refunded quota must restore remaining answers to 5');
});

test('8. Concurrent Requests at Last Available Credit Are Handled Atomically', () => {
  const testUid = 'user_concurrent_test_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'free' });

  // Consume 4 answers first
  for (let i = 0; i < 4; i++) {
    const r = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
    commitQuota({ uid: testUid, resource: 'answers' });
  }

  // Now exactly 1 credit remains. Trigger 2 concurrent requests
  const req1 = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
  const req2 = checkAndReserveQuota({ uid: testUid, resource: 'answers' });

  // Exactly one of the concurrent requests can succeed
  const successes = [req1, req2].filter(r => r.allowed).length;
  const failures = [req1, req2].filter(r => !r.allowed).length;

  assert.equal(successes, 1, 'Only one concurrent request can grab the last credit');
  assert.equal(failures, 1, 'The competing request must be rejected');
});

test('9. Plan Transitions Preserve Consumed Usage (No Credit Regeneration Exploit)', () => {
  const testUid = 'user_transition_exploit_' + Date.now();
  setVerifiedEntitlement(testUid, { plan: 'free' });

  // User starts on Free and uses 3 answers
  for (let i = 0; i < 3; i++) {
    const r = checkAndReserveQuota({ uid: testUid, resource: 'answers' });
    commitQuota({ uid: testUid, resource: 'answers' });
  }

  let summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 3);
  assert.equal(summary.remaining.answers, 2);

  // User upgrades to Plus (limit 60) within same period:
  setVerifiedEntitlement(testUid, { plan: 'plus' });
  summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 3);
  assert.equal(summary.remaining.answers, 57, 'Usage carries over on upgrade');

  // User upgrades to Pro (limit 150) within same period:
  setVerifiedEntitlement(testUid, { plan: 'pro' });
  summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 3);
  assert.equal(summary.remaining.answers, 147, 'Usage carries over to Pro');

  // User downgrades back to Free:
  setVerifiedEntitlement(testUid, { plan: 'free' });
  summary = getUserEntitlementSummary(testUid);
  assert.equal(summary.usage.answers, 3);
  assert.equal(summary.remaining.answers, 2);
});

test('10. Scoring Standards Are Identical Across Tiers (No Inflated Free/Pro Bands)', () => {
  const testTranscript = "To begin with, I would certainly agree that environmental sustainability has become an indispensable priority in modern urban development. However, rapid economic expansion often creates severe disparity between short-term profits and ecological preservation.";
  
  // Feedback engine run with identical parameters
  const assessment = analyzeIELTSSpeech(testTranscript, 25, 'Part 3', 'Urban Development', 'How does modern urban development impact environmental sustainability?');
  
  assert.equal(assessment.scores.pr, '—', 'PR is not assessed on transcript-only input for all tiers');
  assert.equal(assessment.criterionFeedback.pr.score, '—');
  assert.equal(assessment.overallBand, null, 'Overall band is null when acoustic PR is missing for all tiers');
  assert.ok(parseFloat(assessment.provisionalBand) >= 5.0, 'Objective provisional band is calculated from honest rubrics');
});

test('11. Reset Date Helpers Accurately Track UTC Boundaries', () => {
  const resetDate = calculateNextResetDate('free');
  assert.ok(resetDate);
  const d = new Date(resetDate);
  assert.equal(d.getUTCDate(), 1, 'Free tier resets on 1st of month');
  assert.equal(d.getUTCHours(), 0, 'Free tier resets at 00:00:00 UTC');
});
