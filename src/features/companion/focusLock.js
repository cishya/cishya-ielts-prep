/**
 * src/features/companion/focusLock.js
 * Central Focus Lock Manager for exam isolation and focus policy.
 * 
 * Supports overlapping locks: strictest active policy wins.
 * Policies:
 * - 'normal': Standard open exploration
 * - 'focusedPractice': Untimed or formative drill (e.g. speaking studio practice, reading drill)
 * - 'strictMock': Server-enforced timed exam (strict mock reading, listening, writing, speaking)
 * - 'blockedByCriticalOverlay': System auth modal or full-screen diagnostic blocking
 */

class FocusLockManager {
  constructor() {
    this.locks = new Map(); // id -> { reason, policy }
    this.listeners = new Set();
    this.audioOwner = null; // 'speakingStudio' | 'mockExam' | 'companion' | null
    this.audioListeners = new Set();
  }

  /**
   * Acquire a focus lock. Returns an idempotent release function.
   * @param {string} reason - e.g. 'speaking_recording', 'mock_reading_section', 'timed_writing'
   * @param {'focusedPractice' | 'strictMock' | 'blockedByCriticalOverlay'} policy
   * @returns {() => void} release callback
   */
  acquire(reason, policy = 'focusedPractice') {
    const id = 'lock_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    this.locks.set(id, { reason, policy });
    this._notify();

    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.locks.delete(id);
      this._notify();
    };
  }

  /**
   * Resolve the active policy. The strictest active policy wins.
   * Priority: blockedByCriticalOverlay > strictMock > focusedPractice > normal
   */
  getActivePolicy() {
    if (this.locks.size === 0) return 'normal';

    let hasCritical = false;
    let hasStrict = false;
    let hasPractice = false;

    for (const lock of this.locks.values()) {
      if (lock.policy === 'blockedByCriticalOverlay') hasCritical = true;
      else if (lock.policy === 'strictMock') hasStrict = true;
      else if (lock.policy === 'focusedPractice') hasPractice = true;
    }

    if (hasCritical) return 'blockedByCriticalOverlay';
    if (hasStrict) return 'strictMock';
    if (hasPractice) return 'focusedPractice';
    return 'normal';
  }

  getActiveReasons() {
    return Array.from(this.locks.values()).map(l => l.reason);
  }

  isFocusModeActive() {
    const policy = this.getActivePolicy();
    return policy === 'focusedPractice' || policy === 'strictMock';
  }

  isStrictMockActive() {
    return this.getActivePolicy() === 'strictMock';
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _notify() {
    const policy = this.getActivePolicy();
    this.listeners.forEach(fn => {
      try {
        fn(policy);
      } catch (e) {
        console.error('FocusLock listener error:', e);
      }
    });
  }

  // Audio ownership management
  claimAudio(owner) {
    // Exam audio (speakingStudio, mockExam) always takes precedence over companion
    this.audioOwner = owner;
    this.audioListeners.forEach(fn => fn(owner));
  }

  releaseAudio(owner) {
    if (this.audioOwner === owner) {
      this.audioOwner = null;
      this.audioListeners.forEach(fn => fn(null));
    }
  }

  canCompanionPlayAudio() {
    return this.audioOwner === null || this.audioOwner === 'companion';
  }

  subscribeAudio(listener) {
    this.audioListeners.add(listener);
    return () => this.audioListeners.delete(listener);
  }
}

export const focusLockManager = new FocusLockManager();

/**
 * React hook to listen to active focus policy
 */
import { useState, useEffect } from 'react';

export function useFocusPolicy() {
  const [policy, setPolicy] = useState(() => focusLockManager.getActivePolicy());

  useEffect(() => {
    return focusLockManager.subscribe((newPolicy) => {
      setPolicy(newPolicy);
    });
  }, []);

  return policy;
}
