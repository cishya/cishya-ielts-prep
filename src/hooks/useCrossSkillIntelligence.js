/**
 * src/hooks/useCrossSkillIntelligence.js
 *
 * Client hook connecting to Cishya Stage 5 Cross-Skill Intelligence Engine:
 * - Fetches verified learning observations across 4 skills (Reading, Listening, Writing, Speaking)
 * - Retrieves up to 3 prioritized action recommendations pointing to published content
 * - Computes full 4-skill mock bundle score with official IELTS quarter-band rounding
 * - Auto-refreshes when locale or user changes
 */

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from '../context/LanguageContext';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function useCrossSkillIntelligence(user = null) {
  const { language } = useTranslation();
  const [observations, setObservations] = useState([]);
  const [prioritizedActions, setPrioritizedActions] = useState([]);
  const [bundleScore, setBundleScore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPlan = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const uid = user?.uid || 'guest_anonymous';
      const locale = language === 'uz' ? 'uz' : 'en';

      const res = await fetch(`${API_BASE}/api/intelligence/plan?uid=${encodeURIComponent(uid)}&locale=${locale}`);
      const data = await res.json();

      if (data?.success) {
        setObservations(data.observations || []);
        setPrioritizedActions(data.prioritizedActions || []);
        setBundleScore(data.bundleScore || null);
      } else {
        throw new Error(data?.message || 'Failed to fetch intelligence plan');
      }
    } catch (err) {
      console.warn('[useCrossSkillIntelligence] Fetch warning:', err.message);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, language]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  return {
    observations,
    prioritizedActions,
    bundleScore,
    isLoading,
    error,
    refreshIntelligence: fetchPlan,
  };
}
