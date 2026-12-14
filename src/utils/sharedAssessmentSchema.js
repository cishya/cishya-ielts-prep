/**
 * src/utils/sharedAssessmentSchema.js
 *
 * Client-side models, constants, and helper utilities for Stage 1 Shared Foundation.
 * Mirrors backend/models/sharedSchema.js with client-friendly helpers for UI and session state.
 */

export const SKILLS = Object.freeze(['reading', 'listening', 'writing', 'speaking']);
export const TEST_PROFILES = Object.freeze(['academic', 'general_training']);
export const SCOPES = Object.freeze(['drill', 'section', 'full_test']);
export const ATTEMPT_STATUSES = Object.freeze(['in_progress', 'submitted', 'grading', 'completed', 'failed']);
export const ATTEMPT_MODES = Object.freeze(['practice', 'timed_mock']);

export const SKILL_LABELS = Object.freeze({
  reading: 'Reading',
  listening: 'Listening',
  writing: 'Writing',
  speaking: 'Speaking',
});

export const SKILL_ICONS = Object.freeze({
  reading: '📖',
  listening: '🎧',
  writing: '✍️',
  speaking: '🎙️',
});

/**
 * Strips private grading data from questions on client if present
 */
export function sanitizeQuestionsForLearner(questions) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q) => {
    const clone = { ...q };
    delete clone.privateGradingData;
    delete clone.acceptedAnswers;
    delete clone.explanation;
    return clone;
  });
}

/**
 * Calculates remaining seconds from a deadline timestamp
 * @param {number|null} deadlineTimestamp
 * @returns {number} remaining seconds (>= 0)
 */
export function calculateRemainingSeconds(deadlineTimestamp) {
  if (!deadlineTimestamp || typeof deadlineTimestamp !== 'number') return null;
  const remainingMs = deadlineTimestamp - Date.now();
  return Math.max(0, Math.floor(remainingMs / 1000));
}

/**
 * Formats seconds as MM:SS or HH:MM:SS
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatTimeDisplay(totalSeconds) {
  if (totalSeconds == null || totalSeconds < 0) return '00:00';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Normalizes user text answers (trimming, lowercase, collapsing spaces)
 * @param {string} raw
 * @returns {string}
 */
export function normalizeLearnerAnswer(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}
