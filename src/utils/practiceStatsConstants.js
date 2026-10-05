/**
 * practiceStatsConstants.js
 * Default zero-practice baseline state and localStorage persistence helpers.
 * Ensures fresh accounts start with honest 0% readiness and Band — pending baseline,
 * never displaying fabricated statistics or default Band 7.5 scores.
 */

export const EMPTY_PRACTICE_STATS = {
  totalPracticed: 0,
  latestBand: null,
  topicCounts: {},
  history: [],
  criteriaScores: { fc: null, lr: null, gra: null, pr: null },
};

export function getStoredPracticeStats(userId) {
  try {
    const key = `cishya_practice_stats_${userId || 'guest'}`;
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    if (saved) {
      const parsed = JSON.parse(saved);
      if (typeof parsed.totalPracticed === 'number') {
        return {
          totalPracticed: parsed.totalPracticed,
          latestBand: parsed.latestBand ?? null,
          topicCounts: parsed.topicCounts || {},
          history: Array.isArray(parsed.history) ? parsed.history : [],
          criteriaScores: parsed.criteriaScores || { fc: null, lr: null, gra: null, pr: null },
        };
      }
    }
  } catch (e) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('Practice stats storage read error:', e);
    }
  }
  return { ...EMPTY_PRACTICE_STATS };
}
