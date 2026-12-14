/**
 * src/hooks/useAttemptSession.js
 *
 * Client hook managing the lifecycle of an IELTS Attempt session across skills:
 * - Server-owned identity & state transitions (in_progress, submitted, grading, completed, failed)
 * - Server deadline countdown synchronization (survives page refreshes)
 * - Debounced autosave with version sequencing
 * - Local offline draft recovery
 * - Interruption reporting
 * - Idempotent submission guard
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateRemainingSeconds } from '../utils/sharedAssessmentSchema';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function useAttemptSession({
  skill,
  contentSetId,
  mode = 'practice',
  user = null,
  onComplete = null,
}) {
  const [attempt, setAttempt] = useState(null);
  const [contentSet, setContentSet] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error' | 'offline_cached'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const autosaveTimerRef = useRef(null);
  const localDraftKey = attempt?.attemptId ? `cishya_draft_${attempt.attemptId}` : null;
  const versionRef = useRef(1);

  // Sync remaining seconds with server deadline
  useEffect(() => {
    if (!attempt?.deadlineTimestamp || attempt.status !== 'in_progress') {
      setRemainingSeconds(null);
      return;
    }

    const updateTimer = () => {
      const remaining = calculateRemainingSeconds(attempt.deadlineTimestamp);
      setRemainingSeconds(remaining);
      if (remaining <= 0) {
        // Mock deadline reached
        setAttempt((prev) => (prev ? { ...prev, isDeadlineExpired: true } : prev));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [attempt?.deadlineTimestamp, attempt?.status]);

  /**
   * Starts a new attempt or resumes an existing one
   */
  const startSession = useCallback(async (targetContentSetId = contentSetId, targetMode = mode) => {
    setError(null);
    try {
      const token = user?.token || null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/attempts/start`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          skill,
          contentSetId: targetContentSetId,
          mode: targetMode,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to initialize session.');
      }

      setAttempt(data.attempt);
      setContentSet(data.contentSet);
      versionRef.current = data.attempt.autosaveVersion || 1;
      setResult(null);

      // Check for cached local draft recovery
      const draftKey = `cishya_draft_${data.attempt.attemptId}`;
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          if (parsed.answers) {
            setAttempt((prev) => ({ ...prev, answers: { ...prev.answers, ...parsed.answers } }));
          }
        } catch {}
      }

      return data;
    } catch (err) {
      console.error('[useAttemptSession] Start failed:', err);
      setError(err.message);
      return null;
    }
  }, [skill, contentSetId, mode, user]);

  /**
   * Debounced autosave
   */
  const triggerAutosave = useCallback(async (updatedAnswers, updatedEssay) => {
    if (!attempt?.attemptId || attempt.status !== 'in_progress') return;

    setSaveStatus('saving');
    versionRef.current += 1;
    const saveVersion = versionRef.current;

    // Cache locally immediately for offline recovery
    try {
      localStorage.setItem(localDraftKey, JSON.stringify({
        answers: updatedAnswers,
        essayRevision: updatedEssay,
        version: saveVersion,
        timestamp: Date.now(),
      }));
    } catch {}

    try {
      const token = user?.token || null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/attempts/${attempt.attemptId}/autosave`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          autosaveVersion: saveVersion,
          answers: updatedAnswers,
          essayRevision: updatedEssay,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSaveStatus('saved');
      } else if (res.status === 409) {
        // Stale version rejected
        console.warn('[useAttemptSession] Stale save rejected by server.');
        setSaveStatus('error');
      } else {
        setSaveStatus('offline_cached');
      }
    } catch (err) {
      console.warn('[useAttemptSession] Autosave network failure, draft cached locally:', err);
      setSaveStatus('offline_cached');
    }
  }, [attempt?.attemptId, attempt?.status, localDraftKey, user]);

  /**
   * Updates answer for a specific question ID
   */
  const updateAnswer = useCallback((questionId, value) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const newAnswers = {
        ...prev.answers,
        [questionId]: {
          value,
          updatedAt: Date.now(),
        },
      };

      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = setTimeout(() => {
        triggerAutosave(newAnswers, prev.essayRevision);
      }, 1200);

      return { ...prev, answers: newAnswers };
    });
  }, [triggerAutosave]);

  /**
   * Updates essay texts (Task 1 / Task 2) with word counts
   */
  const updateEssay = useCallback(({ task1Text, task2Text }) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const t1 = task1Text ?? prev.essayRevision?.task1Text ?? '';
      const t2 = task2Text ?? prev.essayRevision?.task2Text ?? '';

      const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;

      const newEssay = {
        task1Text: t1,
        task2Text: t2,
        wordCounts: {
          task1: countWords(t1),
          task2: countWords(t2),
        },
      };

      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = setTimeout(() => {
        triggerAutosave(prev.answers, newEssay);
      }, 1500);

      return { ...prev, essayRevision: newEssay };
    });
  }, [triggerAutosave]);

  /**
   * Submits the attempt for grading
   */
  const submitAttempt = useCallback(async () => {
    if (!attempt?.attemptId || isSubmitting) return null;
    setIsSubmitting(true);
    setError(null);

    try {
      const token = user?.token || null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/attempts/${attempt.attemptId}/submit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          finalAnswers: attempt.answers,
          finalEssayRevision: attempt.essayRevision,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Submission failed.');
      }

      setResult(data.result);
      setAttempt((prev) => (prev ? { ...prev, status: 'completed' } : prev));
      setSaveStatus('saved');

      // Clear local draft upon confirmed server save
      if (localDraftKey) {
        try { localStorage.removeItem(localDraftKey); } catch {}
      }

      if (onComplete) {
        onComplete(data.result);
      }

      return data.result;
    } catch (err) {
      console.error('[useAttemptSession] Submit error:', err);
      setError(err.message);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [attempt, isSubmitting, localDraftKey, user, onComplete]);

  /**
   * Records a technical interruption
   */
  const recordInterruption = useCallback(async (reason) => {
    if (!attempt?.attemptId) return;
    try {
      const token = user?.token || null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await fetch(`${API_BASE}/api/attempts/${attempt.attemptId}/interruption`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason }),
      });
    } catch (err) {
      console.warn('[useAttemptSession] Failed to record interruption:', err);
    }
  }, [attempt?.attemptId, user]);

  return {
    attempt,
    contentSet,
    remainingSeconds,
    saveStatus,
    isSubmitting,
    result,
    error,
    startSession,
    updateAnswer,
    updateEssay,
    submitAttempt,
    recordInterruption,
  };
}
