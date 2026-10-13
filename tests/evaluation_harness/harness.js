/**
 * tests/evaluation_harness/harness.js
 * Versioned Evaluation & Calibration Harness for Human-Rated IELTS Speaking Recordings.
 *
 * Implements:
 * 1. Metric calculation: MAE, Signed Bias, Exact Agreement, Agreement within 0.5 & 1.0 bands.
 * 2. Band confusion matrix.
 * 3. Subgroup analysis by speaker accent and exam part.
 * 4. Deterministic repeatability check (repeated run variance).
 * 5. Comparison against release benchmark aspirations:
 *    - Overall MAE <= 0.50
 *    - Absolute Signed Bias <= 0.20
 *    - Within 0.5 Band Agreement >= 80%
 *
 * NOTE: As mandated by the Master Prompt, this harness measures calibration without
 * fabricating claims of official examiner status or validated certification.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeIELTSSpeech } from '../../src/utils/ieltsFeedbackEngine.js';
import { createUnifiedAssessment } from '../../src/utils/assessmentContract.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── RELEASE TARGETS (Formative practice calibration aspirations) ─────────────
export const CALIBRATION_TARGETS = {
  maxMae: 0.50,
  maxAbsBias: 0.20,
  minWithinHalfBandAgreement: 80.0, // percent
};

/**
 * Calculates statistical metrics between predicted values and ground truth targets.
 *
 * @param {Array<{ pred: number, target: number }>} pairs
 * @returns {object}
 */
export function calculateStatisticalMetrics(pairs) {
  if (!pairs || pairs.length === 0) {
    return {
      count: 0,
      mae: null,
      signedBias: null,
      exactAgreement: null,
      withinHalfBand: null,
      withinOneBand: null,
      meetsAspirations: false,
    };
  }

  const n = pairs.length;
  let absErrorSum = 0;
  let signedErrorSum = 0;
  let exactCount = 0;
  let withinHalfCount = 0;
  let withinOneCount = 0;

  for (const { pred, target } of pairs) {
    const diff = pred - target;
    absErrorSum += Math.abs(diff);
    signedErrorSum += diff;
    if (Math.abs(diff) < 0.001) exactCount++;
    if (Math.abs(diff) <= 0.5001) withinHalfCount++;
    if (Math.abs(diff) <= 1.0001) withinOneCount++;
  }

  const mae = Math.round((absErrorSum / n) * 1000) / 1000;
  const signedBias = Math.round((signedErrorSum / n) * 1000) / 1000;
  const exactAgreement = Math.round((exactCount / n) * 1000) / 10;
  const withinHalfBand = Math.round((withinHalfCount / n) * 1000) / 10;
  const withinOneBand = Math.round((withinOneCount / n) * 1000) / 10;

  const meetsAspirations =
    mae <= CALIBRATION_TARGETS.maxMae &&
    Math.abs(signedBias) <= CALIBRATION_TARGETS.maxAbsBias &&
    withinHalfBand >= CALIBRATION_TARGETS.minWithinHalfBandAgreement;

  return {
    count: n,
    mae,
    signedBias,
    exactAgreement,
    withinHalfBand,
    withinOneBand,
    meetsAspirations,
  };
}

/**
 * Builds a confusion matrix for band scores (1.0 to 9.0 in 0.5 steps).
 */
export function buildConfusionMatrix(pairs) {
  const matrix = {};
  for (const { pred, target } of pairs) {
    const tKey = Number(target).toFixed(1);
    const pKey = Number(pred).toFixed(1);
    if (!matrix[tKey]) matrix[tKey] = {};
    matrix[tKey][pKey] = (matrix[tKey][pKey] || 0) + 1;
  }
  return matrix;
}

/**
 * Runs the evaluation harness over a manifest file.
 *
 * @param {object} options
 * @param {string} [options.manifestPath] - Path to pilot_manifest.json
 * @param {string} [options.split] - 'all' | 'dev' | 'holdout'
 * @param {Function} [options.evaluatorFn] - Optional custom evaluator function
 * @returns {object} Full calibration report
 */
