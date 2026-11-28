import { format, isBefore, isToday, startOfDay } from 'date-fns';
import type { BadgeProps } from '@/components/ui/badge';
import type { TaskPriority } from '@/types/dashboard';
import type { TaskItem, TaskStatus } from '@/types/database';

export type TaskStatusFilter = 'all' | 'active' | TaskStatus;
export type TaskPriorityFilter = 'all' | TaskPriority;
export type TaskSortBy = 'priority' | 'dueDate' | 'newest';

export interface TaskFilterState {
  search: string;
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  projectId: string; // 'all' | 'none' | actual project id
  sortBy: TaskSortBy;
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const PRIORITY_BADGE_VARIANT: Record<TaskPriority, BadgeProps['variant']> = {
  urgent: 'destructive',
  high: 'accent',
  medium: 'secondary',
  low: 'outline',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export const DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;

export function filterAndSortTasks(
  tasks: readonly TaskItem[],
  filters: TaskFilterState,
): TaskItem[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (filters.status === 'active' && task.status === 'done') {
      return false;
    }
    if (
      filters.status !== 'all' &&
      filters.status !== 'active' &&
      task.status !== filters.status
    ) {
      return false;
    }

    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }

    if (filters.projectId === 'none' && task.projectId !== null) {
      return false;
    }
    if (
      filters.projectId !== 'all' &&
      filters.projectId !== 'none' &&
      task.projectId !== filters.projectId
    ) {
      return false;
    }

    if (query) {
      const haystacks = [task.title, task.description ?? '', task.category ?? ''];
      const matches = haystacks.some((field) => field.toLowerCase().includes(query));
      if (!matches) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    // Always float incomplete tasks above completed ones when viewing all
    if (a.status === 'done' && b.status !== 'done') {
      return 1;
    }
    if (a.status !== 'done' && b.status === 'done') {
      return -1;
    }

    if (filters.sortBy === 'priority') {
      const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (diff !== 0) {
        return diff;
      }
      if (a.dueDate && b.dueDate) {
        return Date.parse(a.dueDate) - Date.parse(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    }

    if (filters.sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) {
        return Date.parse(a.dueDate) - Date.parse(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }

    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

export function formatDueDateMeta(
  dueDateIso: string | null,
  isDone: boolean,
): { label: string; isOverdue: boolean; isDueToday: boolean } | null {
  if (!dueDateIso) {
    return null;
  }
  const date = new Date(dueDateIso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const today = startOfDay(new Date());
  const dueDay = startOfDay(date);
  const dueToday = isToday(date);
  const overdue = !isDone && isBefore(dueDay, today);

  if (dueToday) {
    return { label: 'Today', isOverdue: false, isDueToday: true };
  }
  return {
    label: format(date, 'MMM d'),
    isOverdue: overdue,
    isDueToday: false,
  };
}
