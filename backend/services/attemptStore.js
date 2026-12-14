/**
 * backend/services/attemptStore.js
 *
 * Durable Attempt and Result lifecycle management for Cishya IELTS.
 *
 * Implements Stage 1 Attempt Lifecycle:
 * - Server-owned identity & states: in_progress -> submitted -> grading -> completed / failed
 * - Server-enforced deadlines for timed mocks with persistence across refreshes
 * - Atomic disk storage with .tmp file swap
 * - Strict autosave versioning rejecting stale updates
 * - Idempotent submission preventing double-grading and double-charging
 * - Interruption safety: technical failures never recorded as low ability
 * - User ownership boundary enforcement
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  createAttemptEnvelope,
  validateAutosavePayload,
  createResultEnvelope,
  sanitizeContentSetForLearner,
} from '../models/sharedSchema.js';
import { getContentSet } from './contentRegistry.js';
import { evaluateAcademicReadingAttempt } from './readingGrader.js';
import { evaluateListeningAttempt } from './listeningGrader.js';
import { evaluateWritingAttempt } from './writingEvaluator.js';
import {
  checkAndReserveQuota,
  commitQuota,
  refundQuota,
} from './quotaStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const ATTEMPTS_FILE = path.join(DATA_DIR, 'attempts.json');
const RESULTS_FILE = path.join(DATA_DIR, 'results.json');

// In-memory caches synced to disk
let attemptsMap = new Map();
let resultsMap = new Map();

function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.tmp.${Date.now()}_${process.pid}_${Math.random().toString(36).slice(2)}`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    try {
      fs.renameSync(tmpPath, filePath);
    } catch (renameErr) {
      fs.copyFileSync(tmpPath, filePath);
      try { fs.unlinkSync(tmpPath); } catch {}
    }
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try { fs.unlinkSync(tmpPath); } catch {}
    }
    console.error(`[attemptStore] Failed to write to ${filePath}:`, err.message);
    throw err;
  }
}

/**
 * Loads attempts and results from disk on startup
 */
export function loadAttemptStore() {
  attemptsMap.clear();
  resultsMap.clear();

  try {
    if (fs.existsSync(ATTEMPTS_FILE)) {
      const data = JSON.parse(fs.readFileSync(ATTEMPTS_FILE, 'utf8'));
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item?.attemptId) attemptsMap.set(item.attemptId, item);
        }
      }
    }
  } catch (err) {
    console.warn('[attemptStore] Warning reading attempts file:', err.message);
  }

  try {
    if (fs.existsSync(RESULTS_FILE)) {
      const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item?.resultId) resultsMap.set(item.resultId, item);
        }
      }
    }
  } catch (err) {
    console.warn('[attemptStore] Warning reading results file:', err.message);
  }
}

function persistAttempts() {
  const arr = Array.from(attemptsMap.values());
  atomicWriteJson(ATTEMPTS_FILE, arr);
}

function persistResults() {
  const arr = Array.from(resultsMap.values());
  atomicWriteJson(RESULTS_FILE, arr);
}

// Initialize on import
loadAttemptStore();

/**
 * Starts a new Attempt session
 *
 * @param {Object} params
 * @param {string} params.owner - User ID or guest_anonymous
 * @param {'reading'|'listening'|'writing'|'speaking'} params.skill
 * @param {string} params.contentSetId
 * @param {'practice'|'timed_mock'} [params.mode]
 * @returns {Promise<{ success: boolean, attempt?: Object, contentSet?: Object, error?: string, code?: string }>}
 */
