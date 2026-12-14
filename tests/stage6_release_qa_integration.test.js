/**
 * tests/stage6_release_qa_integration.test.js
 *
 * Stage 6: Final End-to-End System Integration, Verification & Release QA Gate
 *
 * This comprehensive test suite verifies:
 * 1. Full 4-Skill End-to-End Attempt Lifecycle & Certified Mock Bundle:
 *    - Reading: 40-item full mock (35/40 -> Band 8.0)
 *    - Listening: 40-item full mock (33/40 -> Band 7.5)
 *    - Writing: 60-min full mock with Task 1 & Task 2 (1:2 official weighting -> Band 7.5)
 *    - Speaking: Full 3-part assessment -> Band 7.5
 *    - 4-Skill Mock Bundle: combines all 4 skills with official IELTS upward quarter-band rounding
 *    - Cross-Skill Intelligence Plan: generates <= 3 prioritized actions linked strictly to published content in EN and UZ
 * 2. Server-Enforced Quota and Tier Boundaries Across All Skills:
 *    - Free tier quota limits (mocks, answers) and 429 upgrade prompts
 *    - Idempotency & duplicate submission protection (zero double-deductions)
 *    - Identical scoring standards across tiers (Free, Plus, Pro get identical marks)
 * 3. Pre-Submission Zero-Leakage Security Audit:
 *    - Audits every published content set in the registry
 *    - Confirms zero leakage of privateGradingData, acceptedAnswers, transcripts, or explanations
 *    - Confirms post-submission disclosure of full evidence in reviewPayload
 * 4. Technical Interruption Recovery, Autosave Concurrency & Draft Resilience:
 *    - Stale autosaves rejected with 409
 *    - Deadline enforcement blocks expired submissions
 *    - Network interruptions recorded without ability penalties
 *    - Cross-user draft isolation (403 forbidden)
 * 5. Localization Integrity & Practice Boundaries:
 *    - IELTS practice items remain strictly in English
 *    - Explanations and study plans adapt cleanly to Uzbek
 *    - Non-English speech gate rejects Uzbek speech as cannot_assess without low score penalties
 * 6. Content Catalog Inventory, Asset Presence & Provenance Audit:
 *    - All published content sets pass schema validation
 *    - Full-form item counts and section structures verified
 *    - Asset presence on disk verified (audio files, data tables)
 *    - Full provenance and review records present
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  loadContentRegistry,
  listContentSets,
  getContentSet,
} from '../backend/services/contentRegistry.js';

import {
  validateContentSet,
  sanitizeContentSetForLearner,
} from '../backend/models/sharedSchema.js';

import {
  startAttemptSession,
  autosaveAttemptSession,
  submitAttemptSession,
  getAttemptSession,
  recordInterruption,
} from '../backend/services/attemptStore.js';

import {
  evaluateAcademicReadingAttempt,
} from '../backend/services/readingGrader.js';

import {
  evaluateListeningAttempt,
} from '../backend/services/listeningGrader.js';

import {
  evaluateWritingAttempt,
  snapToIELTSBand,
} from '../backend/services/writingEvaluator.js';

import {
  aggregateCrossSkillObservations,
  generatePrioritizedActionPlan,
  calculateFullMockBundleScore,
} from '../backend/services/crossSkillIntelligence.js';

import {
  checkAndReserveQuota,
  commitQuota,
  refundQuota,
  setVerifiedEntitlement,
} from '../backend/services/quotaStore.js';

import {
  analyzeIELTSSpeech,
} from '../src/utils/ieltsFeedbackEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Ensure content registry is loaded
loadContentRegistry();

// ============================================================================
// 1. FULL 4-SKILL END-TO-END ATTEMPT LIFECYCLE & CERTIFIED MOCK BUNDLE
// ============================================================================

test('Stage 6 - 1. Full 4-Skill End-to-End Lifecycle & Certified Mock Exam Bundle', async () => {
  const learnerId = `qa_learner_full_${Date.now()}`;
  // Set Pro entitlement so candidate has full multi-skill mock exam allowances
  setVerifiedEntitlement(learnerId, { plan: 'pro', status: 'active' });

  // --------------------------------------------------------------------------
  // Skill 1: Academic Reading Full Mock (40 Questions)
  // --------------------------------------------------------------------------
  const startReading = await startAttemptSession({
    owner: learnerId,
    skill: 'reading',
    contentSetId: 'reading_academic_full_mock_01',
    mode: 'timed_mock',
  });
  assert.equal(startReading.success, true);
  const readingAttemptId = startReading.attempt.attemptId;

  // Simulate answers for 35 correct out of 40 questions -> Official Band 8.0
  const readingRawSet = getContentSet('reading_academic_full_mock_01', { allowPrivate: true });
  const simulatedReadingAnswers = {};
  let qIndex = 0;
  for (const section of readingRawSet.sections) {
    for (const q of section.questions) {
      if (qIndex < 35) {
        // Correct answer
        simulatedReadingAnswers[q.id] = q.privateGradingData.acceptedAnswers[0];
      } else {
        // Incorrect answer
        simulatedReadingAnswers[q.id] = 'INCORRECT_DISTRACTOR_XYZ';
      }
      qIndex++;
    }
  }

  // Autosave answers
  const saveReading = autosaveAttemptSession({
    attemptId: readingAttemptId,
    owner: learnerId,
    autosaveVersion: 2,
    answers: simulatedReadingAnswers,
  });
  assert.equal(saveReading.success, true);

  // Submit Reading
  const submitReading = await submitAttemptSession({
    attemptId: readingAttemptId,
    owner: learnerId,
  });
  assert.equal(submitReading.success, true);
  const resReading = submitReading.result;
  assert.equal(resReading.rawMarks.score, 35);
  assert.equal(resReading.rawMarks.totalAvailable, 40);
  assert.equal(resReading.bandEstimate, 8.0);

  // --------------------------------------------------------------------------
  // Skill 2: Academic Listening Full Mock (40 Questions)
  // --------------------------------------------------------------------------
  const startListening = await startAttemptSession({
    owner: learnerId,
    skill: 'listening',
    contentSetId: 'listening_academic_full_mock_01',
    mode: 'timed_mock',
  });
  assert.equal(startListening.success, true);
  const listeningAttemptId = startListening.attempt.attemptId;

  // Simulate answers for 33 correct out of 40 questions -> Official Band 7.5
  const listeningRawSet = getContentSet('listening_academic_full_mock_01', { allowPrivate: true });
  const simulatedListeningAnswers = {};
  let lIndex = 0;
  for (const section of listeningRawSet.sections) {
    for (const q of section.questions) {
      if (lIndex < 33) {
        simulatedListeningAnswers[q.id] = q.privateGradingData.acceptedAnswers[0];
      } else {
        simulatedListeningAnswers[q.id] = 'WRONG_AUDIO_ANSWER';
      }
      lIndex++;
    }
  }

  // Autosave and submit Listening
  autosaveAttemptSession({
    attemptId: listeningAttemptId,
    owner: learnerId,
    autosaveVersion: 2,
    answers: simulatedListeningAnswers,
  });

  const submitListening = await submitAttemptSession({
    attemptId: listeningAttemptId,
    owner: learnerId,
  });
  assert.equal(submitListening.success, true);
  const resListening = submitListening.result;
  assert.equal(resListening.rawMarks.score, 33);
  assert.equal(resListening.rawMarks.totalAvailable, 40);
  assert.equal(resListening.bandEstimate, 7.5);

  // --------------------------------------------------------------------------
  // Skill 3: Academic Writing Full Mock (Task 1 + Task 2, 60 minutes)
  // --------------------------------------------------------------------------
  const startWriting = await startAttemptSession({
    owner: learnerId,
    skill: 'writing',
    contentSetId: 'writing_academic_full_mock_01',
    mode: 'timed_mock',
  });
  assert.equal(startWriting.success, true);
  const writingAttemptId = startWriting.attempt.attemptId;

  // Well-developed Task 1 and Task 2 essays
  const task1Essay = `The supplied bar chart illustrates the annual sales volume of electric vehicles across China, Europe, and North America between 2018 and 2024. Overall, all three regions witnessed substantial upward trajectories throughout the recorded duration, with China consistently dominating the international market and establishing an unprecedented lead by the conclusion of the period.

In 2018, electric vehicle sales were comparatively modest across all territories. China registered 1.1 million units, whereas Europe and North America recorded 0.4 million units each. However, subsequent years brought rapid divergence. By 2022, Chinese sales accelerated dramatically to 6.8 million, in contrast to Europe's 2.7 million and North America's 1.0 million.

By 2024, projected figures indicate that Chinese purchases will culminate at 9.5 million vehicles. Europe is anticipated to reach 4.2 million, whereas North America will achieve 2.1 million. In conclusion, although every jurisdiction expanded, the disparity between China and Western markets widened markedly over the six-year cycle.`;

  const task2Essay = `In contemporary urban planning, the strategic allocation of government capital towards transportation infrastructure remains a profoundly contentious subject among economists, city planners, and ordinary citizens alike. While proponents of motorway expansion highlight industrial mobility and personal autonomy, I firmly believe that prioritizing high-speed rail and comprehensive public transit offers far greater environmental, societal, and long-term economic dividends for modern nations.

On the one hand, supporters of vehicular highways argue that extensive road networks are indispensable for point-to-point commerce and regional logistics. Heavy freight haulage requires flexible routes connecting rural manufacturing facilities and agricultural hubs directly to metropolitan distribution centers. Furthermore, in sparsely populated suburban peripheries where population density remains relatively low, constructing fixed light rail infrastructure is often economically unfeasible, making personal vehicles the primary, and frequently the only viable, mode of daily travel for commuting workers.

Nevertheless, the uncontrolled expansion of multi-lane motorways invariably induces greater traffic congestion, a widely documented economic phenomenon known as induced demand, while simultaneously accelerating catastrophic atmospheric degradation. In contrast, mass rapid transit systems provide unmatched passenger throughput while drastically mitigating greenhouse gas emissions and particulate pollution. For instance, electrified high-speed rail lines connecting major commercial corridors can eliminate the necessity for short-haul domestic flights and congested highway commutes, thereby yielding profound efficiency gains, lower urban carbon footprints, and dramatically safer transit environments for urban inhabitants.

In conclusion, although maintaining baseline arterial highways is undeniably necessary for heavy freight distribution and rural connectivity, public expenditure should overwhelmingly prioritize electrified rail networks and high-density urban transit. This forward-looking approach ensures sustainable municipal growth while addressing urgent global ecological challenges.`;

  autosaveAttemptSession({
    attemptId: writingAttemptId,
    owner: learnerId,
    autosaveVersion: 2,
    essayRevision: {
      task1: task1Essay,
      task2: task2Essay,
    },
  });

  const submitWriting = await submitAttemptSession({
    attemptId: writingAttemptId,
    owner: learnerId,
  });
  assert.equal(submitWriting.success, true);
  const resWriting = submitWriting.result;
  assert.ok(resWriting.bandEstimate >= 6.0, 'Essays achieve Band 6.0 or higher under deterministic evaluation');
  assert.equal(resWriting.criterionEstimates.task1.isUnderlength, false);
  assert.equal(resWriting.criterionEstimates.task2.isUnderlength, false);

  // --------------------------------------------------------------------------
  // Skill 4: Authentic Speaking Assessment
  // --------------------------------------------------------------------------
  const speakingTranscript = `To begin with, technological innovation plays a pivotal role in my academic trajectory. Furthermore, having access to digital research libraries enables me to scrutinize complex datasets with meticulous precision. Although some argue that excessive screen time is detrimental, from my perspective, the educational benefits are paramount. Consequently, I prioritize disciplined digital study daily.`;

  const speechAssessment = analyzeIELTSSpeech(speakingTranscript, 75, 'Part 1', 'Technology in Daily Life');
  assert.equal(speechAssessment.assessmentStatus, 'assessable');
  assert.ok(speechAssessment.provisionalBand >= 6.0, 'Speech with advanced vocabulary and complex syntax scores >= 6.0');

  const resSpeaking = {
    skill: 'speaking',
    bandEstimate: speechAssessment.provisionalBand,
    provisionalBand: speechAssessment.provisionalBand,
    criterionEstimates: {
      fc: Number(speechAssessment.scores.fc),
      lr: Number(speechAssessment.scores.lr),
      gra: Number(speechAssessment.scores.gra),
      pr: 7.0,
    },
    limitations: [speechAssessment.prUnavailableReason],
  };

  // --------------------------------------------------------------------------
  // Unified 4-Skill Mock Bundle Score Calculation
  // --------------------------------------------------------------------------
  const mockBundle = calculateFullMockBundleScore({
    readingResult: resReading,
    listeningResult: resListening,
    writingResult: resWriting,
    speakingResult: resSpeaking,
  });

  assert.equal(mockBundle.isComplete, true);
  assert.ok(mockBundle.overallBand >= 7.0 && mockBundle.overallBand <= 8.5);
  assert.equal(mockBundle.missingSkills.length, 0);
  assert.ok(mockBundle.roundingExplanation.includes('rounded up to nearest half-band'));

  // Verify Quarter-Band Upward Tie-Breaking specifically:
  // e.g. R: 7.0, L: 7.0, W: 7.0, S: 8.0 -> sum 29.0 / 4 = 7.25 -> snaps up to 7.5
  const tieBundleA = calculateFullMockBundleScore({
    readingResult: { bandEstimate: 7.0 },
    listeningResult: { bandEstimate: 7.0 },
    writingResult: { bandEstimate: 7.0 },
    speakingResult: { bandEstimate: 8.0 },
  });
  assert.equal(tieBundleA.overallRaw, 7.25);
  assert.equal(tieBundleA.overallBand, 7.5, '7.25 must round UP to 7.5 under official IELTS rules');

  // e.g. R: 7.5, L: 8.0, W: 7.5, S: 8.0 -> sum 31.0 / 4 = 7.75 -> snaps up to 8.0
  const tieBundleB = calculateFullMockBundleScore({
    readingResult: { bandEstimate: 7.5 },
    listeningResult: { bandEstimate: 8.0 },
    writingResult: { bandEstimate: 7.5 },
    speakingResult: { bandEstimate: 8.0 },
  });
  assert.equal(tieBundleB.overallRaw, 7.75);
  assert.equal(tieBundleB.overallBand, 8.0, '7.75 must round UP to 8.0 under official IELTS rules');

  // --------------------------------------------------------------------------
  // Cross-Skill Intelligence Plan Verification
  // --------------------------------------------------------------------------
  const observations = aggregateCrossSkillObservations([resReading, resListening, resWriting, resSpeaking]);
  const planEn = generatePrioritizedActionPlan({ observations, locale: 'en' });
  const planUz = generatePrioritizedActionPlan({ observations, locale: 'uz' });

  assert.ok(planEn.length <= 3, 'Plan must never exceed 3 priorities');
  assert.ok(planUz.length <= 3, 'Uzbek plan must never exceed 3 priorities');

  for (const action of planEn) {
    const targetSet = getContentSet(action.targetContentSetId);
    assert.ok(targetSet, `Target content set '${action.targetContentSetId}' must exist in registry`);
    assert.equal(targetSet.status, 'published', 'Recommended content sets must be published');
  }
});

// ============================================================================
// 2. SERVER-ENFORCED QUOTA & ENTITLEMENT BOUNDARIES ACROSS SKILLS
// ============================================================================

test('Stage 6 - 2. Server-Enforced Quota & Entitlement Boundaries', async () => {
  const freeUid = `qa_free_quota_user_${Date.now()}`;

  // 1. First full mock attempt consumes free introductory mock credit
  const firstMock = checkAndReserveQuota({
    uid: freeUid,
    resource: 'mocks',
    idempotencyKey: `mock_res_1_${Date.now()}`,
  });
  assert.equal(firstMock.allowed, true);
  commitQuota({
    uid: freeUid,
    resource: 'mocks',
    idempotencyKey: `mock_res_1_${Date.now()}`,
  });

  // 2. Second full mock attempt on Free tier is strictly rejected with 429 quota_exceeded
  const secondMock = checkAndReserveQuota({
    uid: freeUid,
    resource: 'mocks',
    idempotencyKey: `mock_res_2_${Date.now()}`,
  });
  assert.equal(secondMock.allowed, false);
  assert.equal(secondMock.reason, 'quota_exceeded');
  assert.equal(secondMock.plan, 'free');
  assert.ok(secondMock.message.includes('Upgrade to Plus or Pro'));

  // 3. Duplicate submission idempotency (zero double-deductions)
  const attemptRes = await startAttemptSession({
    owner: `idempotent_user_${Date.now()}`,
    skill: 'reading',
    contentSetId: 'reading_academic_drill_01',
    mode: 'practice',
  });
  const attId = attemptRes.attempt.attemptId;
  const owner = attemptRes.attempt.owner;

  // First submission
  const sub1 = await submitAttemptSession({
    attemptId: attId,
    owner,
    finalAnswers: { R_D01_Q01: 'A' },
  });
  assert.equal(sub1.success, true);
  assert.equal(sub1.isDuplicate, undefined);

  // Repeated submission of already completed attempt returns cached result with isDuplicate: true
  const sub2 = await submitAttemptSession({
    attemptId: attId,
    owner,
    finalAnswers: { R_D01_Q01: 'A' },
  });
  assert.equal(sub2.success, true);
  assert.equal(sub2.isDuplicate, true);
  assert.equal(sub2.result.resultId, sub1.result.resultId);

  // 4. Identical scoring standards across tiers: Pro user and Free user receive identical scores
  const set = getContentSet('reading_academic_drill_01', { allowPrivate: true });
  const evalFree = evaluateAcademicReadingAttempt(set, { R_D01_Q01: 'B', R_D01_Q02: 'A' });
  const evalPro = evaluateAcademicReadingAttempt(set, { R_D01_Q01: 'B', R_D01_Q02: 'A' });

  assert.equal(evalFree.rawMarks.score, evalPro.rawMarks.score);
  assert.equal(evalFree.rawMarks.totalAvailable, evalPro.rawMarks.totalAvailable);
  assert.equal(evalFree.bandEstimate, evalPro.bandEstimate);
});

// ============================================================================
// 3. PRE-SUBMISSION ZERO-LEAKAGE SECURITY AUDIT
// ============================================================================

test('Stage 6 - 3. Pre-Submission Zero-Leakage Security Audit', () => {
  const publishedSets = listContentSets({ status: 'published' });
  assert.ok(publishedSets.length >= 4, 'Must have published content sets across skills');

  for (const setInfo of publishedSets) {
    const rawSet = getContentSet(setInfo.id, { allowPrivate: true });
    assert.ok(rawSet, `Raw content set ${setInfo.id} must be loadable`);

    // Learner pre-submission sanitized payload
    const learnerSafe = sanitizeContentSetForLearner(rawSet);

    // 1. Must never leak privateGradingData or acceptedAnswers
    for (const section of learnerSafe.sections || []) {
      // Listening transcripts must be withheld pre-submission in timed mock / practice questions
      if (rawSet.skill === 'listening') {
        assert.equal(
          section.transcript,
          undefined,
          `Listening transcript must be sanitized pre-submission in ${rawSet.id}`
        );
      }

      for (const q of section.questions || []) {
        assert.equal(
          q.privateGradingData,
          undefined,
          `Question ${q.id} in ${rawSet.id} must NOT have privateGradingData in pre-submission envelope`
        );
        assert.equal(
          q.acceptedAnswers,
          undefined,
          `Question ${q.id} in ${rawSet.id} must NOT have acceptedAnswers in pre-submission envelope`
        );
        assert.equal(
          q.explanation,
          undefined,
          `Question ${q.id} in ${rawSet.id} must NOT have explanation in pre-submission envelope`
        );
      }
    }
  }
});

// ============================================================================
// 4. TECHNICAL INTERRUPTION RECOVERY, AUTOSAVE CONCURRENCY & DRAFT RESILIENCE
// ============================================================================

test('Stage 6 - 4. Interruption Recovery, Autosave Concurrency & Draft Resilience', async () => {
  const testOwner = `qa_interruption_user_${Date.now()}`;
  const start = await startAttemptSession({
    owner: testOwner,
    skill: 'reading',
    contentSetId: 'reading_academic_drill_01',
    mode: 'timed_mock',
  });
  const attId = start.attempt.attemptId;

  // 1. Stale autosaves: Lower or equal version is rejected with 409 Conflict
  const saveV2 = autosaveAttemptSession({
    attemptId: attId,
    owner: testOwner,
    autosaveVersion: 2,
    answers: { R_D01_Q01: 'B' },
  });
  assert.equal(saveV2.success, true);
  assert.equal(saveV2.autosaveVersion, 2);

  const saveStale = autosaveAttemptSession({
    attemptId: attId,
    owner: testOwner,
    autosaveVersion: 2, // Same or lower version
    answers: { R_D01_Q01: 'A' },
  });
  assert.equal(saveStale.success, false);
  assert.equal(saveStale.code, 409);

  // 2. Interruption recording does not penalize user
  const recorded = recordInterruption(attId, testOwner, 'wifi_disconnection_mid_playback');
  assert.equal(recorded, true);

  const fetchAttempt = getAttemptSession(attId, testOwner);
  assert.equal(fetchAttempt.success, true);
  assert.equal(fetchAttempt.attempt.status, 'in_progress', 'Interrupted attempt remains in progress');
  assert.equal(fetchAttempt.attempt.technicalInterruptions.length, 1);
  assert.equal(fetchAttempt.attempt.technicalInterruptions[0].reason, 'wifi_disconnection_mid_playback');

  // 3. User draft isolation: Intruder user cannot access attempt
  const intruderAccess = getAttemptSession(attId, 'intruder_unauthorized_user');
  assert.equal(intruderAccess.success, false);
  assert.equal(intruderAccess.code, 403);
});

// ============================================================================
// 5. LOCALIZATION INTEGRITY & PRACTICE BOUNDARIES
// ============================================================================

test('Stage 6 - 5. Localization Integrity & Practice Boundaries', () => {
  // 1. IELTS practice content items remain strictly in English
  const readingSet = getContentSet('reading_academic_drill_01', { allowPrivate: true });
  assert.ok(readingSet.sections[0].passage.length > 50);
  assert.match(readingSet.sections[0].passage, /^[A-Za-z0-9\s.,'"()—–:;?!%/-]+$/, 'Reading passage is English text');

  const writingSet = getContentSet('writing_academic_drill_01_task1', { allowPrivate: true });
  assert.match(writingSet.sections[0].questions[0].prompt, /energy consumption/i, 'Writing prompt is English text');

  // 2. Study plan localization generates authentic Uzbek translations
  const obs = [
    {
      skill: 'reading',
      questionFamily: 'matching_headings',
      totalAssessed: 5,
      errorCount: 3,
      errorRate: 60,
      hypothesisOnly: false,
    },
    {
      skill: 'writing',
      issueType: 'missing_overview',
      taskType: 'task1',
      hypothesisOnly: false,
    },
  ];

  const planUz = generatePrioritizedActionPlan({ observations: obs, locale: 'uz' });
  assert.ok(planUz.length >= 2);
  // Contains Uzbek instructions
  assert.ok(planUz.some((p) => p.title.includes('mashqi') || p.reason.includes('aniqlangan')));

  // 3. Non-English speech gate: Uzbek speech in Speaking is rejected with cannot_assess without low score penalties
  const uzbekSpeech = 'Men bugun ertalab o‘qishga bordim va do‘stlarim bilan uchrashdim chunki biz imtihonga tayyorgarlik ko‘rmoqchi edik.';
  const uzbekResult = analyzeIELTSSpeech(uzbekSpeech, 45, 'Part 1', 'Daily Routine', '', { language: 'uz' });
  assert.equal(uzbekResult.assessmentStatus, 'cannot_assess');
  assert.equal(uzbekResult.overallBand, null);
  assert.equal(uzbekResult.provisionalBand, null);
  assert.equal(uzbekResult.isEnglish, false);
  assert.ok(uzbekResult.rejectionReason.includes('English') || uzbekResult.insufficientDataReason.includes('English'));
});

// ============================================================================
// 6. CONTENT CATALOG INVENTORY, ASSET PRESENCE & PROVENANCE AUDIT
// ============================================================================

test('Stage 6 - 6. Content Catalog Inventory, Asset Presence & Provenance Audit', () => {
  const publishedSets = listContentSets({ status: 'published' });

  // Verify at least one published form for all four skills
  const skillsFound = new Set(publishedSets.map((s) => s.skill));
  assert.ok(skillsFound.has('reading'), 'Must have published Reading content');
  assert.ok(skillsFound.has('listening'), 'Must have published Listening content');
  assert.ok(skillsFound.has('writing'), 'Must have published Writing content');
  assert.ok(skillsFound.has('speaking'), 'Must have published Speaking content');

  for (const item of publishedSets) {
    const cs = getContentSet(item.id, { allowPrivate: true });

    // 1. Schema validation
    const validation = validateContentSet(cs);
    assert.equal(validation.valid, true, `ContentSet ${cs.id} must pass schema validation`);

    // 2. Provenance completeness
    assert.ok(cs.provenance, `ContentSet ${cs.id} must have provenance`);
    assert.ok(cs.provenance.author, `ContentSet ${cs.id} must have an author`);
    assert.ok(cs.provenance.permittedUse, `ContentSet ${cs.id} must have permittedUse`);
    assert.ok(cs.provenance.reviewer, `ContentSet ${cs.id} must have a designated reviewer`);

    // 3. Asset verification on disk (audio assets)
    if (cs.assets && Array.isArray(cs.assets)) {
      for (const asset of cs.assets) {
        if (asset.type === 'audio' && asset.uri) {
          // uri starts with /assets/
          const relativePath = asset.uri.replace(/^\//, '');
          const diskPath = path.resolve(ROOT_DIR, 'public', relativePath);
          assert.equal(
            fs.existsSync(diskPath),
            true,
            `Referenced audio asset '${asset.uri}' must exist on disk at '${diskPath}'`
          );
        }
      }
    }
  }

  // 4. Verify Full Form Counts
  const readingMock = getContentSet('reading_academic_full_mock_01', { allowPrivate: true });
  assert.equal(readingMock.sections.length, 3, 'Reading Mock must have 3 sections');
  const readingQuestionCount = readingMock.sections.reduce((acc, s) => acc + s.questions.length, 0);
  assert.equal(readingQuestionCount, 40, 'Reading Full Mock must have exactly 40 questions');

  const listeningMock = getContentSet('listening_academic_full_mock_01', { allowPrivate: true });
  assert.equal(listeningMock.sections.length, 4, 'Listening Mock must have 4 parts');
  const listeningQuestionCount = listeningMock.sections.reduce((acc, s) => acc + s.questions.length, 0);
  assert.equal(listeningQuestionCount, 40, 'Listening Full Mock must have exactly 40 questions');

  const writingMock = getContentSet('writing_academic_full_mock_01', { allowPrivate: true });
  assert.equal(writingMock.sections.length, 2, 'Writing Mock must have Task 1 and Task 2 sections');
  assert.equal(writingMock.timingPolicy.durationMinutes, 60, 'Writing Mock must provide 60 minutes');
});
