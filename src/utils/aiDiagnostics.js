/**
 * Derives weak criteria codes from mock exam criteria scores vs target band.
 * Returns array like: ['gra', 'fc']
 */
export function detectWeakPointsFromMock(criteria, targetBand) {
  const target = parseFloat(targetBand) || 7.5;
  const threshold = target - 0.5;
  return ['fc', 'lr', 'gra', 'pr'].filter(k => {
    const score = parseFloat(criteria?.[k]);
    return !isNaN(score) && score < threshold;
  });
}

/**
 * Display metadata for each IELTS Speaking criterion
 */
export const CRITERION_LABELS = {
  fc:  { label: 'Fluency & Coherence',      color: 'var(--accent-cyan)',    short: 'FC' },
  lr:  { label: 'Lexical Resource',          color: 'var(--accent-purple)',  short: 'LR' },
  gra: { label: 'Grammatical Range',         color: 'var(--accent-emerald)', short: 'GRA' },
  pr:  { label: 'Pronunciation & Connected', color: 'var(--accent-rose)',    short: 'PR' },
};

/**
 * Build an AI Diagnostic note from a mock exam result.
 * Saved automatically to the user's Notes with type 'AI Diagnostic'.
 */
export function buildDiagnosticNote(mockScore, weakPoints) {
  const criteria = mockScore?.criteria || {};
  const lines = [];

  ['fc', 'lr', 'gra', 'pr'].forEach(k => {
    const score = parseFloat(criteria[k]);
    const info = CRITERION_LABELS[k];
    if (!isNaN(score)) {
      if (score >= 7.5) {
        lines.push(`✅ ${info.label}: Band ${score} — strong performance`);
      } else {
        lines.push(`⚠️ ${info.label}: Band ${score} — needs focus`);
      }
    }
  });

  const focusText = weakPoints.map(k => CRITERION_LABELS[k]?.label).join(', ');
  lines.push('');
  lines.push(
    weakPoints.length > 0
      ? `🎯 Tomorrow: Focus on ${focusText}`
      : '🎯 All criteria above threshold — maintain your momentum!'
  );

  return {
    id: 'diag_' + Date.now(),
    topic: 'AI Diagnostic — Mock Exam',
    type: 'AI Diagnostic',
    text: lines.join('\n'),
    meaning: `Band ${mockScore?.overallBand || '?'} — Auto-generated after Mock Exam`,
    example: '',
    savedAt: new Date().toLocaleDateString('en-GB')
  };
}