export async function startAttemptSession({ owner, skill, contentSetId, mode = 'practice' }) {
  // 1. Fetch content set
  const rawContentSet = getContentSet(contentSetId, { allowPrivate: true });
  if (!rawContentSet) {
    return { success: false, error: `ContentSet '${contentSetId}' not found.`, code: 'content_not_found' };
  }

  if (rawContentSet.status !== 'published') {
    return { success: false, error: 'ContentSet is not published for assessment.', code: 'content_not_published' };
  }

  // 2. Check and reserve quota if needed
  const resource = mode === 'timed_mock' ? 'mocks' : 'answers';
  const idempotencyKey = `attempt_start_${owner}_${contentSetId}_${Date.now()}`;
  const quotaRes = checkAndReserveQuota({ uid: owner, resource, idempotencyKey });

  if (!quotaRes.allowed) {
    return {
      success: false,
      error: quotaRes.message || 'Quota exceeded for this skill attempt.',
      code: quotaRes.reason || 'quota_exceeded',
      plan: quotaRes.plan,
    };
  }

  // 3. Generate attempt
  const attemptId = `att_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const attempt = createAttemptEnvelope({
    attemptId,
    owner,
    skill,
    contentSet: rawContentSet,
    mode,
    nowMs: Date.now(),
  });

  // Attach idempotency info for quota lifecycle
  attempt._quotaInfo = { resource, idempotencyKey };

  attemptsMap.set(attemptId, attempt);
  persistAttempts();

  // 4. Return attempt and learner-safe content (NO private keys)
  const sanitizedContent = sanitizeContentSetForLearner(rawContentSet);

  return {
    success: true,
    attempt,
    contentSet: sanitizedContent,
  };
}

/**
 * Retrieves an attempt by ID with ownership boundary check
 *
 * @param {string} attemptId
 * @param {string} requestingOwner
 * @param {boolean} [isAdmin=false]
 * @returns {{ success: boolean, attempt?: Object, error?: string, code?: number }}
 */
export function getAttemptSession(attemptId, requestingOwner, isAdmin = false) {
  const attempt = attemptsMap.get(attemptId);
  if (!attempt) {
    return { success: false, error: 'Attempt not found.', code: 404 };
  }

  // Ownership check
  if (attempt.owner !== requestingOwner && !isAdmin && attempt.owner !== 'guest_anonymous') {
    return { success: false, error: 'Forbidden: You do not have permission to view this attempt.', code: 403 };
  }

  return { success: true, attempt: JSON.parse(JSON.stringify(attempt)) };
}

/**
 * Handles versioned autosave of answers or essay drafts
 *
 * @param {Object} params
 * @param {string} params.attemptId
 * @param {string} params.owner
 * @param {number} params.autosaveVersion
 * @param {Object} [params.answers]
 * @param {Object} [params.essayRevision]
 * @returns {{ success: boolean, attempt?: Object, error?: string, code?: number }}
 */
export function autosaveAttemptSession({ attemptId, owner, autosaveVersion, answers, essayRevision }) {
  const attempt = attemptsMap.get(attemptId);
  if (!attempt) {
    return { success: false, error: 'Attempt not found.', code: 404 };
  }

  if (attempt.owner !== owner && attempt.owner !== 'guest_anonymous') {
    return { success: false, error: 'Forbidden: Attempt ownership mismatch.', code: 403 };
  }

  const validation = validateAutosavePayload({
    attempt,
    payload: { autosaveVersion },
    nowMs: Date.now(),
  });

  if (!validation.valid) {
    const httpStatus = validation.code === 'stale_version' ? 409 : 400;
    return { success: false, error: validation.error, code: httpStatus };
  }

  // Update in-place
  if (answers && typeof answers === 'object') {
    attempt.answers = { ...attempt.answers, ...answers };
  }
  if (essayRevision && typeof essayRevision === 'object') {
    attempt.essayRevision = { ...attempt.essayRevision, ...essayRevision };
  }

  attempt.autosaveVersion = autosaveVersion;
  attempt.lastAutosavedAt = Date.now();

  persistAttempts();

  return {
    success: true,
    autosaveVersion: attempt.autosaveVersion,
    lastAutosavedAt: attempt.lastAutosavedAt,
  };
}

/**
 * Submits an attempt for grading.
 * Idempotent: repeated submissions return the existing result without double-grading or double-charging.
 *
 * @param {Object} params
 * @param {string} params.attemptId
 * @param {string} params.owner
 * @param {Object} [params.finalAnswers]
 * @param {Object} [params.finalEssayRevision]
 * @returns {Promise<{ success: boolean, result?: Object, error?: string, code?: number }>}
 */
export async function submitAttemptSession({
  attemptId,
  owner,
  finalAnswers,
  finalEssayRevision,
}) {
  const attempt = attemptsMap.get(attemptId);
  if (!attempt) {
    return { success: false, error: 'Attempt not found.', code: 404 };
  }

  if (attempt.owner !== owner && attempt.owner !== 'guest_anonymous') {
    return { success: false, error: 'Forbidden: Attempt ownership mismatch.', code: 403 };
  }

  // Idempotency: if already completed, return existing result
  if (attempt.status === 'completed') {
    const existingResult = Array.from(resultsMap.values()).find((r) => r.attemptId === attemptId);
    if (existingResult) {
      return { success: true, result: existingResult, isDuplicate: true };
    }
  }

  // If already grading, inform client
  if (attempt.status === 'grading') {
    return { success: true, status: 'grading', message: 'Grading is currently in progress.' };
  }

  // Merge any final payload updates
  if (finalAnswers && typeof finalAnswers === 'object') {
    attempt.answers = { ...attempt.answers, ...finalAnswers };
  }
  if (finalEssayRevision && typeof finalEssayRevision === 'object') {
    attempt.essayRevision = { ...attempt.essayRevision, ...finalEssayRevision };
  }

  attempt.submittedAt = Date.now();
  attempt.status = 'grading';
  persistAttempts();

  try {
    // Perform deterministic grading for objective skills (Reading / Listening)
    const rawContentSet = getContentSet(attempt.contentSetId, { allowPrivate: true });
    if (!rawContentSet) {
      throw new Error(`ContentSet '${attempt.contentSetId}' missing during grading.`);
    }

    let evaluation;
    if (attempt.skill === 'reading') {
      evaluation = evaluateAcademicReadingAttempt(rawContentSet, attempt.answers);
    } else if (attempt.skill === 'listening') {
      evaluation = evaluateListeningAttempt(rawContentSet, attempt.answers);
    } else if (attempt.skill === 'writing') {
      evaluation = evaluateWritingAttempt(rawContentSet, attempt.essayRevision);
    } else {
      const objRes = gradeObjectiveItems(rawContentSet, attempt.answers);
      evaluation = {
        scoreType: 'raw_marks',
        rawMarks: {
          score: objRes.rawMarks,
          totalAvailable: objRes.totalAvailable,
          percentage: objRes.totalAvailable > 0 ? Math.round((objRes.rawMarks / objRes.totalAvailable) * 100) : 0,
        },
        bandEstimate: null,
        itemResults: objRes.itemResults,
        calibratedStatus: 'uncalibrated_practice_estimate',
        limitations: [
          'Objective answers verified against reviewed answer keys.',
        ],
      };
    }

    const resultId = `res_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const result = createResultEnvelope({
      resultId,
      attemptId,
      owner: attempt.owner,
      skill: attempt.skill,
      contentSetId: attempt.contentSetId,
      contentRevision: attempt.contentRevision,
      scoreType: evaluation.scoreType,
      rawMarks: evaluation.rawMarks || null,
      criterionEstimates: (evaluation.task1Result || evaluation.task2Result) ? {
        task1: evaluation.task1Result,
        task2: evaluation.task2Result,
        combinedRaw: evaluation.combinedRaw,
      } : null,
      bandEstimate: evaluation.bandEstimate,
      itemResults: evaluation.itemResults || [],
      calibratedStatus: evaluation.calibratedStatus || 'uncalibrated_practice_estimate',
      limitations: evaluation.limitations || [],
      reviewPayload: {
        contentSet: rawContentSet, // Post-submission: reveal full explanations & evidence!
        submittedAnswers: attempt.answers,
        submittedEssay: attempt.essayRevision,
        bandStatusNote: evaluation.bandStatusNote || evaluation.statusNote || null,
        writingEvaluation: attempt.skill === 'writing' ? evaluation : null,
      },
    });

    // Save Result
    resultsMap.set(resultId, result);
    persistResults();

    // Mark attempt completed
    attempt.status = 'completed';
    attempt.completedAt = Date.now();
    persistAttempts();

    // Commit reserved quota
    if (attempt._quotaInfo) {
      commitQuota({
        uid: attempt.owner,
        resource: attempt._quotaInfo.resource,
        idempotencyKey: attempt._quotaInfo.idempotencyKey,
      });
    }

    return { success: true, result };
  } catch (err) {
    console.error(`[attemptStore] Grading error for ${attemptId}:`, err);
    attempt.status = 'failed';
    attempt.failureReason = err.message;
    persistAttempts();

    // Refund reserved quota on unexpected internal failure
    if (attempt._quotaInfo) {
      refundQuota({
        uid: attempt.owner,
        resource: attempt._quotaInfo.resource,
        idempotencyKey: attempt._quotaInfo.idempotencyKey,
      });
    }

    return { success: false, error: 'Internal grading failure. Quota has been preserved.', code: 500 };
  }
}

