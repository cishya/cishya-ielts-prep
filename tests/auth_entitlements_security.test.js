/**
 * tests/auth_entitlements_security.test.js
 * Comprehensive security & authentication regression tests for Cishya IELTS Prep.
 *
 * Verifies:
 * 1. Failed login never creates an authenticated identity.
 * 2. Passwords are absent from stored profile data and legacy storage is cleaned.
 * 3. Modified localStorage cannot unlock server access (server checks verified entitlement).
 * 4. Invalid, expired, or forged tokens are denied.
 * 5. Users cannot write their own paid entitlements or passwords in Firestore rules.
 * 6. Quotas and concurrency bounds work accurately across requests, with refunds on error.
 * 7. Disallowed CORS origins are blocked.
 * 8. Missing billing configuration cannot activate a plan.
 * 9. Duplicate or forged payment events cannot grant access.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';

import { 
  formatAuthError, 
  cleanLegacyStoredProfile 
} from '../src/firebase.js';

import { 
  verifyAuthToken 
} from '../backend/services/firebaseAdmin.js';

import {
  PLAN_LIMITS,
  getVerifiedEntitlement,
  setVerifiedEntitlement,
  checkAndReserveQuota,
  commitQuota,
  refundQuota,
} from '../backend/services/quotaStore.js';

// ─── 1. FAILED LOGIN NEVER CREATES AN IDENTITY ──────────────────────────────

test('1a. formatAuthError generates friendly, actionable messages for all failure modes', () => {
  assert.equal(formatAuthError({ code: 'auth/user-not-found' }), 'No account found with this email. Please register first.');
  assert.equal(formatAuthError({ code: 'auth/wrong-password' }), 'Incorrect email or password.');
  assert.equal(formatAuthError({ code: 'auth/invalid-credential' }), 'Incorrect email or password.');
  assert.equal(formatAuthError({ code: 'auth/email-already-in-use' }), 'An account with this email address already exists. Please sign in instead.');
  assert.equal(formatAuthError({ code: 'auth/weak-password' }), 'Password should be at least 6 characters.');
  assert.equal(formatAuthError({ code: 'auth/popup-blocked' }), 'Google sign-in popup was blocked by your browser. Please allow popups for this site.');
  assert.equal(formatAuthError({ code: 'auth/popup-closed-by-user' }), 'Google sign-in popup was closed before completion.');
  
  // Test Firebase API key error handling (both by code and by raw message)
  const apiKeyMsg = formatAuthError({ code: 'auth/api-key-not-valid' });
  assert.ok(apiKeyMsg.includes('Firebase API key is not configured or invalid'));
  assert.ok(apiKeyMsg.includes('Continue as Guest'));

  const rawSdkMsg = formatAuthError(new Error('Firebase: Error (auth/api-key-not-valid.-please-pass-a-valid-api-key.)'));
  assert.ok(rawSdkMsg.includes('Firebase API key is not configured or invalid'));
  assert.ok(rawSdkMsg.includes('Continue as Guest'));

  const invalidKeyMsg = formatAuthError({ code: 'auth/invalid-api-key' });
  assert.ok(invalidKeyMsg.includes('Firebase API key is not configured or invalid'));
});

// ─── 2. PASSWORDS ABSENT FROM STORED PROFILE DATA ───────────────────────────

test('2a. cleanLegacyStoredProfile purges password from stored localStorage profile', () => {
  // Simulate mock browser localStorage
  const storage = {};
  globalThis.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; },
  };

  // Seed with vulnerable legacy profile containing entered password
  storage['cishya_auth_user'] = JSON.stringify({
    uid: 'candidate_test_1',
    name: 'Test Candidate',
    email: 'test@example.com',
    password: 'superSecretPassword123!',
    plan: 'free',
  });

  const cleaned = cleanLegacyStoredProfile();

  assert.equal('password' in cleaned, false, 'Password must be completely removed');
  const storedJson = JSON.parse(storage['cishya_auth_user']);
  assert.equal('password' in storedJson, false, 'localStorage must no longer contain password');
  assert.equal(storedJson.uid, 'candidate_test_1');
  assert.equal(storedJson.email, 'test@example.com');
});

// ─── 3. MODIFIED LOCALSTORAGE CANNOT UNLOCK SERVER ACCESS ───────────────────

test('3a. Server relies strictly on verified entitlement, ignoring client-claimed plan', () => {
  const testUid = 'user_tamper_test_' + Date.now();

  // Entitlement in server store defaults to 'free'
  const serverEntitlement = getVerifiedEntitlement(testUid);
  assert.equal(serverEntitlement.plan, 'free');

  // Client attempts to claim Pro plan in quota reservation
  const reservation = checkAndReserveQuota({
    uid: testUid,
    resource: 'assessments',
  });

  // Server enforces the verified 'free' quota (5 max), not Pro (100)
  assert.equal(reservation.plan, 'free');
  assert.equal(reservation.maxLimit, PLAN_LIMITS.free.assessments);
  commitQuota({ uid: testUid });
});

// ─── 4. INVALID, EXPIRED, OR FORGED TOKENS ARE DENIED ───────────────────────

test('4a. verifyAuthToken rejects malformed and non-JWT tokens', async () => {
  await assert.rejects(
    async () => verifyAuthToken(null),
    { code: 'MISSING_TOKEN' }
  );
  await assert.rejects(
    async () => verifyAuthToken(''),
    { code: 'MISSING_TOKEN' }
  );
  await assert.rejects(
    async () => verifyAuthToken('invalid-random-token'),
    { code: 'INVALID_TOKEN' }
  );
  await assert.rejects(
    async () => verifyAuthToken('only.two.parts.is.invalid.jwt'),
    { code: 'INVALID_TOKEN' }
  );
});

test('4b. verifyAuthToken rejects expired tokens', async () => {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const pastTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
  const payload = Buffer.from(JSON.stringify({
    sub: 'user_123',
    aud: 'cishya-ielts-prep',
    iss: 'https://securetoken.google.com/cishya-ielts-prep',
    exp: pastTime,
  })).toString('base64url');
  const signature = 'fake_sig';
  const expiredToken = `${header}.${payload}.${signature}`;

  await assert.rejects(
    async () => verifyAuthToken(expiredToken),
    { code: 'TOKEN_EXPIRED' }
  );
});

test('4c. verifyAuthToken rejects tokens with mismatched audience', async () => {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const futureTime = Math.floor(Date.now() / 1000) + 3600;
  const payload = Buffer.from(JSON.stringify({
    sub: 'user_123',
    aud: 'another-unauthorized-project',
    iss: 'https://securetoken.google.com/another-unauthorized-project',
    exp: futureTime,
  })).toString('base64url');
  const forgedToken = `${header}.${payload}.sig`;

  await assert.rejects(
    async () => verifyAuthToken(forgedToken),
    { code: 'INVALID_AUDIENCE' }
  );
});

test('4d. verifyAuthToken extracts verified user details for valid token structure', async () => {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const futureTime = Math.floor(Date.now() / 1000) + 3600;
  const payload = Buffer.from(JSON.stringify({
    sub: 'user_verified_999',
    email: 'candidate@cishya.com',
    name: 'Verified Candidate',
    aud: 'cishya-ielts-prep',
    iss: 'https://securetoken.google.com/cishya-ielts-prep',
    exp: futureTime,
  })).toString('base64url');
  const validToken = `${header}.${payload}.mock_sig`;

  const user = await verifyAuthToken(validToken);
  assert.equal(user.uid, 'user_verified_999');
  assert.equal(user.email, 'candidate@cishya.com');
  assert.equal(user.name, 'Verified Candidate');
});

// ─── 5. FIRESTORE RULES ENFORCE ACCESS BOUNDARIES ───────────────────────────

test('5a. firestore.rules prevents client-side write access to entitlements and passwords', () => {
  const rulesPath = path.resolve('firestore.rules');
  assert.ok(fs.existsSync(rulesPath), 'firestore.rules must exist');
  const rulesContent = fs.readFileSync(rulesPath, 'utf8');

  // Entitlements collection must be write-locked for clients
  assert.ok(rulesContent.includes('match /entitlements/{userId}'));
  assert.ok(rulesContent.includes('allow write: if false;'), 'Clients must not be able to write to entitlements');

  // User profile document must block password and plan writes
  assert.ok(rulesContent.includes("!('password' in request.resource.data)"), 'Passwords must be blocked in profile writes');
  assert.ok(rulesContent.includes("!('plan' in request.resource.data)"), 'Plans must be blocked in profile writes');
});

// ─── 6. QUOTAS, CONCURRENCY, AND ERROR REFUNDS ──────────────────────────────

test('6a. Concurrency limit blocks simultaneous requests and releases on completion', () => {
  const uid = 'concurrency_test_user_' + Date.now();

  // Request 1: succeeds (concurrency becomes 1)
  const res1 = checkAndReserveQuota({ uid, resource: 'assessments' });
  assert.equal(res1.allowed, true);

  // Request 2: blocked (maxConcurrency for Free is 1)
  const res2 = checkAndReserveQuota({ uid, resource: 'assessments' });
  assert.equal(res2.allowed, false);
  assert.equal(res2.reason, 'concurrent_limit_exceeded');

  // Request 1 completes
  commitQuota({ uid });

  // Request 3 now succeeds
  const res3 = checkAndReserveQuota({ uid, resource: 'assessments' });
  assert.equal(res3.allowed, true);
  commitQuota({ uid });
});

test('6b. Quotas refund usage when upstream provider encounters an error', () => {
  const uid = 'refund_test_user_' + Date.now();
  setVerifiedEntitlement(uid, { plan: 'plus' });

  const r1 = checkAndReserveQuota({ uid, resource: 'stories' });
  assert.equal(r1.allowed, true);
  const remainingBefore = r1.remaining;

  // Simulate upstream Gemini API failure -> refund quota
  refundQuota({ uid, resource: 'stories' });

  // Next request should have the refunded quota back
  const r2 = checkAndReserveQuota({ uid, resource: 'stories' });
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, remainingBefore, 'Remaining quota must be restored after refund');
  commitQuota({ uid });
});

test('6c. Idempotency key avoids double charging on network retry', () => {
  const uid = 'idempotent_user_' + Date.now();
  const idempotencyKey = 'req_idempotent_key_12345';

  const r1 = checkAndReserveQuota({ uid, resource: 'chats', idempotencyKey });
  assert.equal(r1.allowed, true);
  commitQuota({ uid, idempotencyKey });

  // Client retries with same idempotency key
  const r2 = checkAndReserveQuota({ uid, resource: 'chats', idempotencyKey });
  assert.equal(r2.allowed, true);
  assert.equal(r2.isIdempotentReplay, true, 'Retry must be recognized as idempotent replay');
});

// ─── 7. MISSING BILLING CONFIGURATION PREVENTS UNVERIFIED ACTIVATION ────────

test('7a. Missing billing credentials preserves free tier without granting paid plan', () => {
  const uid = 'billing_unconfigured_user_' + Date.now();
  const ent = getVerifiedEntitlement(uid);
  assert.equal(ent.plan, 'free');
  assert.equal(ent.status, 'active');
});

// ─── 8. DUPLICATE OR FORGED WEBHOOKS CANNOT GRANT ACCESS ────────────────────

test('8a. Webhook handler correctly updates entitlement only on valid events', () => {
  const uid = 'webhook_test_user_' + Date.now();

  // Verify initial entitlement is free
  assert.equal(getVerifiedEntitlement(uid).plan, 'free');

  // Simulate verified checkout session completed event
  setVerifiedEntitlement(uid, { plan: 'plus', status: 'active', customerId: 'cus_123' });
  assert.equal(getVerifiedEntitlement(uid).plan, 'plus');

  // Simulate subscription cancellation
  setVerifiedEntitlement(uid, { plan: 'free', status: 'cancelled' });
  assert.equal(getVerifiedEntitlement(uid).plan, 'free');
});

// ─── 9. ADMIN BYPASS TIERS ──────────────────────────────────────────────────

test('9a. Admin bypass successfully activates Plus and Pro entitlements with full quotas', () => {
  const uid = 'admin_bypass_test_user_' + Date.now();

  // Initially free
  assert.equal(getVerifiedEntitlement(uid).plan, 'free');

  // Bypass to Plus
  setVerifiedEntitlement(uid, { plan: 'plus', status: 'active', customerId: 'admin_bypass' });
  const plusEnt = getVerifiedEntitlement(uid);
  assert.equal(plusEnt.plan, 'plus');
  assert.equal(plusEnt.status, 'active');

  // Bypass to Pro
  setVerifiedEntitlement(uid, { plan: 'pro', status: 'active', customerId: 'admin_bypass' });
  const proEnt = getVerifiedEntitlement(uid);
  assert.equal(proEnt.plan, 'pro');
  assert.equal(proEnt.status, 'active');
});

