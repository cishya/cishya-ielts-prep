/**
 * tests/stage4_writing_module.test.js
 *
 * Stage 4 Verification Suite: IELTS Academic Writing Module
 *
 * Comprehensive tests verifying:
 * 1. Official IELTS band rounding (snapToIELTSBand): .25 and .75 upward tie-breaking
 * 2. Official IELTS Combined Writing weighting formula: (Task 1 + 2 * Task 2) / 3
 * 3. Rule-based evaluation for Task 1 (TA) and Task 2 (TR) with distinct criteria
 * 4. Word count thresholds (150 / 250) and underlength penalty behavior
 * 5. Cohesion, lexical resource (TTR), and grammatical structure analysis
 * 6. Content bank integrity (Task 1 drill, Task 2 drill, and 60-minute Full Mock)
 * 7. Key and rubric leakage prevention via sanitizeContentSetForLearner
 * 8. End-to-end attemptStore session: start -> autosave -> submit -> result envelope
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  snapToIELTSBand,
  calculateCombinedWritingBand,
  evaluateWritingTaskRuleBased,
  evaluateWritingAttempt,
} from '../backend/services/writingEvaluator.js';

import {
  getContentSet,
  listContentSets,
  loadContentRegistry,
} from '../backend/services/contentRegistry.js';

import {
  sanitizeContentSetForLearner,
} from '../backend/models/sharedSchema.js';

import {
  startAttemptSession,
  autosaveAttemptSession,
  submitAttemptSession,
  getAttemptSession,
} from '../backend/services/attemptStore.js';

test('Stage 4 - 1. Official IELTS Band Rounding (snapToIELTSBand)', () => {
  assert.equal(snapToIELTSBand(6.0), 6.0);
  assert.equal(snapToIELTSBand(6.12), 6.0);
  assert.equal(snapToIELTSBand(6.25), 6.5, '0.25 should snap up to 6.5');
  assert.equal(snapToIELTSBand(6.375), 6.5);
  assert.equal(snapToIELTSBand(6.75), 7.0, '0.75 should snap up to 7.0');
  assert.equal(snapToIELTSBand(6.875), 7.0);
  assert.equal(snapToIELTSBand(8.8), 9.0);
  assert.equal(snapToIELTSBand(9.5), 9.0, 'Clamped to 9.0 max');
  assert.equal(snapToIELTSBand(0.5), 1.0, 'Clamped to 1.0 min');
  assert.equal(snapToIELTSBand(null), null);
});

test('Stage 4 - 2. Official IELTS Combined Writing 1:2 Weighting Formula', () => {
  // Case A: Task 1 = 6.0, Task 2 = 7.0 -> (6 + 2*7)/3 = 20/3 = 6.666... -> snaps to 6.5
  const resA = calculateCombinedWritingBand({ task1Mean: 6.0, task2Mean: 7.0 });
  assert.equal(resA.combinedRaw, 6.67);
  assert.equal(resA.combinedBand, 6.5);

  // Case B: Task 1 = 7.0, Task 2 = 6.5 -> (7 + 2*6.5)/3 = 20/3 = 6.666... -> snaps to 6.5
  const resB = calculateCombinedWritingBand({ task1Mean: 7.0, task2Mean: 6.5 });
  assert.equal(resB.combinedRaw, 6.67);
  assert.equal(resB.combinedBand, 6.5);

  // Case C: Task 1 = 6.5, Task 2 = 7.0 -> (6.5 + 2*7)/3 = 20.5/3 = 6.833... -> snaps to 7.0
  const resC = calculateCombinedWritingBand({ task1Mean: 6.5, task2Mean: 7.0 });
  assert.equal(resC.combinedRaw, 6.83);
  assert.equal(resC.combinedBand, 7.0);

  // Drill single-task returns null combined band to prevent misleading scores
  const resSingle = calculateCombinedWritingBand({ task1Mean: 6.5, task2Mean: null });
  assert.equal(resSingle.combinedRaw, null);
  assert.equal(resSingle.combinedBand, null);
  assert.ok(resSingle.statusNote.includes('Drill exercises show single-task estimates only'));
});

test('Stage 4 - 3. Rule-Based Evaluation: Underlength and Empty Submissions', () => {
  // Empty submission (< 10 words)
  const emptyRes = evaluateWritingTaskRuleBased({
    taskType: 'task1',
    prompt: 'Summarise the chart.',
    essayText: 'Just five short words here.',
  });

  assert.equal(emptyRes.assessmentStatus, 'insufficient_evidence');
  assert.equal(emptyRes.taskMean, null);
  assert.equal(emptyRes.bandEstimate, null);
  assert.ok(emptyRes.criteria.ta.note.includes('Insufficient text'));

  // Underlength Task 1 (80 words vs 150 min)
  const shortTask1 = `
    The chart illustrates the consumption of energy across several countries. 
    Oil was the highest in the beginning, while renewables remained low throughout the timeframe.
    In contrast, natural gas showed moderate figures. Furthermore, nuclear power was small.
    Overall, fossil fuels dominated the total share during both periods.
  `;
  const underlengthRes = evaluateWritingTaskRuleBased({
    taskType: 'task1',
    prompt: 'Summarise the chart.',
    essayText: shortTask1,
  });

  assert.equal(underlengthRes.isUnderlength, true);
  assert.ok(underlengthRes.wordCount < 150);
  assert.ok(underlengthRes.limitations.some((l) => l.includes('Underlength response')));
});

test('Stage 4 - 4. Distinct Task 1 (TA) vs Task 2 (TR) Criteria Structure', () => {
  const sampleTask1Text = `
    The provided table illustrates global primary energy consumption across several sources between 2012 and 2022.

    Overall, it is noticeable that fossil fuels, specifically oil, coal, and natural gas, constituted the overwhelming majority of energy consumption throughout both years, whereas renewable sources accounted for the smallest, albeit rapidly increasing, proportion.

    Looking at the traditional fuels in greater detail, oil remained the primary contributor, accounting for 33.5% in 2012 before experiencing a modest decline of 1.9 percentage points to 31.6% in 2022. Similarly, coal consumption witnessed a considerable downward trajectory, dropping from 29.9% to 26.7%, which represented the largest overall reduction among all categories. In contrast, natural gas exhibited minimal variation, registering a slight decrease from 23.9% to 23.5%.

    Turning to low-carbon alternatives, renewable energy demonstrated the most striking growth. Specifically, wind and solar power expanded substantially from 2.2% in 2012 to 7.5% in 2022, effectively more than tripling their relative contribution. Meanwhile, hydroelectric generation and nuclear energy displayed remarkable consistency, maintaining shares near 6.7% and 4.0% respectively over the ten-year period.
  `;

  const t1Eval = evaluateWritingTaskRuleBased({
    taskType: 'task1',
    prompt: 'Summarise the table.',
    essayText: sampleTask1Text,
  });

  // Task 1 must have 'ta' (Task Achievement), NOT 'tr'
  assert.ok(t1Eval.criteria.ta, 'Task 1 must assess Task Achievement (ta)');
  assert.equal(t1Eval.criteria.tr, undefined, 'Task 1 must not contain Task Response (tr)');
  assert.ok(t1Eval.criteria.cc, 'Task 1 must assess Coherence and Cohesion');
  assert.ok(t1Eval.criteria.lr, 'Task 1 must assess Lexical Resource');
  assert.ok(t1Eval.criteria.gra, 'Task 1 must assess Grammatical Range and Accuracy');

  // Overview was present in text
  assert.ok(t1Eval.criteria.ta.strengths.some((s) => s.includes('overview')));
  assert.ok(t1Eval.wordCount >= 150, `Word count should exceed 150 (got ${t1Eval.wordCount})`);
  assert.ok(t1Eval.bandEstimate >= 6.0);

  // Task 2 evaluation
  const sampleTask2Text = `
    In contemporary urban planning, the strategic allocation of government capital towards transportation infrastructure remains a profoundly contentious subject among economists, city planners, and ordinary citizens alike. While proponents of motorway expansion highlight industrial mobility and personal autonomy, I firmly believe that prioritizing high-speed rail and comprehensive public transit offers far greater environmental, societal, and long-term economic dividends for modern nations.

    On the one hand, supporters of vehicular highways argue that extensive road networks are indispensable for point-to-point commerce and regional logistics. Heavy freight haulage requires flexible routes connecting rural manufacturing facilities and agricultural hubs directly to metropolitan distribution centers. Furthermore, in sparsely populated suburban peripheries where population density remains relatively low, constructing fixed light rail infrastructure is often economically unfeasible, making personal vehicles the primary, and frequently the only viable, mode of daily travel for commuting workers.

    Nevertheless, the uncontrolled expansion of multi-lane motorways invariably induces greater traffic congestion, a widely documented economic phenomenon known as induced demand, while simultaneously accelerating catastrophic atmospheric degradation. In contrast, mass rapid transit systems provide unmatched passenger throughput while drastically mitigating greenhouse gas emissions and particulate pollution. For instance, electrified high-speed rail lines connecting major commercial corridors can eliminate the necessity for short-haul domestic flights and congested highway commutes, thereby yielding profound efficiency gains, lower urban carbon footprints, and dramatically safer transit environments for urban inhabitants.

    In conclusion, although maintaining baseline arterial highways is undeniably necessary for heavy freight distribution and rural connectivity, public expenditure should overwhelmingly prioritize electrified rail networks and high-density urban transit. This forward-looking approach ensures sustainable municipal growth while addressing urgent global ecological challenges.
  `;

  const t2Eval = evaluateWritingTaskRuleBased({
    taskType: 'task2',
    prompt: 'Discuss both views.',
    essayText: sampleTask2Text,
  });

  // Task 2 must have 'tr' (Task Response), NOT 'ta'
  assert.ok(t2Eval.criteria.tr, 'Task 2 must assess Task Response (tr)');
  assert.equal(t2Eval.criteria.ta, undefined, 'Task 2 must not contain Task Achievement (ta)');
  assert.ok(t2Eval.wordCount >= 250, `Word count should exceed 250 (got ${t2Eval.wordCount})`);
  assert.ok(t2Eval.criteria.tr.strengths.some((s) => s.includes('concluding position')));
  assert.ok(t2Eval.bandEstimate >= 6.5);
});

test('Stage 4 - 5. Content Bank Verification: Writing Content Sets', () => {
  loadContentRegistry();

  // 1. Task 1 Drill
  const t1Drill = getContentSet('writing_academic_drill_01_task1');
  assert.ok(t1Drill, 'writing_academic_drill_01_task1 must exist in registry');
  assert.equal(t1Drill.skill, 'writing');
  assert.equal(t1Drill.scope, 'drill');
  assert.equal(t1Drill.status, 'published');
  assert.equal(t1Drill.timingPolicy?.durationMinutes, 20);
  assert.ok(t1Drill.sections[0]?.questions[0]?.structuredData, 'Task 1 drill must include structured table data');
  assert.equal(t1Drill.sections[0]?.questions[0]?.structuredData?.columns?.length, 4);

  // 2. Task 2 Drill
  const t2Drill = getContentSet('writing_academic_drill_02_task2');
  assert.ok(t2Drill, 'writing_academic_drill_02_task2 must exist in registry');
  assert.equal(t2Drill.skill, 'writing');
  assert.equal(t2Drill.scope, 'drill');
  assert.equal(t2Drill.timingPolicy?.durationMinutes, 40);

  // 3. Full Mock Exam
  const fullMock = getContentSet('writing_academic_full_mock_01');
  assert.ok(fullMock, 'writing_academic_full_mock_01 must exist in registry');
  assert.equal(fullMock.skill, 'writing');
  assert.equal(fullMock.scope, 'full_test');
  assert.equal(fullMock.timingPolicy?.durationMinutes, 60);
  assert.equal(fullMock.sections.length, 2, 'Full mock must contain exactly 2 sections (Task 1 and Task 2)');
});

test('Stage 4 - 6. Rubric and Key Leakage Prevention (sanitizeContentSetForLearner)', () => {
  const fullMock = getContentSet('writing_academic_full_mock_01');
  assert.ok(fullMock);

  const sanitized = sanitizeContentSetForLearner(fullMock);
  assert.equal(sanitized.id, fullMock.id);

  // Ensure private rubric and key features are stripped
  for (const sec of sanitized.sections) {
    for (const q of sec.questions) {
      assert.equal(q.privateGradingData, undefined, 'privateGradingData must never be sent to learner');
    }
  }
});

test('Stage 4 - 7. End-to-End Attempt Lifecycle with Writing Evaluation', async () => {
  const owner = `test_writer_${Date.now()}`;
  const contentSetId = 'writing_academic_full_mock_01';

  // 1. Start Attempt
  const startRes = await startAttemptSession({
    owner,
    skill: 'writing',
    contentSetId,
    mode: 'timed_mock',
  });

  assert.equal(startRes.success, true);
  const attemptId = startRes.attempt.attemptId;
  assert.ok(attemptId);
  assert.equal(startRes.attempt.status, 'in_progress');
  assert.ok(startRes.attempt.deadlineTimestamp > Date.now());

  // 2. Autosave essays
  const essayPayload = {
    task1Text: `
      The provided table illustrates global primary energy consumption between 2012 and 2022.
      Overall, fossil fuels, specifically oil and natural gas, constituted the primary sources across both years.
      Renewable sources exhibited significant upward momentum, expanding from 2.2% to 7.5%.
      In contrast, coal experienced a noticeable decline.
      In summary, while traditional energy remains prevalent, green energy is progressively expanding its global footprint.
    `,
    task2Text: `
      In modern urban planning, the allocation of capital towards transit networks remains pivotal.
      While proponents of highway expansion emphasize flexible freight transport, I believe that mass transit produces superior socioeconomic outcomes.
      On the one hand, highways accommodate commercial trucking and suburban commuters where rail is unfeasible.
      On the other hand, heavy rail mitigates road congestion and eliminates substantial carbon emissions.
      In conclusion, governments should prioritize sustainable mass transit over motorway widening.
    `,
  };

  const saveRes = await autosaveAttemptSession({
    attemptId,
    owner,
    autosaveVersion: 2,
    essayRevision: essayPayload,
  });

  assert.equal(saveRes.success, true);

  // 3. Submit Attempt
  const submitRes = await submitAttemptSession({
    attemptId,
    owner,
    finalEssayRevision: essayPayload,
  });

  assert.equal(submitRes.success, true);
  assert.ok(submitRes.result, 'Submit must produce an authoritative Result envelope');
  assert.equal(submitRes.result.skill, 'writing');
  assert.equal(submitRes.result.scoreType, 'writing_band');
  assert.ok(submitRes.result.bandEstimate !== null, 'Should produce an estimated band score');

  // Verify criterionEstimates
  const estimates = submitRes.result.criterionEstimates;
  assert.ok(estimates.task1, 'Must include Task 1 evaluation');
  assert.ok(estimates.task2, 'Must include Task 2 evaluation');
  assert.ok(estimates.task1.criteria.ta, 'Task 1 must have Task Achievement (ta)');
  assert.ok(estimates.task2.criteria.tr, 'Task 2 must have Task Response (tr)');

  // Verify audit trail & limitations
  assert.ok(Array.isArray(submitRes.result.limitations));
  assert.ok(submitRes.result.limitations.some((l) => l.includes('1:2 task weighting')));

  // Verify attempt status is updated to completed
  const storedRes = getAttemptSession(attemptId, owner);
  assert.equal(storedRes.success, true);
  assert.equal(storedRes.attempt.status, 'completed');
});
