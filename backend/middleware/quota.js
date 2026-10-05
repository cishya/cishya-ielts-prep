/**
 * middleware/quota.js
 * Express middleware for usage quotas, concurrency gating, bounded mock sessions, and refund handling.
 *
 * Implements:
 * 1. Checks plan allowance against durable quota store.
 * 2. Concurrency bounding per user.
 * 3. Bounded full-mock exam session support (does not charge individual answer credits).
 * 4. Automatic quota refund for 5xx provider failures, rejected/invalid audio, or client aborts.
 * 5. Idempotency preservation.
 */

import { checkAndReserveQuota, commitQuota, refundQuota } from '../services/quotaStore.js';

export function requireQuota(resource) {
  return (req, res, next) => {
    const user = req.user || { uid: 'guest_anonymous', plan: 'free' };
    const idempotencyKey = req.headers['idempotency-key'] ||
      req.headers['x-request-id'] ||
      req.body?.requestId ||
      null;

    const mockSessionId = req.headers['x-mock-session-id'] ||
      req.query?.mockSessionId ||
      req.body?.mockSessionId ||
      null;

    const reservation = checkAndReserveQuota({
      uid: user.uid,
      resource,
      idempotencyKey,
      mockSessionId,
    });

    if (!reservation.allowed) {
      const statusCode = 429;
      return res.status(statusCode).json({
        error: reservation.reason || 'quota_exceeded',
        message: reservation.message,
        plan: reservation.plan,
        currentCount: reservation.currentCount,
        maxLimit: reservation.maxLimit,
      });
    }

    let isSettled = false;

    // Attach release / settlement hooks
    const settle = (isError) => {
      if (isSettled) return;
      isSettled = true;

      // If this was handled under a mock session, no individual answer quota to commit/refund
      if (reservation.isMockSession) return;

      if (isError || res.statusCode >= 400) {
        // Any failure (4xx validation failure, 5xx upstream failure): refund quota
        refundQuota({
          uid: user.uid,
          resource,
          idempotencyKey,
        });
      } else {
        // Successful response: commit usage
        commitQuota({
          uid: user.uid,
          resource,
          idempotencyKey,
        });
      }
    };

    res.on('finish', () => {
      settle(res.statusCode >= 400);
    });

    res.on('close', () => {
      if (!res.writableEnded) {
        settle(true); // Premature client abort / failure
      }
    });

    req.quotaReservation = {
      resource,
      idempotencyKey,
      mockSessionId,
      isMockSession: Boolean(reservation.isMockSession),
      refund: () => settle(true),
    };

    next();
  };
}

export default requireQuota;