/**
 * Deterministically grades objective items against private answer keys
 */
function gradeObjectiveItems(contentSet, learnerAnswers = {}) {
  const itemResults = [];
  let rawMarks = 0;
  let totalAvailable = 0;

  for (const section of contentSet.sections || []) {
    for (const q of section.questions || []) {
      const maxMarks = Number.isInteger(q.markSlots) ? q.markSlots : 1;
      totalAvailable += maxMarks;

      const userVal = learnerAnswers[q.id]?.value ?? learnerAnswers[q.id];
      const privateData = q.privateGradingData || {};
      const accepted = privateData.acceptedAnswers || [];

      let isCorrect = false;
      let status = 'incorrect';

      if (userVal === undefined || userVal === null || String(userVal).trim() === '') {
        status = 'unanswered';
      } else {
        const normalizedUser = String(userVal).trim().toLowerCase();
        isCorrect = accepted.some((ans) => String(ans).trim().toLowerCase() === normalizedUser);
        if (isCorrect) {
          status = 'correct';
        }
      }

      const awarded = isCorrect ? maxMarks : 0;
      rawMarks += awarded;

      itemResults.push({
        questionId: q.id,
        submittedValue: userVal ?? null,
        isCorrect,
        awardedMarks: awarded,
        maxMarks,
        evidenceRef: privateData.evidenceSpan || null,
        explanation: privateData.explanation || null,
        status,
      });
    }
  }

  return { itemResults, rawMarks, totalAvailable };
}

