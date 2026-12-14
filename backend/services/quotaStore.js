/**
 * services/quotaStore.js
 * Durable quota, concurrency, idempotency, and verified entitlement storage.
 *
 * Implements:
 * 1. Persistent disk storage (JSON with atomic file swap) across server restarts.
 * 2. Monthly usage accounting for Free (calendar month UTC) and Plus/Pro (billing month).
 * 3. Lifetime accounting for Free introductory allowances (1 full mock, 3 conversation minutes).
 * 4. Distinct resource pools:
 *    - answers / assessments: 5 / 60 / 150 per month
 *    - mocks: 1 (lifetime on free) / 2 / 6 per month
 *    - stories: 0 / 5 / 15 per month
 *    - conversationMinutes: 3 (lifetime on free) / 30 / 90 per month
 * 5. Bounded full-mock sessions: a mock exam consumes 1 mock credit and bounds recording submissions (max 15) without charging individual answer credits.
 * 6. Within-period plan transitions: already-consumed usage applies against the new plan without regenerating full allocations.
 * 7. In-flight concurrency limits and idempotent replay tracking.
 * 8. Automatic quota refunds for provider failures (502/503), client aborts, and silence.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { PLANS, calculateNextResetDate } from './planConfig.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const QUOTA_FILE = path.join(DATA_DIR, 'quotas.json');
const ENTITLEMENTS_FILE = path.join(DATA_DIR, 'entitlements.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const PLAN_LIMITS = {
  free: {
    answers: PLANS.free.allowances.answersPerMonth,       // 5
    assessments: PLANS.free.allowances.answersPerMonth,   // 5
    mocks: PLANS.free.allowances.mocksLifetime,           // 1 (lifetime)
    stories: PLANS.free.allowances.storiesPerMonth,       // 0
    conversationMinutes: PLANS.free.allowances.conversationMinutesLifetime, // 3 (lifetime)
    chats: 15,
    transcriptions: 10,
    vad: 10,
    maxConcurrency: 1,
  },
  plus: {
    answers: PLANS.plus.allowances.answersPerMonth,       // 60
    assessments: PLANS.plus.allowances.answersPerMonth,   // 60
    mocks: PLANS.plus.allowances.mocksPerMonth,           // 2
    stories: PLANS.plus.allowances.storiesPerMonth,       // 5
    conversationMinutes: PLANS.plus.allowances.conversationMinutesPerMonth, // 30
    chats: 60,
    transcriptions: 50,
    vad: 50,
    maxConcurrency: 2,
  },
  pro: {
    answers: PLANS.pro.allowances.answersPerMonth,        // 150
    assessments: PLANS.pro.allowances.answersPerMonth,    // 150
    mocks: PLANS.pro.allowances.mocksPerMonth,           // 6
    stories: PLANS.pro.allowances.storiesPerMonth,       // 15
    conversationMinutes: PLANS.pro.allowances.conversationMinutesPerMonth, // 90
    chats: 200,
    transcriptions: 150,
    vad: 150,
    maxConcurrency: 3,
  },
};

// In-memory cache synced with disk
let memoryStore = {
  usage: {}, // { [periodKey]: { [uid]: { answers: 0, stories: 0, ... } } }
  lifetimeUsage: {}, // { [uid]: { mocks: 0, conversationMinutes: 0 } }
  activeConcurrency: {}, // { [uid]: number }
  idempotency: {}, // { [uid]: { [key]: { timestamp, resource, status } } }
  mockSessions: {}, // { [sessionId]: { uid, plan, recordingsUsed, maxRecordings, status, startedAt } }
};

let entitlementStore = {}; // { [uid]: { plan: 'free'|'plus'|'pro', status: 'active', customerId, billingCycleAnchor, updatedAt } }

// Helper for atomic file write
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
    console.error(`[quotaStore] Failed to write to ${filePath}:`, err.message);
  }
}

// Load on boot
function loadStore() {
  try {
    if (fs.existsSync(QUOTA_FILE)) {
      const content = fs.readFileSync(QUOTA_FILE, 'utf8');
      const parsed = JSON.parse(content);
      memoryStore.usage = parsed.usage || {};
      memoryStore.lifetimeUsage = parsed.lifetimeUsage || {};
      memoryStore.idempotency = parsed.idempotency || {};
      memoryStore.mockSessions = parsed.mockSessions || {};
    }
  } catch (err) {
    console.warn('[quotaStore] Failed to load quota file, starting fresh:', err.message);
  }

  try {
    if (fs.existsSync(ENTITLEMENTS_FILE)) {
      const content = fs.readFileSync(ENTITLEMENTS_FILE, 'utf8');
      entitlementStore = JSON.parse(content) || {};
    }
  } catch (err) {
    console.warn('[quotaStore] Failed to load entitlements file, starting fresh:', err.message);
  }
}

loadStore();

function persistQuotaStore() {
  atomicWriteJson(QUOTA_FILE, {
    usage: memoryStore.usage,
    lifetimeUsage: memoryStore.lifetimeUsage,
    idempotency: memoryStore.idempotency,
    mockSessions: memoryStore.mockSessions,
  });
}

/**
 * Returns current period key for a user.
 * - Free: calendar month in UTC e.g. '2026-10'
 * - Paid: 'billing_YYYY-MM' matching the user's billing cycle anchor
 */
