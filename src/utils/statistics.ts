import {
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns';
import type { TaskPriority } from '@/types/dashboard';
import type { FocusSession, TaskItem } from '@/types/database';
import type {
  PriorityBreakdownItem,
  StatisticsOverview,
  StatsChartPoint,
  StatsPeriod,
  StreakStats,
} from '@/types/statistics';
import { getLocalDateKey } from '@/utils/date';
import { PRIORITY_LABELS } from '@/utils/tasks';

function parseDateSafe(iso: string | null | undefined): Date | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getFocusSessionsOnly(sessions: readonly FocusSession[]): FocusSession[] {
  return sessions.filter((s) => s.mode === 'focus' && s.actualSeconds > 0);
}

function secondsToDisplayMinutes(seconds: number): number {
  if (seconds <= 0) {
    return 0;
  }
  return Math.max(1, Math.round(seconds / 60));
}

export function calculateStreaks(
  sessions: readonly FocusSession[],
  tasks: readonly TaskItem[],
  now: Date = new Date(),
): StreakStats {
  const activeDayKeys = new Set<string>();

  for (const session of getFocusSessionsOnly(sessions)) {
    const started = parseDateSafe(session.startedAt);
    if (started) {
      activeDayKeys.add(getLocalDateKey(started));
    }
  }

  for (const task of tasks) {
    if (task.status === 'done') {
      const completed = parseDateSafe(task.completedAt);
      if (completed) {
        activeDayKeys.add(getLocalDateKey(completed));
      }
    }
  }

  const today = startOfDay(now);
  const todayKey = getLocalDateKey(today);
  const hasActivityToday = activeDayKeys.has(todayKey);

  // Current streak: count backwards from today (or yesterday if today not yet logged)
  let currentStreakDays = 0;
  let cursor = hasActivityToday ? today : subDays(today, 1);
  while (activeDayKeys.has(getLocalDateKey(cursor))) {
    currentStreakDays += 1;
    cursor = subDays(cursor, 1);
  }

  // Longest streak across all recorded active dates
  const sortedKeys = Array.from(activeDayKeys).sort();
  let longestStreakDays = 0;
  let running = 0;
  let previousDate: Date | null = null;

  for (const key of sortedKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const currentDate = new Date(y, (m ?? 1) - 1, d ?? 1);
    if (previousDate) {
      const diffDays = Math.round(
        (currentDate.getTime() - previousDate.getTime()) / (24 * 60 * 60 * 1000),
      );
      running = diffDays === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestStreakDays) {
      longestStreakDays = running;
    }
    previousDate = currentDate;
  }

  // Active days in the last 30 days
  const last30Start = subDays(today, 29);
  const last30Days = eachDayOfInterval({ start: last30Start, end: today });
  const activeDaysLast30 = last30Days.filter((day) =>
    activeDayKeys.has(getLocalDateKey(day)),
  ).length;

  return {
    currentStreakDays,
    longestStreakDays,
    activeDaysLast30,
    hasActivityToday,
  };
}

function buildDailySeries(
  focusSessions: readonly FocusSession[],
  completedTasks: readonly TaskItem[],
  now: Date,
): StatsChartPoint[] {
  const today = startOfDay(now);
  const days = eachDayOfInterval({ start: subDays(today, 13), end: today });

  const focusMap = new Map<string, { seconds: number; count: number }>();
  for (const session of focusSessions) {
    const started = parseDateSafe(session.startedAt);
    if (!started) continue;
    const key = getLocalDateKey(started);
    const prev = focusMap.get(key) ?? { seconds: 0, count: 0 };
    focusMap.set(key, {
      seconds: prev.seconds + session.actualSeconds,
      count: prev.count + 1,
    });
  }

  const taskMap = new Map<string, number>();
  for (const task of completedTasks) {
    const completed = parseDateSafe(task.completedAt);
    if (!completed) continue;
    const key = getLocalDateKey(completed);
    taskMap.set(key, (taskMap.get(key) ?? 0) + 1);
  }

  return days.map((day) => {
    const key = getLocalDateKey(day);
    const focus = focusMap.get(key);
    return {
      key,
      label: format(day, 'MMM d'),
      focusMinutes: focus ? secondsToDisplayMinutes(focus.seconds) : 0,
      completedTasks: taskMap.get(key) ?? 0,
      pomodoroSessions: focus?.count ?? 0,
    };
  });
}

function buildWeeklySeries(
  focusSessions: readonly FocusSession[],
  completedTasks: readonly TaskItem[],
  now: Date,
): StatsChartPoint[] {
  const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weeks = eachWeekOfInterval(
    { start: subWeeks(currentWeekStart, 7), end: currentWeekStart },
    { weekStartsOn: 1 },
  );

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    let seconds = 0;
    let sessionsCount = 0;
    let tasksCount = 0;

    for (const session of focusSessions) {
      const started = parseDateSafe(session.startedAt);
      if (started && isWithinInterval(started, { start: weekStart, end: weekEnd })) {
        seconds += session.actualSeconds;
        sessionsCount += 1;
      }
    }

    for (const task of completedTasks) {
      const completed = parseDateSafe(task.completedAt);
      if (completed && isWithinInterval(completed, { start: weekStart, end: weekEnd })) {
        tasksCount += 1;
      }
    }

    return {
      key: getLocalDateKey(weekStart),
      label: format(weekStart, 'MMM d'),
      focusMinutes: secondsToDisplayMinutes(seconds),
      completedTasks: tasksCount,
      pomodoroSessions: sessionsCount,
    };
  });
}

