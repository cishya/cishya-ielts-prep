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
    setDiagnostics(prev => {
      const next = { ...prev, sessionCount: prev.sessionCount + 1, lastUpdated: new Date().toISOString().split('T')[0] };
      ['fc', 'lr', 'gra', 'pr'].forEach(k => {
        const score = parseFloat(criteria[k]) || 0;
        const isWeak = score < (parseFloat(targetBand) - 0.5);
        next[k] = {
          score,
          issues: prev[k].issues,
          weight: isWeak ? prev[k].weight + 1 : Math.max(0, prev[k].weight - 1)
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
