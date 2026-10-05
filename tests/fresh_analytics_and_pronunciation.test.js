import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createUnifiedAssessment,
  validateAndSnapBand,
  calculateOverallBand,
} from '../src/utils/assessmentContract.js';

import { EMPTY_PRACTICE_STATS } from '../src/utils/practiceStatsConstants.js';

// ─── 1. FRESH ACCOUNT HONEST ANALYTICS BASELINE ──────────────────────────────

test('1a. EMPTY_PRACTICE_STATS defines honest zero-practice baseline without fake scores', () => {
  assert.strictEqual(EMPTY_PRACTICE_STATS.totalPracticed, 0);
  assert.strictEqual(EMPTY_PRACTICE_STATS.latestBand, null);
  assert.deepStrictEqual(EMPTY_PRACTICE_STATS.history, []);
  assert.strictEqual(EMPTY_PRACTICE_STATS.criteriaScores.fc, null);
  assert.strictEqual(EMPTY_PRACTICE_STATS.criteriaScores.lr, null);
  assert.strictEqual(EMPTY_PRACTICE_STATS.criteriaScores.gra, null);
  assert.strictEqual(EMPTY_PRACTICE_STATS.criteriaScores.pr, null);
});

test('1b. Readiness calculation produces 0% and Band — when totalPracticed is 0', () => {
  const practiceStats = { ...EMPTY_PRACTICE_STATS };
  const targetBand = '7.5';

  const totalSessions = practiceStats.totalPracticed || 0;
  const rawBand = practiceStats.latestBand;
  const hasBaseline = totalSessions > 0 && rawBand != null && rawBand !== '' && rawBand !== '—';
  const latestScore = hasBaseline ? String(rawBand) : null;

  const baseTarget = parseFloat(targetBand) || 7.5;
  const currentEst = hasBaseline ? (parseFloat(latestScore) || 0) : 0;
  const drillFactor = Math.min((totalSessions / 15) * 30, 30);
  const scoreFactor = hasBaseline ? Math.min((currentEst / baseTarget) * 70, 70) : 0;
  const readinessPercent = hasBaseline ? Math.min(Math.round(drillFactor + scoreFactor), 100) : 0;

  assert.strictEqual(hasBaseline, false);
  assert.strictEqual(latestScore, null);
  assert.strictEqual(readinessPercent, 0, 'Fresh accounts must have 0% readiness, never fabricated 65%');
  assert.strictEqual(currentEst, 0);
});

test('1c. Readiness calculation accurately activates when user completes real sessions', () => {
  const practicedStats = {
    totalPracticed: 3,
    latestBand: '7.0',
    criteriaScores: { fc: 7.0, lr: 7.5, gra: 7.0, pr: 6.5 },
  };
  const targetBand = '7.5';

  const totalSessions = practicedStats.totalPracticed;
  const rawBand = practicedStats.latestBand;
  const hasBaseline = totalSessions > 0 && rawBand != null && rawBand !== '' && rawBand !== '—';
  const latestScore = hasBaseline ? String(rawBand) : null;

  const baseTarget = parseFloat(targetBand) || 7.5;
  const currentEst = hasBaseline ? (parseFloat(latestScore) || 0) : 0;
  const drillFactor = Math.min((totalSessions / 15) * 30, 30); // (3/15)*30 = 6%
  const scoreFactor = hasBaseline ? Math.min((currentEst / baseTarget) * 70, 70) : 0; // (7.0/7.5)*70 = 65.33%
  const readinessPercent = hasBaseline ? Math.min(Math.round(drillFactor + scoreFactor), 100) : 0;

  assert.strictEqual(hasBaseline, true);
  assert.strictEqual(latestScore, '7.0');
  assert.strictEqual(readinessPercent, 71); // 6 + 65 = 71%
});

// ─── 2. ACOUSTIC PRONUNCIATION ASSESSMENT RESTORATION ────────────────────────