function buildMonthlySeries(
  focusSessions: readonly FocusSession[],
  completedTasks: readonly TaskItem[],
  now: Date,
): StatsChartPoint[] {
  const currentMonthStart = startOfMonth(now);
  const months = eachMonthOfInterval({
    start: subMonths(currentMonthStart, 5),
    end: currentMonthStart,
  });

  return months.map((monthStart) => {
    const monthEnd = endOfMonth(monthStart);
    let seconds = 0;
    let sessionsCount = 0;
    let tasksCount = 0;

    for (const session of focusSessions) {
      const started = parseDateSafe(session.startedAt);
      if (started && isWithinInterval(started, { start: monthStart, end: monthEnd })) {
        seconds += session.actualSeconds;
        sessionsCount += 1;
      }
    }

    for (const task of completedTasks) {
      const completed = parseDateSafe(task.completedAt);
      if (completed && isWithinInterval(completed, { start: monthStart, end: monthEnd })) {
        tasksCount += 1;
      }
    }

    return {
      key: format(monthStart, 'yyyy-MM'),
      label: format(monthStart, 'MMM yyyy'),
      focusMinutes: secondsToDisplayMinutes(seconds),
      completedTasks: tasksCount,
      pomodoroSessions: sessionsCount,
    };
  });
}

export function computeStatisticsOverview(
  sessions: readonly FocusSession[],
  tasks: readonly TaskItem[],
  period: StatsPeriod,
  now: Date = new Date(),
): StatisticsOverview {
  const focusSessions = getFocusSessionsOnly(sessions);
  const completedTasks = tasks.filter((task) => task.status === 'done');

  const totalFocusSeconds = focusSessions.reduce((sum, s) => sum + s.actualSeconds, 0);
  const totalFocusMinutes = secondsToDisplayMinutes(totalFocusSeconds);
  const totalPomodoroSessions = focusSessions.length;
  const averageSessionMinutes =
    totalPomodoroSessions > 0 ? Math.max(1, Math.round(totalFocusMinutes / totalPomodoroSessions)) : 0;

  let series: StatsChartPoint[];
  if (period === 'daily') {
    series = buildDailySeries(focusSessions, completedTasks, now);
  } else if (period === 'weekly') {
    series = buildWeeklySeries(focusSessions, completedTasks, now);
  } else {
    series = buildMonthlySeries(focusSessions, completedTasks, now);
  }

  const periodFocusMinutes = series.reduce((sum, point) => sum + point.focusMinutes, 0);
  const periodCompletedTasks = series.reduce((sum, point) => sum + point.completedTasks, 0);
  const periodPomodoroSessions = series.reduce((sum, point) => sum + point.pomodoroSessions, 0);

  const priorities: readonly TaskPriority[] = ['urgent', 'high', 'medium', 'low'];
  const priorityBreakdown: PriorityBreakdownItem[] = priorities.map((priority) => ({
    priority,
    label: PRIORITY_LABELS[priority],
    completedCount: tasks.filter((t) => t.priority === priority && t.status === 'done').length,
    openCount: tasks.filter((t) => t.priority === priority && t.status !== 'done').length,
  }));

  return {
    totalFocusMinutes,
    totalCompletedTasks: completedTasks.length,
    totalPomodoroSessions,
    averageSessionMinutes,
    periodFocusMinutes,
    periodCompletedTasks,
    periodPomodoroSessions,
    series,
    streaks: calculateStreaks(sessions, tasks, now),
    priorityBreakdown,
  };
}
