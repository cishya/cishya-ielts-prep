/**
 * tests/stage5_cross_skill_intelligence.test.js
 *
 * Stage 5 Verification Suite: Cross-Skill Diagnostic Intelligence & Unified Study Plan
 *
 * Comprehensive tests verifying:
 * 1. Verified LearningObservations extraction from Result envelopes across 4 skills:
 *    - Reading question-family error clustering (matching_headings, true_false_not_given)
 *    - Listening error tracking with sample-size awareness
 *    - Writing structural weaknesses (missing overview, underlength penalties)
 *    - Speaking criterion limitations (fluency, grammar)
 * 2. Conservative hypothesis labeling:
 *    - Small sample sizes (< 4 items) or listening lapses labeled hypothesisOnly: true
 * 3. Prioritized action recommendations (generatePrioritizedActionPlan):
 *    - Exactly max 3 actions
 *    - Every recommendation maps strictly to a published ContentSet in the registry
 *    - Localization support (English and Uzbek)
 * 4. Full 4-Skill Mock Exam Bundle calculation (calculateFullMockBundleScore):
 *    - Official IELTS quarter-band rounding conventions (.25 -> .5, .75 -> 1.0)
 *    - Arithmetic mean across all 4 skills
 *    - Rejection of incomplete mock bundles (missing skills return overallBand: null)
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  aggregateCrossSkillObservations,
  generatePrioritizedActionPlan,
  calculateFullMockBundleScore,
} from '../backend/services/crossSkillIntelligence.js';

import {
  loadContentRegistry,
  listContentSets,
} from '../backend/services/contentRegistry.js';

// Pre-load content registry
loadContentRegistry();

test('Stage 5 - 1. Reading & Listening LearningObservations with Hypothesis Guard', () => {
  // Case A: Reading with sufficient sample size (5 items, 3 errors in matching_headings)
  const mockReadingResult = {
    skill: 'reading',
    itemResults: [
      { questionId: 'R1', type: 'matching_headings', isCorrect: false },
      { questionId: 'R2', type: 'matching_headings', isCorrect: false },
      { questionId: 'R3', type: 'matching_headings', isCorrect: false },
      { questionId: 'R4', type: 'matching_headings', isCorrect: true },
      { questionId: 'R5', type: 'matching_headings', isCorrect: true },
    ],
  };

  const obsA = aggregateCrossSkillObservations([mockReadingResult]);
  assert.equal(obsA.length, 1);
  assert.equal(obsA[0].skill, 'reading');
  assert.equal(obsA[0].questionFamily, 'matching_headings');
  assert.equal(obsA[0].errorCount, 3);
  assert.equal(obsA[0].errorRate, 60);
  assert.equal(obsA[0].hypothesisOnly, false, 'Sample size >= 4 is a verified pattern');

  // Case B: Small sample size (2 items, 2 errors in true_false_not_given)
  const mockSmallReading = {
    skill: 'reading',
    itemResults: [
      { questionId: 'TF1', type: 'true_false_not_given', isCorrect: false },
      { questionId: 'TF2', type: 'true_false_not_given', isCorrect: false },
    ],
  };

  const obsB = aggregateCrossSkillObservations([mockSmallReading]);
  assert.equal(obsB.length, 1);
  assert.equal(obsB[0].hypothesisOnly, true, 'Small sample (< 4) must be labeled as hypothesis only');

  // Case C: Listening errors are initially labeled as hypothesis
  const mockListening = {
    skill: 'listening',
    itemResults: [
      { questionId: 'L1', type: 'note_completion', isCorrect: false },
      { questionId: 'L2', type: 'note_completion', isCorrect: false },
      { questionId: 'L3', type: 'note_completion', isCorrect: true },
      { questionId: 'L4', type: 'note_completion', isCorrect: true },
    ],
  };

  const obsC = aggregateCrossSkillObservations([mockListening]);
  assert.equal(obsC.length, 1);
  assert.equal(obsC[0].skill, 'listening');
  assert.equal(obsC[0].hypothesisOnly, true, 'Listening lapse cause must be treated as hypothesis');
});

test('Stage 5 - 2. Writing & Speaking Observations from Assessment Envelopes', () => {
  const mockWritingResult = {
    skill: 'writing',
    reviewPayload: {
      writingEvaluation: {
        task1Result: {
          wordCount: 120,
          isUnderlength: true,
          criteria: {
            ta: {
              limitations: ['Lacks an explicit overview paragraph summarizing main trends.'],
            },
          },
        },
        task2Result: {
          wordCount: 260,
          isUnderlength: false,
          criteria: {
            tr: {
              limitations: ['Conclusion is brief or missing, leaving the final position underdeveloped.'],
            },
          },
        },
      },
    },
  };

  const mockSpeakingResult = {
    skill: 'speaking',
    criterionEstimates: {
      fc: 5.5,
      lr: 7.0,
      gra: 5.5,
      pr: null,
    },
  };

  const obs = aggregateCrossSkillObservations([mockWritingResult, mockSpeakingResult]);

  // Should detect:
  // 1. Task 1 overview missing
  // 2. Task 1 underlength
  // 3. Task 2 conclusion missing
  // 4. Speaking FC weakness
  // 5. Speaking GRA weakness
  assert.ok(obs.some((o) => o.skill === 'writing' && o.focusArea === 'overview_synthesis'));
  assert.ok(obs.some((o) => o.skill === 'writing' && o.focusArea === 'word_count_compliance'));
  assert.ok(obs.some((o) => o.skill === 'writing' && o.focusArea === 'position_development'));
  assert.ok(obs.some((o) => o.skill === 'speaking' && o.criterion === 'fc'));
  assert.ok(obs.some((o) => o.skill === 'speaking' && o.criterion === 'gra'));
});

test('Stage 5 - 3. Prioritized Action Plan Points Strictly to Published Content', () => {
  const publishedSets = listContentSets({ status: 'published' });
  const publishedIds = new Set(publishedSets.map((s) => s.id));

  const sampleObs = [
    {
      id: 'obs_1',
      skill: 'reading',
      questionFamily: 'matching_headings',
      observedEvidence: 'Missed 3 matching headings questions.',
      errorRate: 60,
      hypothesisOnly: false,
    },
    {
      id: 'obs_2',
      skill: 'listening',
      questionFamily: 'note_completion',
      observedEvidence: 'Missed 2 number and spelling questions.',
      errorRate: 50,
      hypothesisOnly: true,
    },
    {
      id: 'obs_3',
      skill: 'writing',
      taskType: 'task1',
      observedEvidence: 'Lacks an explicit overview paragraph in Task 1.',
      hypothesisOnly: false,
    },
    {
      id: 'obs_4',
      skill: 'speaking',
      criterion: 'fc',
      observedEvidence: 'Hesitation observed during Part 2 response.',
      hypothesisOnly: false,
    },
  ];

  const planEn = generatePrioritizedActionPlan({ observations: sampleObs, locale: 'en' });

  // Up to 3 actions
  assert.ok(planEn.length <= 3, 'Must return at most 3 prioritized actions');
  assert.equal(planEn.length, 3);

  // Every action must reference an actual published ContentSet ID
  for (const action of planEn) {
    assert.ok(
      publishedIds.has(action.targetContentSetId),
      `Action ${action.id} must point to a published content set (got ${action.targetContentSetId})`
    );
    assert.ok(action.navTarget?.tab, 'Action must have a navigation tab target');
  }

  // Test Uzbek localization
  const planUz = generatePrioritizedActionPlan({ observations: sampleObs, locale: 'uz' });
  assert.equal(planUz.length, 3);
  assert.ok(planUz.some((a) => a.title.includes('mashqi') || a.reason.includes('aniqlangan')));
});

test('Stage 5 - 4. Full 4-Skill Mock Exam Bundle Calculation & Official Rounding', () => {
  // Case A: L=8.0, R=7.5, W=7.0, S=7.0 -> mean = 29.5 / 4 = 7.375 -> snaps to 7.5
  const resA = calculateFullMockBundleScore({
    listeningResult: { bandEstimate: 8.0 },
    readingResult: { bandEstimate: 7.5 },
    writingResult: { bandEstimate: 7.0 },
    speakingResult: { bandEstimate: 7.0 },
  });
  assert.equal(resA.isComplete, true);
  assert.equal(resA.overallRaw, 7.38);
  assert.equal(resA.overallBand, 7.5);

  // Case B: Quarter-band tie upward rounding (.75 -> 1.0)
  // L=7.0, R=7.0, W=6.5, S=6.5 -> mean = 27 / 4 = 6.75 -> snaps UP to 7.0!
  const resB = calculateFullMockBundleScore({
    listeningResult: { bandEstimate: 7.0 },
    readingResult: { bandEstimate: 7.0 },
    writingResult: { bandEstimate: 6.5 },
    speakingResult: { bandEstimate: 6.5 },
  });
  assert.equal(resB.isComplete, true);
  assert.equal(resB.overallRaw, 6.75);
  assert.equal(resB.overallBand, 7.0, '0.75 fractional must snap up to 7.0');

  // Case C: Quarter-band tie upward rounding (.25 -> .5)
  // L=6.0, R=6.5, W=6.5, S=6.0 -> mean = 25 / 4 = 6.25 -> snaps UP to 6.5!
  const resC = calculateFullMockBundleScore({
    listeningResult: { bandEstimate: 6.0 },
    readingResult: { bandEstimate: 6.5 },
    writingResult: { bandEstimate: 6.5 },
    speakingResult: { bandEstimate: 6.0 },
  });
  assert.equal(resC.isComplete, true);
  assert.equal(resC.overallRaw, 6.25);
  assert.equal(resC.overallBand, 6.5, '0.25 fractional must snap up to 6.5');

  // Case D: Clean half-band: L=6.5, R=6.5, W=6.5, S=6.5 -> 6.5
  const resD = calculateFullMockBundleScore({
    listeningResult: { bandEstimate: 6.5 },
    readingResult: { bandEstimate: 6.5 },
    writingResult: { bandEstimate: 6.5 },
    speakingResult: { bandEstimate: 6.5 },
  });
  assert.equal(resD.isComplete, true);
  assert.equal(resD.overallBand, 6.5);
});

test('Stage 5 - 5. Incomplete Mock Bundle Rejection (No Artificial Score Fabrication)', () => {
  // Missing Speaking
  const incompleteSpeaking = calculateFullMockBundleScore({
    listeningResult: { bandEstimate: 7.5 },
    readingResult: { bandEstimate: 7.0 },
    writingResult: { bandEstimate: 6.5 },
    speakingResult: null,
  });

  assert.equal(incompleteSpeaking.isComplete, false);
  assert.equal(incompleteSpeaking.overallBand, null, 'Must never fabricate overall band if speaking is missing');
  assert.deepEqual(incompleteSpeaking.missingSkills, ['speaking']);
  assert.ok(incompleteSpeaking.statusNote.includes('requires all 4 skills'));

  // Missing Listening and Writing
  const incompleteMultiple = calculateFullMockBundleScore({
    listeningResult: null,
    readingResult: { bandEstimate: 7.0 },
    writingResult: null,
    speakingResult: { bandEstimate: 7.0 },
  });

  assert.equal(incompleteMultiple.isComplete, false);
  assert.equal(incompleteMultiple.overallBand, null);
  assert.deepEqual(incompleteMultiple.missingSkills, ['listening', 'writing']);
});
