/**
 * routes/mockSession.js
 * Endpoints for managing bounded full IELTS mock exam sessions.
 *
 * Implements:
 * 1. Bounded mock exam sessions (max 15 question recordings).
 * 2. Consumes 1 mock credit per exam, without charging individual answer credits.
 * 3. Atomic reservation on start, finalization on completion, refund on early cancel with 0 recordings.
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  startMockSession,
  completeMockSession,
  cancelMockSession,
} from '../services/quotaStore.js';

const router = express.Router();

/**
 * POST /api/mock-session/start
 * Starts a new mock exam session, reserving 1 mock credit.
 */
router.post('/start', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const result = startMockSession({ uid });

  if (!result.allowed) {
    return res.status(429).json({
      error: result.reason || 'quota_exceeded',
      message: result.message,
      plan: result.plan,
    });
  }

  res.json({
    success: true,
    sessionId: result.sessionId,
    maxRecordings: result.maxRecordings,
    plan: result.plan,
  });
});

/**
 * POST /api/mock-session/complete
 * Marks a mock exam session complete and commits the mock credit.
 */
router.post('/complete', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { sessionId } = req.body || {};

  if (!sessionId) {
    return res.status(400).json({ error: 'missing_session_id', message: 'sessionId is required.' });
  }

  const result = completeMockSession({ sessionId, uid });
  if (!result.success) {
    return res.status(404).json({ error: 'not_found', message: result.message });
  }

  res.json({ success: true, message: 'Mock exam session completed successfully.' });
});

/**
 * POST /api/mock-session/cancel
 * Cancels a mock exam session. If 0 recordings were made, refunds the credit.
 */
router.post('/cancel', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const { sessionId } = req.body || {};

  if (!sessionId) {
    return res.status(400).json({ error: 'missing_session_id', message: 'sessionId is required.' });
  }

  const result = cancelMockSession({ sessionId, uid });
  res.json({ success: true, message: 'Mock exam session closed.' });
});

export default router;
