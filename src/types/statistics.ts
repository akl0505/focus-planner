import type { TaskPriority } from '@/types/dashboard';

export type StatsPeriod = 'daily' | 'weekly' | 'monthly';

export interface StatsChartPoint {
  key: string;
  label: string;
  focusMinutes: number;
  completedTasks: number;
  pomodoroSessions: number;
}

export interface StreakStats {
  currentStreakDays: number;
  longestStreakDays: number;
  activeDaysLast30: number;
  hasActivityToday: boolean;
}

export interface PriorityBreakdownItem {
  priority: TaskPriority;
  label: string;
  completedCount: number;
  openCount: number;
}

export interface StatisticsOverview {
  totalFocusMinutes: number;
  totalCompletedTasks: number;
  totalPomodoroSessions: number;
  averageSessionMinutes: number;
  periodFocusMinutes: number;
  periodCompletedTasks: number;
  periodPomodoroSessions: number;
  series: StatsChartPoint[];
  streaks: StreakStats;
  priorityBreakdown: PriorityBreakdownItem[];
}
