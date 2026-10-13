import { useState, useEffect } from 'react';

const DEFAULT_STREAK = {
  count: 0,
  lastCompletedDate: null,
  longestStreak: 0,
  weeklyMocks: [false, false, false]
};

export function useStreak() {
  const [streak, setStreak] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_streak');
      return saved ? JSON.parse(saved) : DEFAULT_STREAK;
    } catch { return DEFAULT_STREAK; }
  });

  useEffect(() => {
    localStorage.setItem('cishya_streak', JSON.stringify(streak));
  }, [streak]);

  const today = new Date().toISOString().split('T')[0];

  const incrementStreak = () => {
    setStreak(prev => {
      const newCount = prev.count + 1;
      return {
        ...prev,
        count: newCount,
        lastCompletedDate: today,
        longestStreak: Math.max(newCount, prev.longestStreak)
      };
    });
  };

  const breakStreak = () => setStreak(prev => ({ ...prev, count: 0 }));

  const markMockDoneThisWeek = () => {
    setStreak(prev => {
      const mocks = Array.isArray(prev?.weeklyMocks) ? [...prev.weeklyMocks] : [false, false, false];
      const firstFalse = mocks.indexOf(false);
      if (firstFalse !== -1) mocks[firstFalse] = true;
      return { ...prev, weeklyMocks: mocks };
    });
  };

  const isAtRisk = () => {
    const last = streak.lastCompletedDate;
    if (!last) return false;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return last === yesterday.toISOString().split('T')[0];
  };

  return { streak, incrementStreak, breakStreak, markMockDoneThisWeek, isAtRisk };
}
