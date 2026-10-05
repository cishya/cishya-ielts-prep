import { useState, useEffect, useCallback } from 'react';

const TASK_DEFINITIONS = {
  'part1-drill':   { label: 'Part 1 Topic Drill',       criterion: 'fc',  duration: 15, nav: { tab: 'part1' },           badge: null },
  'part2-story':   { label: 'Part 2 Master Story',      criterion: 'lr',  duration: 15, nav: { tab: 'master-stories' },  badge: null },
  'part3-discuss': { label: 'Part 3 Discussion',        criterion: 'fc',  duration: 15, nav: { tab: 'part3' },           badge: null },
  'vocab-tfm':     { label: 'Vocab Transformer',        criterion: 'lr',  duration: 10, nav: { modal: 'vocab' },         badge: null },
  'shadowing':     { label: 'Shadowing Lab',            criterion: 'pr',  duration: 30, nav: { tab: 'shadowing' },       badge: null },
  'grammar-coach': { label: 'Grammar Coach',            criterion: 'gra', duration: 15, nav: { modal: 'grammar' },       badge: 'weak' },
  'connected':     { label: 'Connected Speech Gym',     criterion: 'pr',  duration: 15, nav: { modal: 'connected' },     badge: 'weak' },
  'survival':      { label: 'Fluency Survival Arcade',  criterion: 'fc',  duration: 10, nav: { modal: 'survival' },      badge: 'weak' },
  'ai-partner':    { label: 'AI Partner Session',       criterion: 'fc',  duration: 30, nav: { modal: 'ai-partner' },    badge: 'weak' },
  'mock-exam':     { label: 'Full Mock Exam',           criterion: 'all', duration: 15, nav: { tab: 'mock-exam' },        badge: 'weekly' },
  'mock-sprint':   { label: 'Sprint Mock Exam',         criterion: 'all', duration: 15, nav: { tab: 'mock-exam' },        badge: 'weekly' },
};

// Maps a weak criterion to its primary training task
const CONDITIONAL_TASK_MAP = {
  gra: 'grammar-coach',
  pr:  'connected',
  fc:  'survival',
  lr:  'vocab-tfm'
};

function daysBetween(a, b) {
  return Math.max(0, Math.ceil((new Date(b) - new Date(a)) / 86400000));
}

function buildPlan(user, diagnostics) {
  const todayStr = new Date().toISOString().split('T')[0];
  const daysLeft = user?.examDate ? daysBetween(todayStr, user.examDate) : 60;
  const phase = daysLeft > 45 ? 'foundation' : daysLeft > 14 ? 'intensive' : 'sprint';
  const dayOfWeek = new Date().getDay();

  const baseIds = ['part1-drill', 'part2-story', 'part3-discuss', 'vocab-tfm', 'shadowing'];

  // Top 2 weak criteria drive conditional tasks
  const weakCriteria = ['fc', 'lr', 'gra', 'pr']
    .filter(k => diagnostics?.[k]?.weight > 0)
    .sort((a, b) => (diagnostics[b]?.weight || 0) - (diagnostics[a]?.weight || 0))
    .slice(0, 2);

  const conditionalIds = weakCriteria
    .map(k => CONDITIONAL_TASK_MAP[k])
    .filter(id => id && !baseIds.includes(id));

  // Weekly mock on Monday (and Thursday for sprint phase)
  const weeklyIds = [];
  if (dayOfWeek === 1) weeklyIds.push('mock-exam');
  if (phase === 'sprint' && dayOfWeek === 4) weeklyIds.push('mock-sprint');

  const allIds = [...baseIds, ...conditionalIds, ...weeklyIds];
  return {
    generatedDate: todayStr,
    phase,
    daysLeft,
    tasks: allIds.map(id => ({ id, ...TASK_DEFINITIONS[id], done: false }))
  };
}

const DEFAULT_PLAN = { generatedDate: null, phase: 'foundation', daysLeft: 60, tasks: [] };

export function useDailyPlan(user, diagnostics) {
  const [dailyPlan, setDailyPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_daily_plan');
      return saved ? JSON.parse(saved) : DEFAULT_PLAN;
    } catch { return DEFAULT_PLAN; }
  });

  useEffect(() => {
    localStorage.setItem('cishya_daily_plan', JSON.stringify(dailyPlan));
  }, [dailyPlan]);

  // Auto-reset at the start of each new day
  useEffect(() => {
    if (!user?.onboardingDone) return;
    const today = new Date().toISOString().split('T')[0];
    if (dailyPlan.generatedDate !== today) {
      setDailyPlan(buildPlan(user, diagnostics));
    }
  }, [user?.onboardingDone, user?.examDate]);

  const markTaskDone = useCallback((taskId) => {
    setDailyPlan(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, done: true } : t)
    }));
  }, []);

  const regeneratePlan = useCallback(() => {
    if (user?.onboardingDone) {
      setDailyPlan(buildPlan(user, diagnostics));
    }
  }, [user, diagnostics]);

  const completedCount = dailyPlan.tasks.filter(t => t.done).length;
  const totalCount = dailyPlan.tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { dailyPlan, markTaskDone, regeneratePlan, completedCount, totalCount, progressPct };
}
