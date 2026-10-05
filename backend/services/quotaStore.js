/**
 * services/quotaStore.js
 * Durable quota, concurrency, idempotency, and entitlement storage.
 *
 * Implements:
 * 1. Persistent disk storage (JSON with atomic file swap) suitable across server restarts.
 * 2. Strict daily usage accounting per user/IP and resource.
 * 3. In-flight concurrency limits to prevent simultaneous request spam.
 * 4. Idempotent request tracking: never charges quota twice for the same logical request.
 * 5. Automatic quota refund for upstream provider failures (502/503).
 * 6. Separate verified entitlement store: client claims are completely ignored.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
    assessments: 5,
    stories: 3,
    chats: 15,
    transcriptions: 10,
    vad: 10,
    maxConcurrency: 1,
  },
  plus: {
    assessments: 30,
    stories: 20,
    chats: 60,
    transcriptions: 50,
    vad: 50,
    maxConcurrency: 2,
  },
  pro: {
    assessments: 100,
    stories: 50,
    chats: 200,
    transcriptions: 150,
    vad: 150,
    maxConcurrency: 3,
  },
};

// In-memory cache synced with disk
let memoryStore = {
  usage: {}, // { [date]: { [uid]: { assessments: 0, stories: 0, ... } } }
  activeConcurrency: {}, // { [uid]: number }
  idempotency: {}, // { [uid]: { [key]: { timestamp, resource, status } } }
};

let entitlementStore = {}; // { [uid]: { plan: 'free'|'plus'|'pro', status: 'active', updatedAt } }

// Helper for atomic file write
function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.tmp.${Date.now()}`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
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
      memoryStore.idempotency = parsed.idempotency || {};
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

function getTodayKey() {
  const now = new Date();
  return now.toISOString().slice(0, 10); // 'YYYY-MM-DD'
}

/**
 * Retrieve verified plan for a user ID.
 * Defaults to 'free' starter.
 */
export function getVerifiedEntitlement(uid) {
  if (!uid || typeof uid !== 'string') return { plan: 'free', status: 'active' };
  const ent = entitlementStore[uid];
  if (ent && ent.plan && PLAN_LIMITS[ent.plan]) {
    return { plan: ent.plan, status: ent.status || 'active', source: 'server_verified' };
  }
  return { plan: 'free', status: 'active', source: 'default_free' };
}

/**
 * Administratively or webhook-granted entitlement.
 */
export function setVerifiedEntitlement(uid, { plan, status = 'active', customerId = null }) {
  if (!uid) return;
  const validPlan = PLAN_LIMITS[plan] ? plan : 'free';
  entitlementStore[uid] = {
    plan: validPlan,
    status,
    customerId,
    updatedAt: new Date().toISOString(),
  };
  atomicWriteJson(ENTITLEMENTS_FILE, entitlementStore);
}

/**
 * Check if request has sufficient quota and bounds concurrency.
 * Returns { allowed: true } or { allowed: false, reason: string }.
 */
export function checkAndReserveQuota({ uid, resource, idempotencyKey = null }) {
  const userEntitlement = getVerifiedEntitlement(uid);
  const plan = userEntitlement.plan || 'free';
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // 1. Check idempotency: If this exact key was already completed today, allow without double-charge
  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]?.status === 'completed') {
    return {
      allowed: true,
      plan,
      isIdempotentReplay: true,
      remaining: Math.max(0, (limits[resource] || 0) - (memoryStore.usage[getTodayKey()]?.[uid]?.[resource] || 0)),
    };
  }

  // 2. Check active concurrency
  const currentConcurrency = memoryStore.activeConcurrency[uid] || 0;
  if (currentConcurrency >= limits.maxConcurrency) {
    return {
      allowed: false,
      reason: 'concurrent_limit_exceeded',
      message: `You currently have an active request in progress (max ${limits.maxConcurrency} concurrent). Please wait for it to complete.`,
      plan,
    };
  }

  // 3. Check daily usage quota
  const today = getTodayKey();
  if (!memoryStore.usage[today]) memoryStore.usage[today] = {};
  if (!memoryStore.usage[today][uid]) memoryStore.usage[today][uid] = {};

  const currentCount = memoryStore.usage[today][uid][resource] || 0;
  const maxLimit = limits[resource] || 0;

  if (currentCount >= maxLimit) {
    return {
      allowed: false,
      reason: 'quota_exceeded',
      message: `You have reached your daily ${plan} limit of ${maxLimit} ${resource} for today. Resets tomorrow at midnight.`,
      plan,
      currentCount,
      maxLimit,
    };
  }

  // Reserve concurrency & provisional count
  memoryStore.activeConcurrency[uid] = currentConcurrency + 1;
  memoryStore.usage[today][uid][resource] = currentCount + 1;

  if (idempotencyKey) {
    if (!memoryStore.idempotency[uid]) memoryStore.idempotency[uid] = {};
    memoryStore.idempotency[uid][idempotencyKey] = {
      timestamp: Date.now(),
      resource,
      status: 'reserved',
    };
  }

  atomicWriteJson(QUOTA_FILE, { usage: memoryStore.usage, idempotency: memoryStore.idempotency });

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
export function commitQuota({ uid, idempotencyKey = null }) {
  // Decrement concurrency
  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]) {
    memoryStore.idempotency[uid][idempotencyKey].status = 'completed';
    atomicWriteJson(QUOTA_FILE, { usage: memoryStore.usage, idempotency: memoryStore.idempotency });
  }
}

/**
 * Refunds quota when upstream provider fails (e.g. 502/503/timeout).
 */
export function refundQuota({ uid, resource, idempotencyKey = null }) {
  // Decrement concurrency
  if (memoryStore.activeConcurrency[uid]) {
    memoryStore.activeConcurrency[uid] = Math.max(0, memoryStore.activeConcurrency[uid] - 1);
  }

  const today = getTodayKey();
  if (memoryStore.usage[today]?.[uid]?.[resource]) {
    memoryStore.usage[today][uid][resource] = Math.max(0, memoryStore.usage[today][uid][resource] - 1);
  }

  if (idempotencyKey && memoryStore.idempotency[uid]?.[idempotencyKey]) {
    delete memoryStore.idempotency[uid][idempotencyKey];
  }

  atomicWriteJson(QUOTA_FILE, { usage: memoryStore.usage, idempotency: memoryStore.idempotency });
}

export default {
  PLAN_LIMITS,
  getVerifiedEntitlement,
  setVerifiedEntitlement,
  checkAndReserveQuota,
  commitQuota,
  refundQuota,
};
