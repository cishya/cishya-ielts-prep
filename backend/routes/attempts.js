/**
 * backend/routes/attempts.js
 *
 * REST API endpoints for the unified IELTS Attempt lifecycle:
 * - Start attempt (creates server deadline, reserves quota)
 * - Autosave answers (version check, deadline check)
 * - Submit attempt (server deterministic/rubric grading, commits quota)
 * - Resume attempt across page refreshes
 * - Interruption safety reporting
 */

import express from 'express';
import {
  startAttemptSession,
  getAttemptSession,
  autosaveAttemptSession,
  submitAttemptSession,
  recordInterruption,
  getUserAttemptHistory,
} from '../services/attemptStore.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/attempts/start
 * Starts a new attempt with server-enforced deadline and quota check.
 */
router.post('/start', authenticateUser, async (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { skill, contentSetId, mode = 'practice' } = req.body || {};

  if (!skill || !contentSetId) {
    return res.status(400).json({
      error: 'missing_parameters',
      message: 'Both skill and contentSetId are required.',
    });
  }

  const result = await startAttemptSession({
    owner: uid,
    skill,
    contentSetId,
    mode,
  });

  if (!result.success) {
    const status = result.code === 'quota_exceeded' ? 429 : 400;
    return res.status(status).json({
      error: result.code || 'attempt_start_failed',
      message: result.error,
      plan: result.plan,
    });
  }

  res.status(201).json({
    success: true,
    attempt: result.attempt,
    contentSet: result.contentSet,
  });
});

/**
 * GET /api/attempts/:attemptId
 * Resumes an attempt across browser refreshes with ownership validation.
 */
router.get('/:attemptId', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { attemptId } = req.params;

  const result = getAttemptSession(attemptId, uid);
  if (!result.success) {
    return res.status(result.code || 404).json({ error: 'not_found', message: result.error });
  }

  res.json({ success: true, attempt: result.attempt });
});

/**
 * PUT /api/attempts/:attemptId/autosave
 * Version-checked autosave endpoint. Stale versions are rejected with 409 Conflict.
 */
router.put('/:attemptId/autosave', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { attemptId } = req.params;
  const { autosaveVersion, answers, essayRevision } = req.body || {};

  if (!autosaveVersion) {
    return res.status(400).json({ error: 'missing_version', message: 'autosaveVersion is required.' });
  }

  const result = autosaveAttemptSession({
    attemptId,
    owner: uid,
    autosaveVersion: parseInt(autosaveVersion, 10),
    answers,
    essayRevision,
  });

  if (!result.success) {
    return res.status(result.code || 400).json({ error: 'autosave_rejected', message: result.error });
  }

  res.json({
    success: true,
    autosaveVersion: result.autosaveVersion,
    lastAutosavedAt: result.lastAutosavedAt,
  });
});

/**
 * POST /api/attempts/:attemptId/submit
 * Submits attempt for grading. Idempotent: repeated calls do not double-grade.
 */
router.post('/:attemptId/submit', authenticateUser, async (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { attemptId } = req.params;
  const { finalAnswers, finalEssayRevision } = req.body || {};

  const result = await submitAttemptSession({
    attemptId,
    owner: uid,
    finalAnswers,
    finalEssayRevision,
  });

  if (!result.success) {
    return res.status(result.code || 500).json({ error: 'submission_failed', message: result.error });
  }

  res.json({
    success: true,
    result: result.result,
    isDuplicate: Boolean(result.isDuplicate),
  });
});

/**
 * POST /api/attempts/:attemptId/interruption
 * Informs server of a network/device interruption to protect user from unfair scoring penalties.
 */
router.post('/:attemptId/interruption', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { attemptId } = req.params;
  const { reason } = req.body || {};

  recordInterruption(attemptId, uid, reason || 'network_interruption');
  res.json({ success: true, message: 'Interruption recorded.' });
});

/**
 * GET /api/attempts/user/:userId
 * Retrieves user attempt history across skills.
 */
router.get('/user/:userId', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { userId } = req.params;

  // Users can only view their own history
  if (uid !== userId && uid !== 'admin') {
    return res.status(403).json({ error: 'forbidden', message: 'Cannot access another user\'s history.' });
  }

  const { skill } = req.query;
  const history = getUserAttemptHistory(userId, { skill });
  res.json({ success: true, count: history.length, attempts: history });
});

export default router;