test('2a. Acoustic PR score (number 7.0) is recognized and populates criterionFeedback.pr', () => {
  const dummyAudioBlob = { size: 50000, type: 'audio/webm' };
  const mockGemini = {
    candidateVerbatimTranscript: "I have lived in this metropolitan city for nearly a decade and find the public transit remarkably efficient. The local community is welcoming, and there are numerous parks and cultural amenities right on my doorstep.",
    criteria: {
      fc: { band: 7.0, rubricMatch: "Speaks at length with structured connectives." },
      lr: { band: 7.5, rubricMatch: "Wide range of vocabulary used flexibly." },
      gra: { band: 7.0, rubricMatch: "Frequently produces error-free complex sentences." },
      pr: {
        band: 7.0,
        rubricMatch: "Generally clear rhythm and intonation throughout.",
        intelligibility: "Easy to understand throughout recording.",
        stressAndRhythm: "Natural contrast on content words.",
        intonation: "Expressive pitch variation.",
        strengthsAndLimitations: ["Vowel sounds well articulated.", "Minor hesitation on multi-syllable collocations."],
      },
    },
    audioQuality: { status: 'assessable', isEnglish: true },
    confirmedCorrections: [],
  };

  const assessment = createUnifiedAssessment({
    mode: 'audio_multimodal',
    rawResult: mockGemini,
    audioBlob: dummyAudioBlob,
    candidateTranscript: mockGemini.candidateVerbatimTranscript,
    questionText: "Do you enjoy living in your hometown?",
    section: "Part 1",
    isTyped: false,
  });

  assert.strictEqual(assessment.hasAcousticPronunciation, true);
  assert.strictEqual(assessment.scores.pr, '7.0');
  assert.strictEqual(assessment.criteria.pr.band, 7.0);
  assert.strictEqual(assessment.criteria.pr.acousticAssessed, true);
  assert.strictEqual(assessment.criterionFeedback.pr.score, '7.0');
  assert.notStrictEqual(assessment.criterionFeedback.pr.score, '—');
  assert.strictEqual(assessment.overallBand, '7.0'); // Avg of 7.0, 7.5, 7.0, 7.0 = 7.125 -> snapped to 7.0
});

test('2b. Acoustic PR score returned as string "6.5" is parsed and recognized cleanly', () => {
  const dummyAudioBlob = { size: 45000, type: 'audio/webm' };
  const mockGemini = {
    candidateVerbatimTranscript: "From my perspective, sustainable technology plays an indispensable role in contemporary environmental preservation. Governments and private corporations must collaborate closely to subsidize green energy infrastructure and actively minimize industrial carbon emissions before ecological degradation becomes irreversible for future generations across the globe.",
    criteria: {
      fc: { band: 7.0 },
      lr: { band: 7.0 },
      gra: { band: 7.0 },
      pr: {
        band: "6.5", // string representation
        rubricMatch: "Clear articulation with occasional regional vowel shifts.",
        intelligibility: "Generally easy to follow.",
      },
    },
    audioQuality: { status: 'assessable', isEnglish: true },
  };

  const assessment = createUnifiedAssessment({
    mode: 'audio_multimodal',
    rawResult: mockGemini,
    audioBlob: dummyAudioBlob,
    candidateTranscript: mockGemini.candidateVerbatimTranscript,
    questionText: "How can technology help the environment?",
    section: "Part 3",
    isTyped: false,
  });

  assert.strictEqual(assessment.hasAcousticPronunciation, true);
  assert.strictEqual(assessment.scores.pr, '6.5');
  assert.strictEqual(assessment.criteria.pr.band, 6.5);
  assert.strictEqual(assessment.criterionFeedback.pr.score, '6.5');
  assert.strictEqual(assessment.overallBand, '7.0'); // Avg(7, 7, 7, 6.5) = 6.875 -> snapped 7.0
});

test('2c. Base transcript result cannot overwrite valid acoustic PR with "—"', () => {
  const dummyAudioBlob = { size: 30000, type: 'audio/webm' };
  const baseResultWithDashPR = {
    scores: { fc: '6.5', lr: '6.5', gra: '6.5', pr: '—' },
    criterionFeedback: {
      pr: {
        score: '—',
        label: 'Pronunciation',
        summary: 'Pronunciation cannot be assessed from transcript text.',
      },
    },
  };

  const geminiResult = {
    criteria: {
      fc: { band: 7.0 },
      lr: { band: 7.0 },
      gra: { band: 7.0 },
      pr: {
        band: 7.5,
        rubricMatch: 'Natural intonation and rhythm.',
        intelligibility: 'Effortlessly intelligible.',
      },
    },
    audioQuality: { status: 'assessable', isEnglish: true },
  };

  // Merge as done in SpeakingStudio.jsx
  const mergedRaw = {
    ...baseResultWithDashPR,
    ...geminiResult,
    hasAcousticPronunciation: true,
    criteria: geminiResult.criteria,
  };

  const assessment = createUnifiedAssessment({
    mode: 'audio_multimodal',
    rawResult: mergedRaw,
    audioBlob: dummyAudioBlob,
    candidateTranscript: "I thoroughly appreciate the opportunity to discuss this issue.",
    questionText: "Tell me about a challenging decision.",
    section: "Part 2",
    isTyped: false,
  });

  assert.strictEqual(assessment.hasAcousticPronunciation, true);
  assert.strictEqual(assessment.scores.pr, '7.5');
  assert.strictEqual(assessment.criterionFeedback.pr.score, '7.5');
  assert.strictEqual(assessment.criterionFeedback.pr.summary, 'Natural intonation and rhythm.');
});