export function getUserPeriodKey(uid, plan, billingCycleAnchor) {
  if (plan === 'plus' || plan === 'pro') {
    if (billingCycleAnchor) {
      const anchor = new Date(billingCycleAnchor);
      const now = new Date();
      // Period key anchored to current active billing month
      const monthsDiff = (now.getUTCFullYear() - anchor.getUTCFullYear()) * 12 + (now.getUTCMonth() - anchor.getUTCMonth());
      return `billing_${anchor.toISOString().slice(0, 7)}_cycle_${Math.max(0, monthsDiff)}`;
    }
    return `billing_${new Date().toISOString().slice(0, 7)}`;
  }
  // Free: UTC calendar month
  return new Date().toISOString().slice(0, 7);
}

/**
 * Normalize resource names
 */
function normalizeResource(res) {
  if (res === 'assessments') return 'answers';
  return res;
}

/**
 * Retrieve verified plan for a user ID. Defaults to 'free' starter.
 */
export function getVerifiedEntitlement(uid) {
  if (!uid || typeof uid !== 'string') return { plan: 'free', status: 'active' };
  const ent = entitlementStore[uid];
  if (ent && ent.plan && PLAN_LIMITS[ent.plan]) {
    return {
      plan: ent.plan,
      status: ent.status || 'active',
      source: 'server_verified',
      billingCycleAnchor: ent.billingCycleAnchor || ent.updatedAt,
      customerId: ent.customerId || null,
    };
  }
  return { plan: 'free', status: 'active', source: 'default_free' };
}

/**
 * Administratively or webhook-granted entitlement.
 */
export function setVerifiedEntitlement(uid, { plan, status = 'active', customerId = null, billingCycleAnchor = null }) {
  if (!uid) return;
  const validPlan = PLAN_LIMITS[plan] ? plan : 'free';
  const now = new Date().toISOString();

  const oldPlan = entitlementStore[uid]?.plan || 'free';
  const oldAnchor = entitlementStore[uid]?.billingCycleAnchor;
  const oldPeriodKey = getUserPeriodKey(uid, oldPlan, oldAnchor);

  entitlementStore[uid] = {
    plan: validPlan,
    status,
    customerId,
    billingCycleAnchor: billingCycleAnchor || (oldAnchor || now),
    updatedAt: now,
  };

  const newPeriodKey = getUserPeriodKey(uid, validPlan, entitlementStore[uid].billingCycleAnchor);

  // Carry over all period usage across within-period plan transitions (prevent credit regeneration exploits)
  if (oldPeriodKey !== newPeriodKey && memoryStore.usage[oldPeriodKey]?.[uid]) {
    if (!memoryStore.usage[newPeriodKey]) memoryStore.usage[newPeriodKey] = {};
    if (!memoryStore.usage[newPeriodKey][uid]) memoryStore.usage[newPeriodKey][uid] = {};
    for (const [res, count] of Object.entries(memoryStore.usage[oldPeriodKey][uid])) {
      memoryStore.usage[newPeriodKey][uid][res] = Math.max(
        memoryStore.usage[newPeriodKey][uid][res] || 0,
        count
      );
    }
  }

  atomicWriteJson(ENTITLEMENTS_FILE, entitlementStore);
  persistQuotaStore();
}

