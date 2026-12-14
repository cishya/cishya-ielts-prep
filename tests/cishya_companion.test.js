/**
 * tests/cishya_companion.test.js
 * Verification suite for the Cishya Companion character mascot & assistant system.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COMPANION_CONFIG, FEATURE_CISHYA_COMPANION } from '../src/features/companion/companionConfig.js';
import { COMPANION_POSES, STATE_POSE_MAP } from '../src/features/companion/companionAssets.js';
import { focusLockManager } from '../src/features/companion/focusLock.js';
import enDict from '../src/locales/en.js';
import uzDict from '../src/locales/uz.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

describe('Cishya Companion System Contract', () => {

  test('1. Feature Flag & Configuration Integrity', () => {
    assert.strictEqual(typeof FEATURE_CISHYA_COMPANION, 'boolean');
    assert.strictEqual(FEATURE_CISHYA_COMPANION, true, 'Companion feature must be enabled by default');

    // Sizing & scales
    assert.strictEqual(COMPANION_CONFIG.scales.small, 0.85);
    assert.strictEqual(COMPANION_CONFIG.scales.normal, 1.0);
    assert.strictEqual(COMPANION_CONFIG.scales.large, 1.15);

    // Desktop & mobile layout bounds
    assert.ok(COMPANION_CONFIG.desktop.footprintWidth > 0);
    assert.ok(COMPANION_CONFIG.desktop.footprintHeight > 0);
    assert.ok(COMPANION_CONFIG.desktop.characterHeight > 0);
    assert.ok(COMPANION_CONFIG.mobile.footprintWidth > 0);
    assert.ok(COMPANION_CONFIG.mobile.footprintHeight > 0);
    assert.ok(COMPANION_CONFIG.mobile.bottomNavOffset >= 56);

    // Proactive rules: max 1 greeting/day, max 3 bubbles/day, 20m interval, 6s timeout, 4h suppression
    assert.strictEqual(COMPANION_CONFIG.proactive.maxGreetingsPerDay, 1);
    assert.strictEqual(COMPANION_CONFIG.proactive.maxProactivePerDay, 3);
    assert.strictEqual(COMPANION_CONFIG.proactive.minIntervalBetweenMs, 20 * 60 * 1000);
    assert.strictEqual(COMPANION_CONFIG.proactive.bubbleTimeoutMs, 6000);
    assert.strictEqual(COMPANION_CONFIG.proactive.dismissSuppressionMs, 4 * 60 * 60 * 1000);

    // Dynamic chatter rules: 1-3 minutes (60s to 180s) recurring interval
    assert.strictEqual(COMPANION_CONFIG.chatter.minIntervalMs, 60 * 1000);
    assert.strictEqual(COMPANION_CONFIG.chatter.maxIntervalMs, 180 * 1000);
    assert.strictEqual(COMPANION_CONFIG.chatter.bubbleDurationMs, 7000);

    // Storage keys defined
    assert.ok(COMPANION_CONFIG.storageKeys.positionDesktop);
    assert.ok(COMPANION_CONFIG.storageKeys.positionMobile);
    assert.ok(COMPANION_CONFIG.storageKeys.size);
    assert.ok(COMPANION_CONFIG.storageKeys.feedbackDraft);
  });

  test('2. Asset Manifest & PNG Presence On Disk', () => {
    const requiredPoses = ['excited', 'sipping', 'happy', 'curious', 'sleepy', 'playful', 'shy', 'grump'];
    
    for (const pose of requiredPoses) {
      assert.ok(COMPANION_POSES[pose], `Asset manifest must have pose: ${pose}`);
      const diskPath = path.join(projectRoot, 'public', COMPANION_POSES[pose].replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Pose file must exist on disk: ${diskPath}`);
      const stats = fs.statSync(diskPath);
      assert.ok(stats.size > 1000, `Pose file ${pose} must be non-trivial (>1KB, got ${stats.size} bytes)`);
    }

    // State to pose mapping verification
    assert.strictEqual(STATE_POSE_MAP.idle, 'excited');
    assert.strictEqual(STATE_POSE_MAP.sipping, 'sipping');
    assert.strictEqual(STATE_POSE_MAP.curious, 'curious');
    assert.strictEqual(STATE_POSE_MAP.listening, 'curious');
    assert.strictEqual(STATE_POSE_MAP.speaking, 'excited');
  });

  test('3. Focus Lock Manager & Exam Isolation Prioritization', () => {
    // Normal baseline
    assert.strictEqual(focusLockManager.getActivePolicy(), 'normal');
    assert.strictEqual(focusLockManager.isFocusModeActive(), false);

    // Acquire practice lock
    const releasePractice = focusLockManager.acquire('speaking_drill', 'focusedPractice');
    assert.strictEqual(focusLockManager.getActivePolicy(), 'focusedPractice');
    assert.strictEqual(focusLockManager.isFocusModeActive(), true);

    // Overlapping strict mock exam lock (strictest must win)
    const releaseStrict = focusLockManager.acquire('full_mock_test', 'strictMock');
    assert.strictEqual(focusLockManager.getActivePolicy(), 'strictMock');
    assert.strictEqual(focusLockManager.isStrictMockActive(), true);

    // Overlapping critical overlay lock
    const releaseCritical = focusLockManager.acquire('critical_auth', 'blockedByCriticalOverlay');
    assert.strictEqual(focusLockManager.getActivePolicy(), 'blockedByCriticalOverlay');

    // Release critical -> should fall back to strictMock
    releaseCritical();
    assert.strictEqual(focusLockManager.getActivePolicy(), 'strictMock');

    // Release strict -> should fall back to focusedPractice
    releaseStrict();
    assert.strictEqual(focusLockManager.getActivePolicy(), 'focusedPractice');

    // Release practice -> should return to normal
    releasePractice();
    assert.strictEqual(focusLockManager.getActivePolicy(), 'normal');
    assert.strictEqual(focusLockManager.isFocusModeActive(), false);
  });

  test('4. Audio Ownership Coordination', () => {
    // Default: companion can play audio if no exam is claiming it
    assert.strictEqual(focusLockManager.canCompanionPlayAudio(), true);

    // Speaking Studio claims audio
    focusLockManager.claimAudio('speakingStudio');
    assert.strictEqual(focusLockManager.canCompanionPlayAudio(), false);

    // Mock Exam claims audio
    focusLockManager.claimAudio('mockExam');
    assert.strictEqual(focusLockManager.canCompanionPlayAudio(), false);

    // Exam finishes and releases audio
    focusLockManager.releaseAudio('mockExam');
    assert.strictEqual(focusLockManager.canCompanionPlayAudio(), true);
  });

  test('5. Localization Tree Completeness (EN & UZ)', () => {
    const requiredKeys = [
      'name',
      'help',
      'feedback',
      'talk',
      'sendFeedback',
      'sendingFeedback',
      'startTalking',
      'listening',
      'thinking',
      'technicalHelp',
      'categoryBug',
      'categorySuggestion',
      'categoryOther',
      'messagePlaceholder',
      'settings',
      'sizeNormal',
      'sizeSmall',
      'sizeLarge',
      'hideCompanion'
    ];

    assert.ok(enDict.companion, 'en.js must have companion section');
    assert.ok(uzDict.companion, 'uz.js must have companion section');

    for (const key of requiredKeys) {
      assert.ok(enDict.companion[key], `en.js missing companion.${key}`);
      assert.ok(uzDict.companion[key], `uz.js missing companion.${key}`);
    }

    // Bilingual chatter phrases (1-3 minute companion prompts)
    for (let i = 1; i <= 5; i++) {
      assert.ok(enDict.companion[`chatter${i}`], `en.js missing companion.chatter${i}`);
      assert.ok(uzDict.companion[`chatter${i}`], `uz.js missing companion.chatter${i}`);
    }
    assert.ok(enDict.companion.chatter1.includes('how are you') && enDict.companion.chatter1.includes('Need help'));
    assert.ok(uzDict.companion.chatter1.includes('qalesiz') && uzDict.companion.chatter1.includes('Yordam kerakmi'));
  });

  test('6. Backend Feedback Route File & Validation Check', () => {
    const routePath = path.join(projectRoot, 'backend', 'routes', 'feedback.js');
    assert.ok(fs.existsSync(routePath), 'backend/routes/feedback.js must exist');

    const content = fs.readFileSync(routePath, 'utf8');
    assert.ok(content.includes("router.post('/',"), 'Must handle POST /');
    assert.ok(content.includes('validCategories'), 'Must validate categories');
    assert.ok(content.includes('2500'), 'Must enforce max message length of 2500 chars');
  });

  test('7. 3D Procedural Character Component & Index Export', () => {
    const compPath = path.join(projectRoot, 'src', 'features', 'companion', 'Cishya3DCharacter.jsx');
    assert.ok(fs.existsSync(compPath), 'Cishya3DCharacter.jsx must exist on disk');

    const indexPath = path.join(projectRoot, 'src', 'features', 'companion', 'index.js');
    const indexContent = fs.readFileSync(indexPath, 'utf8');
    assert.ok(indexContent.includes('Cishya3DCharacter'), 'companion index.js must export Cishya3DCharacter');
  });
});
