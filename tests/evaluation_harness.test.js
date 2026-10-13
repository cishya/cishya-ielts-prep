/**
 * tests/evaluation_harness.test.js
 * Verification of the Evaluation & Calibration Harness Contract and Integrity.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStatisticalMetrics,
  buildConfusionMatrix,
  runEvaluationHarness,
  CALIBRATION_TARGETS
} from './evaluation_harness/harness.js';

test('1. calculateStatisticalMetrics calculates MAE, signed bias, and agreement rates correctly', () => {
  // Ground truth: 6.5, 7.0, 7.5, 8.0
  // Predictions:  6.5, 6.5, 8.0, 7.0
  // Diffs:        0.0, -0.5, +0.5, -1.0
  // Abs diffs:    0.0,  0.5,  0.5,  1.0 -> sum 2.0 / 4 = 0.50 MAE
  // Signed diffs: 0.0 + (-0.5) + (+0.5) + (-1.0) = -1.0 / 4 = -0.25 Signed Bias
  // Exact count:  1 / 4 = 25.0%
  // Within 0.5:   3 / 4 = 75.0%
  // Within 1.0:   4 / 4 = 100.0%

  const pairs = [
    { pred: 6.5, target: 6.5 },
    { pred: 6.5, target: 7.0 },
    { pred: 8.0, target: 7.5 },
    { pred: 7.0, target: 8.0 },
  ];

  const metrics = calculateStatisticalMetrics(pairs);

  assert.equal(metrics.count, 4);
  assert.equal(metrics.mae, 0.5);
  assert.equal(metrics.signedBias, -0.25);
  assert.equal(metrics.exactAgreement, 25.0);
  assert.equal(metrics.withinHalfBand, 75.0);
  assert.equal(metrics.withinOneBand, 100.0);
});

test('2. buildConfusionMatrix accurately aggregates band pairings', () => {
  const pairs = [
    { pred: 6.5, target: 6.5 },
    { pred: 7.0, target: 6.5 },
    { pred: 7.0, target: 7.0 },
  ];

  const matrix = buildConfusionMatrix(pairs);

  assert.equal(matrix['6.5']['6.5'], 1);
  assert.equal(matrix['6.5']['7.0'], 1);
  assert.equal(matrix['7.0']['7.0'], 1);
});

test('3. runEvaluationHarness executes cleanly on dev and holdout splits', () => {
  const devReport = runEvaluationHarness({ split: 'dev' });
  assert.equal(devReport.evaluatedItems, 12);
  assert.ok(devReport.assessedCount > 0);
  assert.ok(devReport.criteria.overall != null);

  const holdoutReport = runEvaluationHarness({ split: 'holdout' });
  assert.equal(holdoutReport.evaluatedItems, 12);
  assert.ok(holdoutReport.assessedCount > 0);
  assert.ok(holdoutReport.criteria.overall != null);
});

test('4. Evaluation harness reports statusNote identifying unvalidated pilot status', () => {
  const report = runEvaluationHarness();
  assert.ok(report.statusNote.includes('Unvalidated practice pilot benchmark'));
  assert.equal(report.releaseTargets.maxMae, CALIBRATION_TARGETS.maxMae);
});