/**
 * Check if request has sufficient quota and bounds concurrency.
 */
export function checkAndReserveQuota({ uid, resource, idempotencyKey = null, mockSessionId = null }) {
  const normResource = normalizeResource(resource);
  const userEntitlement = getVerifiedEntitlement(uid);
  const plan = userEntitlement.plan || 'free';
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // 1. Mock Session Exemption: If recording is part of an active mock exam session
  if (mockSessionId && normResource === 'answers') {
    const session = memoryStore.mockSessions[mockSessionId];
    if (session && session.uid === uid && session.status === 'active') {
      if (session.recordingsUsed < session.maxRecordings) {
        session.recordingsUsed += 1;
        persistQuotaStore();
        return {
          allowed: true,
          plan,
          isMockSession: true,
          mockRecordingsUsed: session.recordingsUsed,
          maxMockRecordings: session.maxRecordings,
        };
      }
      return {
        allowed: false,
        reason: 'mock_session_limit_exceeded',
        message: `Maximum recordings limit reached. This mock exam session has reached the maximum of ${session.maxRecordings} recorded answers.`,
        plan,
        remaining: 0,
      };
    }
  }

  // 2. Check Idempotency
  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]?.status === 'completed') {
    return {
      allowed: true,
      plan,
      isIdempotentReplay: true,
      remaining: getRemainingQuota(uid, normResource),
    };
  }

  // 3. Check active concurrency
  const currentConcurrency = memoryStore.activeConcurrency[uid] || 0;
  if (currentConcurrency >= limits.maxConcurrency) {
    return {
      allowed: false,
      reason: 'concurrent_limit_exceeded',
      message: `You currently have an active request in progress (max ${limits.maxConcurrency} concurrent). Please wait for it to complete.`,
      plan,
      remaining: 0,
    };
  }

  // 4. Check Lifetime introductory limits for Free tier
  if (plan === 'free') {
    if (!memoryStore.lifetimeUsage[uid]) {
      memoryStore.lifetimeUsage[uid] = { mocks: 0, conversationMinutes: 0 };
    }

    if (normResource === 'mocks') {
      const usedMocks = memoryStore.lifetimeUsage[uid].mocks || 0;
      if (usedMocks >= limits.mocks) {
        return {
          allowed: false,
          reason: 'quota_exceeded',
          message: 'You have used your 1 introductory full mock assessment allowance. Upgrade to Plus or Pro for monthly mock exams.',
          plan,
          currentCount: usedMocks,
          maxLimit: limits.mocks,
          remaining: 0,
          isLifetime: true,
        };
      }

      // Reserve introductory mock in lifetime usage
      memoryStore.activeConcurrency[uid] = currentConcurrency + 1;
      memoryStore.lifetimeUsage[uid].mocks = usedMocks + 1;
      persistQuotaStore();

      return {
        allowed: true,
        plan,
        remaining: Math.max(0, limits.mocks - (usedMocks + 1)),
        maxLimit: limits.mocks,
        isLifetime: true,
      };
    }

    if (normResource === 'conversationMinutes') {
      const usedMinutes = memoryStore.lifetimeUsage[uid].conversationMinutes || 0;
      if (usedMinutes >= limits.conversationMinutes) {
        return {
          allowed: false,
          reason: 'quota_exceeded',
          message: 'You have used your introductory 3 active minutes of AI conversation allowance. Upgrade to Plus or Pro for monthly allowances.',
          plan,
          currentCount: usedMinutes,
          maxLimit: limits.conversationMinutes,
          remaining: 0,
          isLifetime: true,
        };
      }

      // Reserve introductory conversation minutes in lifetime usage
      memoryStore.activeConcurrency[uid] = currentConcurrency + 1;
      memoryStore.lifetimeUsage[uid].conversationMinutes = usedMinutes + 1;
      persistQuotaStore();

      return {
        allowed: true,
        plan,
        remaining: Math.max(0, limits.conversationMinutes - (usedMinutes + 1)),
        maxLimit: limits.conversationMinutes,
        isLifetime: true,
      };
    }
  }

  // 5. Check Monthly usage quota
  const periodKey = getUserPeriodKey(uid, plan, userEntitlement.billingCycleAnchor);
  if (!memoryStore.usage[periodKey]) memoryStore.usage[periodKey] = {};
  if (!memoryStore.usage[periodKey][uid]) memoryStore.usage[periodKey][uid] = {};

  const currentCount = memoryStore.usage[periodKey][uid][normResource] || 0;
  const maxLimit = limits[normResource] !== undefined ? limits[normResource] : (limits[resource] || 0);

  if (currentCount >= maxLimit) {
    const resetDate = calculateNextResetDate(plan, userEntitlement.billingCycleAnchor);
    const dateFormatted = new Date(resetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    let friendlyMessage = `You've used your ${maxLimit} ${plan === 'free' ? 'monthly' : 'billing month'} ${normResource}. Your next allowance starts on ${dateFormatted}.`;
    if (normResource === 'answers') {
      friendlyMessage = `You've used your ${maxLimit} monthly AI individual answer assessment allowance. You can still record and replay answers locally. Your next allowance starts on ${dateFormatted}.`;
    } else if (normResource === 'stories') {
      friendlyMessage = plan === 'free'
        ? 'AI custom story generation is included in Plus and Pro. You can explore curated starter stories and use the Part 2 scratchpad on Free.'
        : `You've used your ${maxLimit} story generations this billing month. Your next allowance starts on ${dateFormatted}.`;
    }

    return {
      allowed: false,
      reason: 'quota_exceeded',
      message: friendlyMessage,
      plan,
      currentCount,
      maxLimit,
      remaining: Math.max(0, maxLimit - currentCount),
      resetDate,
    };
  }

  // Reserve concurrency & provisional count
  memoryStore.activeConcurrency[uid] = currentConcurrency + 1;
  memoryStore.usage[periodKey][uid][normResource] = currentCount + 1;

  if (idempotencyKey) {
    if (!memoryStore.idempotency[uid]) memoryStore.idempotency[uid] = {};
    memoryStore.idempotency[uid][idempotencyKey] = {
      timestamp: Date.now(),
      resource: normResource,
      status: 'reserved',
    };
  }

  persistQuotaStore();

  return {
    allowed: true,
    plan,
    remaining: maxLimit - (currentCount + 1),
    maxLimit,
  };
}

