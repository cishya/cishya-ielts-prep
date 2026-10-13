import { useState, useEffect } from 'react';

const DEFAULT_DIAGNOSTICS = {
  fc:  { score: null, issues: [], weight: 0 },
  lr:  { score: null, issues: [], weight: 0 },
  gra: { score: null, issues: [], weight: 0 },
  pr:  { score: null, issues: [], weight: 0 },
  lastUpdated: null,
  sessionCount: 0
};

export function useDiagnostics() {
  const [diagnostics, setDiagnostics] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_ai_diagnostics');
      return saved ? JSON.parse(saved) : DEFAULT_DIAGNOSTICS;
    } catch { return DEFAULT_DIAGNOSTICS; }
  });

  useEffect(() => {
    localStorage.setItem('cishya_ai_diagnostics', JSON.stringify(diagnostics));
  }, [diagnostics]);

  // Update from a mock exam result: criteria = { fc, lr, gra, pr } each scored 1-9
  const updateFromMockScore = (criteria, targetBand) => {
    if (!criteria) return;
    setDiagnostics(prev => {
      const current = prev || DEFAULT_DIAGNOSTICS;
      const next = {
        ...current,
        sessionCount: (current.sessionCount || 0) + 1,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      ['fc', 'lr', 'gra', 'pr'].forEach(k => {
        const rawScore = criteria[k]?.band ?? criteria[k]?.score ?? criteria[k];
        const score = parseFloat(rawScore) || 0;
        const isWeak = score > 0 && score < (parseFloat(targetBand) - 0.5);
        const prevCrit = current[k] || { score: null, issues: [], weight: 0 };
        next[k] = {
          score: score > 0 ? score : prevCrit.score,
          issues: Array.isArray(prevCrit.issues) ? prevCrit.issues : [],
          weight: isWeak ? (prevCrit.weight || 0) + 1 : Math.max(0, (prevCrit.weight || 0) - 1)
        };
      });
      return next;
    });
  };

  // Append AI-detected issues to a criterion
  const addIssues = (criterion, newIssues) => {
    setDiagnostics(prev => ({
      ...prev,
      [criterion]: {
        ...prev[criterion],
        issues: [...(prev[criterion]?.issues || []), ...newIssues].slice(-10),
        weight: (prev[criterion]?.weight || 0) + 1
      }
    }));
  };

  // Get top N weakest criteria sorted by weight
  const getWeakCriteria = (n = 2) => {
    return ['fc', 'lr', 'gra', 'pr']
      .filter(k => diagnostics[k]?.weight > 0)
      .sort((a, b) => (diagnostics[b]?.weight || 0) - (diagnostics[a]?.weight || 0))
      .slice(0, n);
  };

  const resetDiagnostics = () => setDiagnostics(DEFAULT_DIAGNOSTICS);

  return { diagnostics, updateFromMockScore, addIssues, getWeakCriteria, resetDiagnostics };
}
