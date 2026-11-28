import { describe, expect, it } from 'vitest';
import type { FocusSession, TaskItem } from '@/types/database';
import { calculateStreaks, computeStatisticsOverview } from '@/utils/statistics';

function makeSession(overrides: Partial<FocusSession> & { id: string; startedAt: string }): FocusSession {
  return {
    mode: 'focus',
    plannedMinutes: 25,
    actualSeconds: 1500,
    completed: true,
    taskId: null,
    endedAt: overrides.startedAt,
    createdAt: overrides.startedAt,
    ...overrides,
  };
}

function makeDoneTask(id: string, completedAt: string, priority: TaskItem['priority'] = 'medium'): TaskItem {
  return {
    id,
    title: `Task ${id}`,
    description: null,
    priority,
    status: 'done',
    projectId: null,
    category: null,
    dueDate: null,
    estimatedMinutes: 30,
    completedAt,
    createdAt: completedAt,
    updatedAt: completedAt,
  };
}

describe('statistics utilities', () => {
  const now = new Date(2026, 10, 27, 15, 0, 0); // 2026-11-27 15:00 local

  it('computes real focus minutes, counts short sessions as at least 1m, and excludes breaks', () => {
    const sessions: FocusSession[] = [
      makeSession({
        id: 's1',
        mode: 'focus',
        actualSeconds: 1500, // 25m
        startedAt: new Date(2026, 10, 27, 10, 0, 0).toISOString(),
      }),
      makeSession({
        id: 's2',
        mode: 'focus',
        actualSeconds: 15, // short partial session
        completed: false,
        startedAt: new Date(2026, 10, 26, 11, 0, 0).toISOString(),
      }),
      makeSession({
        id: 's3',
        mode: 'short_break',
        actualSeconds: 300,
        startedAt: new Date(2026, 10, 27, 10, 30, 0).toISOString(),
      }),
    ];

    const tasks: TaskItem[] = [
      makeDoneTask('t1', new Date(2026, 10, 27, 12, 0, 0).toISOString(), 'high'),
    ];

    const overview = computeStatisticsOverview(sessions, tasks, 'daily', now);

    expect(overview.totalPomodoroSessions).toBe(2);
    expect(overview.totalCompletedTasks).toBe(1);
    expect(overview.series).toHaveLength(14);

    // Day 2026-11-26 had a 15s focus session -> should display at least 1m, not 0m
    const yesterdayPoint = overview.series[overview.series.length - 2];
    expect(yesterdayPoint.focusMinutes).toBe(1);
    expect(yesterdayPoint.pomodoroSessions).toBe(1);

    const todayPoint = overview.series[overview.series.length - 1];
    expect(todayPoint.focusMinutes).toBe(25);
    expect(todayPoint.completedTasks).toBe(1);
  });

  it('calculates current and longest productivity streaks across consecutive days', () => {
    const sessions: FocusSession[] = [
      makeSession({ id: 'a', startedAt: new Date(2026, 10, 20, 9, 0, 0).toISOString() }),
      makeSession({ id: 'b', startedAt: new Date(2026, 10, 21, 9, 0, 0).toISOString() }),
      makeSession({ id: 'c', startedAt: new Date(2026, 10, 22, 9, 0, 0).toISOString() }),
      makeSession({ id: 'd', startedAt: new Date(2026, 10, 26, 9, 0, 0).toISOString() }),
      makeSession({ id: 'e', startedAt: new Date(2026, 10, 27, 9, 0, 0).toISOString() }),
    ];

    const streaks = calculateStreaks(sessions, [], now);
    expect(streaks.hasActivityToday).toBe(true);
    expect(streaks.currentStreakDays).toBe(2);
    expect(streaks.longestStreakDays).toBe(3);
    expect(streaks.activeDaysLast30).toBe(5);
  });
});