/**
 * Commits successful completion of a request.
 */
export function commitQuota({ uid, resource = null, idempotencyKey = null }) {
  const normResource = resource ? normalizeResource(resource) : null;
  // Decrement concurrency
  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  // If this was a lifetime introductory resource on Free, mark lifetime usage
  const userEnt = getVerifiedEntitlement(uid);
  if (userEnt.plan === 'free' && normResource) {
    if (normResource === 'mocks' || normResource === 'conversationMinutes') {
      if (!memoryStore.lifetimeUsage[uid]) memoryStore.lifetimeUsage[uid] = { mocks: 0, conversationMinutes: 0 };
      const limits = PLAN_LIMITS.free;
      const maxLimit = limits[normResource] || 1;
      memoryStore.lifetimeUsage[uid][normResource] = Math.min(
        maxLimit,
        Math.max(memoryStore.lifetimeUsage[uid][normResource] || 0, 1)
      );
    }
  }

  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]) {
    memoryStore.idempotency[uid][idempotencyKey].status = 'completed';
  }

  persistQuotaStore();
}

/**
 * Refunds quota when upstream provider fails or audio is unusable/silence.
 */
export function refundQuota({ uid, resource, idempotencyKey = null }) {
  const normResource = normalizeResource(resource);

  // Decrement concurrency
  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  const userEnt = getVerifiedEntitlement(uid);
  const periodKey = getUserPeriodKey(uid, userEnt.plan, userEnt.billingCycleAnchor);

  // If Free tier lifetime mock or conversation, refund lifetime usage
  if (userEnt.plan === 'free') {
    if (normResource === 'mocks' || normResource === 'conversationMinutes') {
      if (memoryStore.lifetimeUsage[uid]?.[normResource]) {
        memoryStore.lifetimeUsage[uid][normResource] = Math.max(
          0,
          memoryStore.lifetimeUsage[uid][normResource] - 1
        );
      }
    }
  }

  if (memoryStore.usage[periodKey]?.[uid]?.[normResource]) {
    memoryStore.usage[periodKey][uid][normResource] = Math.max(
      0,
      memoryStore.usage[periodKey][uid][normResource] - 1
    );
  }

  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]) {
    delete memoryStore.idempotency[uid][idempotencyKey];
  }

  persistQuotaStore();
}

