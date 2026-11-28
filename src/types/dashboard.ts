export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export interface DashboardEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string;
}

export interface DashboardTask {
  id: string;
  title: string;
  priority: TaskPriority;
  estimatedMinutes: number | null;
  dueDate: string | null;
  projectName: string | null;
  completed: boolean;
}

export interface DashboardSummaryMetrics {
  todayEventsCount: number;
  openTasksCount: number;
  completedTodayCount: number;
  focusMinutesToday: number;
}

export interface DashboardOverviewData {
  metrics: DashboardSummaryMetrics;
  todayEvents: DashboardEvent[];
  priorityTasks: DashboardTask[];
}