/**
 * Records a technical interruption without penalizing user ability
 *
 * @param {string} attemptId
 * @param {string} owner
 * @param {string} reason
 */
export function recordInterruption(attemptId, owner, reason) {
  const attempt = attemptsMap.get(attemptId);
  if (!attempt) return false;
  if (attempt.owner !== owner && attempt.owner !== 'guest_anonymous') return false;

  attempt.technicalInterruptions.push({
    timestamp: Date.now(),
    reason: String(reason),
  });
  persistAttempts();
  return true;
}

/**
 * Retrieves attempt history for a user
 *
 * @param {string} owner
 * @param {Object} [filters]
 * @returns {Array}
 */
export function getUserAttemptHistory(owner, filters = {}) {
  const userAttempts = [];
  for (const att of attemptsMap.values()) {
    if (att.owner === owner) {
      if (filters.skill && att.skill !== filters.skill) continue;
      userAttempts.push(att);
    }
  }

  // Sort newest first
  userAttempts.sort((a, b) => b.startTimestamp - a.startTimestamp);
  return userAttempts;
}

/**
 * Retrieves authoritative Result envelopes for a user
 *
 * @param {string} owner
 * @returns {Array<Object>}
 */
export function getUserResults(owner) {
  const userResults = [];
  for (const res of resultsMap.values()) {
    if (res.owner === owner || owner === 'all' || res.owner === 'guest_anonymous') {
      userResults.push(res);
    }
  }
  userResults.sort((a, b) => (b.generatedAt || 0) - (a.generatedAt || 0));
  return userResults;
}
