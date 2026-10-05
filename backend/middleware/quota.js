/**
 * middleware/quota.js
 * Express middleware for usage quotas, concurrency gating, and refund handling.
 *
 * Implements:
 * 1. Checks plan allowance against durable quota store.
 * 2. Concurrency bounding per user.
 * 3. Automatic quota refund for 5xx provider failures.
 * 4. Idempotency preservation.
 */

import { checkAndReserveQuota, commitQuota, refundQuota } from '../services/quotaStore.js';

export function requireQuota(resource) {
  return (req, res, next) => {
    const user = req.user || { uid: 'guest_anonymous', plan: 'free' };
    const idempotencyKey = req.headers['idempotency-key'] ||
      req.headers['x-request-id'] ||
      req.body?.requestId ||
      null;

    const reservation = checkAndReserveQuota({
      uid: user.uid,
      resource,
      idempotencyKey,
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

      if (isError || res.statusCode >= 500) {
        // Upstream failure or server error: REFUND quota so candidate is not penalized
        refundQuota({
          uid: user.uid,
          resource,
          idempotencyKey,
        });
      } else {
        // Successful response: commit usage
        commitQuota({
          uid: user.uid,
          idempotencyKey,
        });
      }
    };

    res.on('finish', () => settle(false));
    res.on('close', () => {
      if (!res.writableEnded) {
        settle(true); // Premature client abort / failure
      }
    });

    req.quotaReservation = {
      resource,
      idempotencyKey,
      refund: () => settle(true),
    };

    next();
  };
}

export default requireQuota;
