import type { DashboardOverviewData } from '@/types/dashboard';

/**
 * Returns the current dashboard overview data.
 *
 * Until Firebase Firestore and domain collections are connected in Milestones 5–9,
 * this returns an honest empty state (zeros and empty lists) rather than fake statistics.
 */
export function getDashboardOverview(): DashboardOverviewData {
  return {
    metrics: {
      todayEventsCount: 0,
      openTasksCount: 0,
      completedTodayCount: 0,
      focusMinutesToday: 0,
    },
    todayEvents: [],
    priorityTasks: [],
  };
}