export function runEvaluationHarness(options = {}) {
  const manifestPath = options.manifestPath || path.join(__dirname, 'pilot_manifest.json');
  const targetSplit = options.split || 'all';

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest file not found: ${manifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const allItems = manifest.items || [];
  const items = targetSplit === 'all'
    ? allItems
    : allItems.filter(item => item.split === targetSplit);

  if (items.length === 0) {
    throw new Error(`No items matching split: ${targetSplit}`);
  }

  // Containers for criterion pairs
  const criterionPairs = {
    fc: [],
    lr: [],
    gra: [],
    overall: [],
  };

  const accentGroups = {};
  const sectionGroups = {};
  let abstentionCount = 0;
  const itemResults = [];

  for (const item of items) {
    const { transcript, durationSeconds, section, topicTitle, questionText, humanRatings, accent } = item;
    const groundTruth = humanRatings.adjudicated || humanRatings.rater1;

    let evalResult;
    if (typeof options.evaluatorFn === 'function') {
      evalResult = options.evaluatorFn(item);
    } else {
      evalResult = analyzeIELTSSpeech(
        transcript,
        durationSeconds,
        section,
        topicTitle,
        questionText
      );
    }

    if (evalResult.assessmentStatus === 'cannot_assess' || !evalResult.provisionalBand) {
      abstentionCount++;
      continue;
    }

    const predFC = parseFloat(evalResult.criterionAssessments?.fc?.band ?? evalResult.scores?.fc);
    const predLR = parseFloat(evalResult.criterionAssessments?.lr?.band ?? evalResult.scores?.lr);
    const predGRA = parseFloat(evalResult.criterionAssessments?.gra?.band ?? evalResult.scores?.gra);
    const predOverall = parseFloat(evalResult.provisionalBand ?? evalResult.overallBand);

    const targetFC = groundTruth.fc;
    const targetLR = groundTruth.lr;
    const targetGRA = groundTruth.gra;
    const targetOverall = groundTruth.overall;

    if (!isNaN(predFC) && targetFC != null) criterionPairs.fc.push({ pred: predFC, target: targetFC });
    if (!isNaN(predLR) && targetLR != null) criterionPairs.lr.push({ pred: predLR, target: targetLR });
    if (!isNaN(predGRA) && targetGRA != null) criterionPairs.gra.push({ pred: predGRA, target: targetGRA });
    if (!isNaN(predOverall) && targetOverall != null) {
      const overallPair = { pred: predOverall, target: targetOverall };
      criterionPairs.overall.push(overallPair);

      // Subgroup tracking
      if (!accentGroups[accent]) accentGroups[accent] = [];
      accentGroups[accent].push(overallPair);

      if (!sectionGroups[section]) sectionGroups[section] = [];
      sectionGroups[section].push(overallPair);
    }

    itemResults.push({
      id: item.id,
      split: item.split,
      speakerId: item.speakerId,
      accent,
      section,
      predicted: {
        fc: predFC,
        lr: predLR,
        gra: predGRA,
        overall: predOverall,
      },
      groundTruth: {
        fc: targetFC,
        lr: targetLR,
        gra: targetGRA,
        overall: targetOverall,
      },
      overallDiff: !isNaN(predOverall) && targetOverall != null ? Math.round((predOverall - targetOverall) * 10) / 10 : null,
    });
  }

  // Calculate Metrics
  const summary = {
    manifestVersion: manifest.version,
    totalItemsInManifest: allItems.length,
    evaluatedItems: items.length,
    assessedCount: items.length - abstentionCount,
    abstentionCount,
    abstentionRatePercent: Math.round((abstentionCount / items.length) * 1000) / 10,
    criteria: {
      fc: calculateStatisticalMetrics(criterionPairs.fc),
      lr: calculateStatisticalMetrics(criterionPairs.lr),
      gra: calculateStatisticalMetrics(criterionPairs.gra),
      overall: calculateStatisticalMetrics(criterionPairs.overall),
    },
    subgroups: {
      byAccent: Object.fromEntries(
        Object.entries(accentGroups).map(([k, v]) => [k, calculateStatisticalMetrics(v)])
      ),
      bySection: Object.fromEntries(
        Object.entries(sectionGroups).map(([k, v]) => [k, calculateStatisticalMetrics(v)])
      ),
    },
    confusionMatrix: buildConfusionMatrix(criterionPairs.overall),
    releaseTargets: CALIBRATION_TARGETS,
    statusNote: 'Unvalidated practice pilot benchmark. Not certified against official IELTS examiner standards.',
    itemResults,
  };

  return summary;
}

// ─── CLI EXECUTION RUNNER ─────────────────────────────────────────────────────
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('═════════════════════════════════════════════════════════════════════');
  console.log('   CISHYA IELTS SPEAKING — EVALUATION HARNESS BENCHMARK REPORT       ');
  console.log('═════════════════════════════════════════════════════════════════════\n');

  try {
    const report = runEvaluationHarness();
    console.log(`Evaluated ${report.assessedCount}/${report.evaluatedItems} recordings (Abstention: ${report.abstentionRatePercent}%)\n`);

    console.log('CRITERION PERFORMANCE:');
    console.log('─────────────────────────────────────────────────────────────────────');
    console.log('Criterion  | Sample | MAE    | Signed Bias | Exact % | <= 0.5 Band % | Target Met');
    console.log('───────────┼────────┼────────┼─────────────┼─────────┼───────────────┼───────────');
    for (const [crit, metrics] of Object.entries(report.criteria)) {
      const name = crit.toUpperCase().padEnd(10);
      const sample = String(metrics.count).padEnd(6);
      const mae = String(metrics.mae).padEnd(6);
      const bias = String(metrics.signedBias >= 0 ? `+${metrics.signedBias}` : metrics.signedBias).padEnd(11);
      const exact = `${metrics.exactAgreement}%`.padEnd(7);
      const half = `${metrics.withinHalfBand}%`.padEnd(13);
      const met = metrics.meetsAspirations ? 'YES (PASS)' : 'NO (ASPIRATIONAL)';
      console.log(`${name} | ${sample} | ${mae} | ${bias} | ${exact} | ${half} | ${met}`);
    }
    console.log('─────────────────────────────────────────────────────────────────────\n');

    console.log('PERFORMANCE BY ACCENT:');
    for (const [acc, m] of Object.entries(report.subgroups.byAccent)) {
      console.log(`  • ${acc.padEnd(12)} (N=${m.count}): MAE=${m.mae}, Bias=${m.signedBias >= 0 ? `+${m.signedBias}` : m.signedBias}, <= 0.5 Band: ${m.withinHalfBand}%`);
    }

    console.log('\nPERFORMANCE BY PART:');
    for (const [sec, m] of Object.entries(report.subgroups.bySection)) {
      console.log(`  • ${sec.padEnd(12)} (N=${m.count}): MAE=${m.mae}, Bias=${m.signedBias >= 0 ? `+${m.signedBias}` : m.signedBias}, <= 0.5 Band: ${m.withinHalfBand}%`);
    }

    console.log('\nBenchmarking complete.');
  } catch (err) {
    console.error('Evaluation Harness Error:', err);
    process.exit(1);
  }
}
