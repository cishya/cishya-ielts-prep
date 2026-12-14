/**
 * backend/routes/intelligence.js
 *
 * Stage 5: Cross-Skill Diagnostic Intelligence API
 *
 * Endpoints:
 * - GET /api/intelligence/plan?uid=...&locale=en|uz
 *     Returns verified learning observations, top 3 prioritized action recommendations,
 *     and 4-skill full mock bundle status.
 * - GET /api/intelligence/bundle?uid=...
 *     Returns the authoritative 4-skill full mock bundle overall score calculation.
 */

import express from 'express';
import { getUserResults } from '../services/attemptStore.js';
import {
  aggregateCrossSkillObservations,
  generatePrioritizedActionPlan,
  calculateFullMockBundleScore,
} from '../services/crossSkillIntelligence.js';

const router = express.Router();

/**
 * GET /api/intelligence/plan
 */
router.get('/plan', (req, res) => {
  try {
    const uid = req.query.uid || req.user?.uid || 'guest_anonymous';
    const locale = req.query.locale === 'uz' ? 'uz' : 'en';

    // 1. Fetch user's historical authoritative results
    const results = getUserResults(uid);

    // 2. Aggregate verified observations across Reading, Listening, Writing, Speaking
    const observations = aggregateCrossSkillObservations(results);

    // 3. Generate up to 3 prioritized actions pointing to published content
    const prioritizedActions = generatePrioritizedActionPlan({
      observations,
      locale,
    });

    // 4. Resolve latest mock results for 4-skill bundle score
    const latestListening = results.find((r) => r.skill === 'listening');
    const latestReading = results.find((r) => r.skill === 'reading');
    const latestWriting = results.find((r) => r.skill === 'writing');
    const latestSpeaking = results.find((r) => r.skill === 'speaking');

    const bundleScore = calculateFullMockBundleScore({
      listeningResult: latestListening,
      readingResult: latestReading,
      writingResult: latestWriting,
      speakingResult: latestSpeaking,
    });

    res.json({
      success: true,
      observations,
      prioritizedActions,
      bundleScore,
      updatedAt: Date.now(),
    });
  } catch (err) {
    console.error('[intelligence] Plan generation error:', err);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: err.message,
    });
  }
});

/**
 * GET /api/intelligence/bundle
 */
router.get('/bundle', (req, res) => {
  try {
    const uid = req.query.uid || req.user?.uid || 'guest_anonymous';
    const results = getUserResults(uid);

    const latestListening = results.find((r) => r.skill === 'listening');
    const latestReading = results.find((r) => r.skill === 'reading');
    const latestWriting = results.find((r) => r.skill === 'writing');
    const latestSpeaking = results.find((r) => r.skill === 'speaking');

    const bundleScore = calculateFullMockBundleScore({
      listeningResult: latestListening,
      readingResult: latestReading,
      writingResult: latestWriting,
      speakingResult: latestSpeaking,
    });

    res.json({
      success: true,
      bundleScore,
    });
  } catch (err) {
    console.error('[intelligence] Bundle score error:', err);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: err.message,
    });
  }
});

export default router;
