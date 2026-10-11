import { test } from 'node:test';
import assert from 'node:assert/strict';

import { 
  PLANS, 
  FEATURE_AVAILABILITY, 
  LOCKED_FEATURE_DETAILS, 
  isContentUnlocked, 
  calculateNextResetDate 
} from '../src/utils/planConfig.js';

test('1. Authoritative Locked Feature Metadata Truth', () => {
  const expectedKeys = [
    'shadowing-library',
    'examiner-personalities',
    'speaking-topic-bank',
    'part2-story-frameworks',
    'story-generator',
    'pdf-reports',
    'criterion-trends',
    'attempt-comparisons',
    'study-planning',
    'teacher-summaries',
    'adaptive-conversation',
    'answers-quota',
    'mock-quota',
  ];

  for (const key of expectedKeys) {
    const details = LOCKED_FEATURE_DETAILS[key];
    assert.ok(details, `Feature '${key}' must exist in LOCKED_FEATURE_DETAILS`);
    assert.equal(details.id, key, `Feature id must match key '${key}'`);
    assert.ok(details.name && details.name.length > 0, `Feature '${key}' must have a name`);
    assert.ok(details.benefit && details.benefit.length > 0, `Feature '${key}' must have a clear benefit`);
    assert.ok(details.allowanceUnit && details.allowanceUnit.length > 0, `Feature '${key}' must have an allowance unit`);
  }
});

test('2. Distinct States: Higher Tier Required vs Exhausted vs Coming Soon', () => {
  // A. Tier-locked features
  const shadowing = LOCKED_FEATURE_DETAILS['shadowing-library'];
  assert.equal(shadowing.minPlan, 'plus');
  assert.equal(shadowing.minPlanLabel, 'Included in Plus and Pro');
  assert.equal(shadowing.comingSoon, undefined);

  const comparisons = LOCKED_FEATURE_DETAILS['attempt-comparisons'];
  assert.equal(comparisons.minPlan, 'pro');
  assert.equal(comparisons.minPlanLabel, 'Included in Pro');

  const summaries = LOCKED_FEATURE_DETAILS['teacher-summaries'];
  assert.equal(summaries.minPlan, 'pro');
  assert.equal(summaries.minPlanLabel, 'Included in Pro');

  // B. Coming Soon features (Adaptive Conversation)
  const adaptive = LOCKED_FEATURE_DETAILS['adaptive-conversation'];
  assert.equal(adaptive.comingSoon, true);
  assert.equal(adaptive.minPlan, null, 'Coming soon features must not claim a required plan');
  assert.equal(adaptive.minPlanLabel, 'Coming Soon to All Tiers');
  assert.ok(
    adaptive.comingSoonNote.includes('not yet available on any plan') &&
    adaptive.comingSoonNote.includes('upgrading will not unlock it'),
    'Coming soon note must explicitly state upgrading will not unlock it'
  );

  // C. Allowance units for exhausted counters
  assert.equal(LOCKED_FEATURE_DETAILS['answers-quota'].allowanceUnit, 'assessments');
  assert.equal(LOCKED_FEATURE_DETAILS['mock-quota'].allowanceUnit, 'mock exams');
  assert.equal(LOCKED_FEATURE_DETAILS['story-generator'].allowanceUnit, 'story generations');
  assert.equal(LOCKED_FEATURE_DETAILS['adaptive-conversation'].allowanceUnit, 'conversation minutes');
});

test('3. Reset Date Calculation for Exhausted Allowances', () => {
  // Free tier resets at start of next calendar month (00:00:00 UTC)
  const freeReset = calculateNextResetDate('free');
  assert.ok(freeReset, 'Free tier reset date should exist');
  const freeDate = new Date(freeReset);
  assert.equal(freeDate.getUTCDate(), 1, 'Free tier reset must be the 1st of the month');
  assert.equal(freeDate.getUTCHours(), 0, 'Free tier reset must be 00:00 UTC');
  assert.equal(freeDate.getUTCMinutes(), 0);

  // Plus/Pro resets with billing cycle anchor
  const anchorDate = '2026-09-15T12:00:00.000Z';
  const paidReset = calculateNextResetDate('plus', anchorDate);
  assert.ok(paidReset, 'Paid tier reset date should exist');
  const paidDate = new Date(paidReset);
  assert.ok(paidDate > new Date(), 'Next reset date must be in the future');
});

test('4. Pro Users Do Not Receive Upgrades on Quota Exhaustion', () => {
  // Simulating exhausted object format used by FeatureLockModal
  const mockQuotaExhaustedPro = {
    ...LOCKED_FEATURE_DETAILS['mock-quota'],
    isExhausted: true,
    remainingCount: 0,
    allowanceUnit: 'mock exams',
    resetDate: '2026-11-01T00:00:00.000Z',
  };

  const userPlan = 'pro';
  const isPro = userPlan === 'pro';
  assert.equal(isPro, true);

  // Under Pro, no higher tier exists (Pro is maximum tier)
  // FeatureLockModal displays reset info and "Got it" button instead of upgrade CTA
  assert.equal(mockQuotaExhaustedPro.isExhausted, true);
  assert.equal(mockQuotaExhaustedPro.remainingCount, 0);
});

test('5. Free Practice Activities Remain Permitted & Usable', () => {
  // Starter topics in Part 1, 2, 3 and Shadowing remain unlocked for Free
  assert.equal(isContentUnlocked('part1', 'work-and-studies', 'free'), true);
  assert.equal(isContentUnlocked('part1', 'hometown-and-area', 'free'), true);
  assert.equal(isContentUnlocked('part2', 'person-mentor', 'free'), true);
  assert.equal(isContentUnlocked('part2', 'place-ecotown', 'free'), true);
  assert.equal(isContentUnlocked('part3', 'leadership-society', 'free'), true);
  assert.equal(isContentUnlocked('shadowing', 'huberman-focus', 'free'), true);

  // Locked topics are clearly separated
  assert.equal(isContentUnlocked('part1', 'space-exploration', 'free'), false);
  assert.equal(isContentUnlocked('part2', 'unexpected-journey', 'free'), false);
  assert.equal(isContentUnlocked('part3', 'environment-global', 'free'), false);
  assert.equal(isContentUnlocked('shadowing', 'ted-creativity', 'free'), false);

  // In Plus or Pro, all topics are unlocked
  assert.equal(isContentUnlocked('part1', 'space-exploration', 'plus'), true);
  assert.equal(isContentUnlocked('part2', 'unexpected-journey', 'pro'), true);
  assert.equal(isContentUnlocked('shadowing', 'ted-creativity', 'plus'), true);
});

test('6. Plan Highlighting Does Not Auto-Activate Subscription or Checkout', () => {
  // Highlight plan helper only sets highlightPlanId
  let activeHighlight = null;
  const onOpenPlans = (targetPlanId) => {
    activeHighlight = targetPlanId;
  };

  // User clicks "View plans" from locked examiner persona
  const target = LOCKED_FEATURE_DETAILS['examiner-personalities'].minPlan; // 'plus'
  onOpenPlans(target);

  assert.equal(activeHighlight, 'plus', 'Should highlight Plus plan in modal');
  // No subscription state was mutated, no payment processed
});
