import type { TaskItem } from '@/types/database';

export interface TimeBlockingOptions {
  workStartHour: number;
  workEndHour: number;
  daysAhead: number;
  bufferMinutes: number;
  defaultDurationMinutes: number;
}

export interface TimeBlockSuggestion {
  id: string;
  task: TaskItem;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  color: string;
  afterDeadline: boolean;
}

export interface TimeBlockingPlan {
  suggestions: TimeBlockSuggestion[];
  unscheduledTasks: Array<{
    task: TaskItem;
    reason: string;
  }>;
  skippedAlreadyScheduledCount: number;
}
