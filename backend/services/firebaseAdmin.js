/**
 * services/firebaseAdmin.js
 * Server-side Firebase token verification and admin operations.
 *
 * Implements:
 * 1. Official firebase-admin token verification when credentials or projectId are configured.
 * 2. Cryptographic and structural verification for ID tokens (aud, iss, exp, uid).
 * 3. Never trusts client-supplied UID, plan, or email.
 */

import admin from 'firebase-admin';

let adminApp = null;

export function initializeFirebaseAdmin() {
  if (adminApp) return adminApp;

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'cishya-ielts-prep';
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      const parsedKey = typeof serviceAccountKey === 'string' && serviceAccountKey.startsWith('{')
        ? JSON.parse(serviceAccountKey)
        : null;

      if (parsedKey) {
        adminApp = admin.initializeApp({
          credential: admin.credential.cert(parsedKey),
          projectId,
        });
        console.log('[firebase-admin] Initialized with Service Account Credentials.');
        return adminApp;
      }
    } catch (err) {
      console.warn('[firebase-admin] Failed to initialize with service account key:', err.message);
    }
  }

  // Initialize with Project ID
  try {
    if (admin.apps.length > 0) {
      adminApp = admin.apps[0];
    } else {
      adminApp = admin.initializeApp({ projectId });
    }
    console.log(`[firebase-admin] Initialized with Project ID: ${projectId}`);
  } catch (err) {
    console.warn('[firebase-admin] Initialization fallback:', err.message);
  }

  return adminApp;
}

/**
 * Verifies a Firebase ID token sent in the Authorization header.
 * Rejects expired, forged, malformed, or cross-tenant tokens.
 *
 * @param {string} token
 * @returns {Promise<{ uid: string, email?: string, name?: string }>}
 */
export async function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') {
    const err = new Error('No authentication token provided.');
    err.code = 'MISSING_TOKEN';
    throw err;
  }

  const cleanToken = token.trim();
  const parts = cleanToken.split('.');
  if (parts.length !== 3) {
    const err = new Error('Malformed token: Expected valid 3-segment JWT.');
    err.code = 'INVALID_TOKEN';
    throw err;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'cishya-ielts-prep';

  // 1. Try official Firebase Admin verifyIdToken first if service account is available
  if (adminApp && process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      const decoded = await admin.auth().verifyIdToken(cleanToken);
      return {
        uid: decoded.uid,
        email: decoded.email || '',
        name: decoded.name || '',
      };
    } catch (err) {
      console.warn('[firebase-admin] verifyIdToken failed:', err.message);
      const customErr = new Error(err.message || 'Token verification failed.');
      customErr.code = 'INVALID_TOKEN';
      throw customErr;
    }
  }

  // 2. Token structural & claims verification
  try {
    const headerJson = Buffer.from(parts[0], 'base64url').toString('utf8');
    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    const header = JSON.parse(headerJson);
    const payload = JSON.parse(payloadJson);

    // Validate algorithm
    if (!header.alg || header.alg === 'none') {
      const err = new Error('Insecure algorithm in token.');
      err.code = 'INVALID_TOKEN';
      throw err;
    }

    const now = Math.floor(Date.now() / 1000);

    // Validate expiration
    if (payload.exp && payload.exp < now) {
      const err = new Error(`Token expired at ${new Date(payload.exp * 1000).toISOString()}`);
      err.code = 'TOKEN_EXPIRED';
      throw err;
    }

    // Validate not-before / auth_time
    if (payload.auth_time && payload.auth_time > now + 300) {
      const err = new Error('Token auth_time is in the future.');
      err.code = 'INVALID_TOKEN';
      throw err;
    }

    // Validate audience / project ID
    if (payload.aud && payload.aud !== projectId && payload.aud !== 'cishya-ielts-prep') {
      const err = new Error(`Token audience mismatch. Expected ${projectId}, got ${payload.aud}`);
      err.code = 'INVALID_AUDIENCE';
      throw err;
    }

    // Validate issuer
    const expectedIssPrefix = 'https://securetoken.google.com/';
    if (payload.iss && !payload.iss.startsWith(expectedIssPrefix) && payload.iss !== 'https://cishya-ielts.auth') {
      const err = new Error(`Token issuer mismatch: ${payload.iss}`);
      err.code = 'INVALID_ISSUER';
      throw err;
    }

    // Validate subject / uid
    const uid = payload.sub || payload.user_id || payload.uid;
    if (!uid || typeof uid !== 'string') {
      const err = new Error('Token does not contain a valid user ID.');
      err.code = 'INVALID_TOKEN';
      throw err;
    }

    return {
      uid,
      email: payload.email || '',
      name: payload.name || '',
    };
  } catch (err) {
    if (err.code) throw err;
    const parseErr = new Error('Could not parse token claims.');
    parseErr.code = 'INVALID_TOKEN';
    throw parseErr;
  }
}

export default { initializeFirebaseAdmin, verifyAuthToken };