/**
 * Start a bounded full mock exam session.
 * Consumes 1 mock credit; grants up to 15 question recordings under this mock session.
 */
export function startMockSession({ uid }) {
  // Check if user already has an active uncompleted session with 0 recordings
  const existingActive = Object.values(memoryStore.mockSessions).find(
    s => s.uid === uid && s.status === 'active' && s.recordingsUsed === 0
  );
  if (existingActive) {
    if (memoryStore.activeConcurrency[uid]) {
      memoryStore.activeConcurrency[uid] = 0;
    }
    return {
      allowed: true,
      sessionId: existingActive.sessionId,
      maxRecordings: existingActive.maxRecordings,
      plan: existingActive.plan,
    };
  }

  const reservation = checkAndReserveQuota({ uid, resource: 'mocks' });
  if (!reservation.allowed) {
    return {
      allowed: false,
      reason: reservation.reason,
      message: reservation.message,
      plan: reservation.plan,
    };
  }

  // Release the HTTP request concurrency reserved by checkAndReserveQuota.
  // A mock exam session is an interactive multi-question interview, NOT an active in-flight HTTP request.
  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  const sessionId = `mock_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  memoryStore.mockSessions[sessionId] = {
    sessionId,
    uid,
    plan: reservation.plan,
    recordingsUsed: 0,
    maxRecordings: 15, // Authentic IELTS mock: Part 1 (~4) + Part 2 (1) + Part 3 (~4) = ~9-12 questions
    status: 'active',
    startedAt: new Date().toISOString(),
  };

  persistQuotaStore();

  return {
    allowed: true,
    sessionId,
    maxRecordings: 15,
    plan: reservation.plan,
  };
}

/**
 * Finalize full mock exam session.
 */
export function completeMockSession({ sessionId, uid }) {
  const session = memoryStore.mockSessions[sessionId];
  if (!session || session.uid !== uid) return { success: false, message: 'Mock session not found.' };

  session.status = 'completed';
  session.completedAt = new Date().toISOString();

  commitQuota({ uid, resource: 'mocks' });
  persistQuotaStore();

  return { success: true };
}

/**
 * Cancel or abandon mock exam session.
 * If 0 recordings were used, refunds the reserved mock credit.
 */
export function cancelMockSession({ sessionId, uid }) {
  const session = memoryStore.mockSessions[sessionId];
  if (!session || session.uid !== uid) return { success: false };

  if (session.recordingsUsed === 0) {
    session.status = 'cancelled_refunded';
    refundQuota({ uid, resource: 'mocks' });
  } else {
    session.status = 'abandoned';
    commitQuota({ uid, resource: 'mocks' });
  }

  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  persistQuotaStore();
  return { success: true };
}

/**
 * Helper to get remaining quota for a resource.
 */
export function getRemainingQuota(uid, resource) {
  const normResource = normalizeResource(resource);
  const ent = getVerifiedEntitlement(uid);
  const plan = ent.plan || 'free';
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  if (plan === 'free') {
    if (normResource === 'mocks') {
      const used = memoryStore.lifetimeUsage[uid]?.mocks || 0;
      return Math.max(0, limits.mocks - used);
    }
    if (normResource === 'conversationMinutes') {
      const used = memoryStore.lifetimeUsage[uid]?.conversationMinutes || 0;
      return Math.max(0, limits.conversationMinutes - used);
    }
  }

  const periodKey = getUserPeriodKey(uid, plan, ent.billingCycleAnchor);
  const used = memoryStore.usage[periodKey]?.[uid]?.[normResource] || 0;
  const maxLimit = limits[normResource] !== undefined ? limits[normResource] : (limits[resource] || 0);

  return Math.max(0, maxLimit - used);
}

/**
 * Get full user entitlement summary including limits, usage, remaining, and next reset date.
 */
export function getUserEntitlementSummary(uid) {
  const ent = getVerifiedEntitlement(uid);
  const plan = ent.plan || 'free';
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const periodKey = getUserPeriodKey(uid, plan, ent.billingCycleAnchor);
  const userMonthUsage = memoryStore.usage[periodKey]?.[uid] || {};
  const userLifetime = memoryStore.lifetimeUsage[uid] || {};

  const answersLimit = limits.answers;
  const answersUsed = userMonthUsage.answers || 0;
  const answersRemaining = Math.max(0, answersLimit - answersUsed);

  let mocksLimit = limits.mocks;
  let mocksUsed = plan === 'free' ? (userLifetime.mocks || 0) : (userMonthUsage.mocks || 0);
  let mocksRemaining = Math.max(0, mocksLimit - mocksUsed);

  const storiesLimit = limits.stories;
  const storiesUsed = userMonthUsage.stories || 0;
  const storiesRemaining = Math.max(0, storiesLimit - storiesUsed);

  const conversationLimit = limits.conversationMinutes;
  const conversationUsed = plan === 'free' ? (userLifetime.conversationMinutes || 0) : (userMonthUsage.conversationMinutes || 0);
  const conversationRemaining = Math.max(0, conversationLimit - conversationUsed);

  const resetDate = calculateNextResetDate(plan, ent.billingCycleAnchor);

  return {
    plan,
    status: ent.status || 'active',
    customerId: ent.customerId || null,
    resetDate,
    limits: {
      answers: answersLimit,
      mocks: mocksLimit,
      stories: storiesLimit,
      conversationMinutes: conversationLimit,
    },
    usage: {
      answers: answersUsed,
      mocks: mocksUsed,
      stories: storiesUsed,
      conversationMinutes: conversationUsed,
    },
    remaining: {
      answers: answersRemaining,
      mocks: mocksRemaining,
      stories: storiesRemaining,
      conversationMinutes: conversationRemaining,
    },
    isLifetimeMock: plan === 'free',
    isLifetimeConversation: plan === 'free',
  };
}

export default {
  PLAN_LIMITS,
  getVerifiedEntitlement,
  setVerifiedEntitlement,
  checkAndReserveQuota,
  commitQuota,
  refundQuota,
  startMockSession,
  completeMockSession,
  cancelMockSession,
  getRemainingQuota,
  getUserEntitlementSummary,
  getUserPeriodKey,
};
