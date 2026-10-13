/**
 * middleware/auth.js
 * Express middleware for server-verified authentication.
 *
 * Implements:
 * 1. Verification of Firebase ID tokens via verifyAuthToken service.
 * 2. Extraction of server-verified entitlement (ignores client-supplied claims).
 * 3. Bounded guest support with limited permissions.
 * 4. Rejection of invalid/expired/forged tokens with 401 Unauthorized.
 */

import { verifyAuthToken } from '../services/firebaseAdmin.js';
import { getVerifiedEntitlement } from '../services/quotaStore.js';

export async function authenticateUser(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // Guest or unauthenticated request: bounded free guest permissions, respecting verified entitlement if assigned
    const rawIp = req.ip || req.connection?.remoteAddress || 'guest';
    const guestId = 'guest_' + String(rawIp).replace(/[^a-zA-Z0-9]/g, '_').slice(0, 32);
    const entitlement = getVerifiedEntitlement(guestId);
    req.user = {
      uid: guestId,
      isGuest: true,
      plan: entitlement.plan || 'free',
      email: null,
    };
    return next();
  }

  const token = authHeader.slice(7).trim();

  // If token is explicitly 'guest'
  if (token === 'guest') {
    const rawIp = req.ip || req.connection?.remoteAddress || 'guest';
    const guestId = 'guest_' + String(rawIp).replace(/[^a-zA-Z0-9]/g, '_').slice(0, 32);
    const entitlement = getVerifiedEntitlement(guestId);
    req.user = {
      uid: guestId,
      isGuest: true,
      plan: entitlement.plan || 'free',
      email: null,
    };
    return next();
  }

  try {
    const decoded = await verifyAuthToken(token);

    // Look up server-verified entitlement — NEVER trust client-claimed plan!
    const entitlement = getVerifiedEntitlement(decoded.uid);

    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      name: decoded.name || null,
      plan: entitlement.plan || 'free',
      isGuest: false,
    };

    next();
  } catch (err) {
    console.warn('[auth] Authentication failed:', err.message);
    return res.status(401).json({
      error: 'unauthorized',
      code: err.code || 'INVALID_TOKEN',
      message: err.message || 'Authentication token is invalid or expired.',
    });
  }
}

export default authenticateUser;
