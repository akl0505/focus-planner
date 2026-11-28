import {
  addDays,
  addMinutes,
  differenceInMinutes,
  isSameDay,
  setHours,
  setMilliseconds,
  setMinutes,
  setSeconds,
  startOfDay,
} from 'date-fns';
import type { TaskPriority } from '@/types/dashboard';
import type { CalendarEvent, Project, TaskItem } from '@/types/database';
import type {
  TimeBlockSuggestion,
  TimeBlockingOptions,
  TimeBlockingPlan,
} from '@/types/timeBlocking';
import { PRIORITY_ORDER } from '@/utils/tasks';

interface Interval {
  start: number; // ms
  end: number; // ms
}

const PRIORITY_DEFAULT_COLORS: Record<TaskPriority, string> = {
  urgent: '#dc2626',
  high: '#d97706',
  medium: '#4f46e5',
  low: '#0d9488',
};

function roundUpToNextQuarterHour(date: Date): Date {
  const clean = setMilliseconds(setSeconds(date, 0), 0);
  const minutes = clean.getMinutes();
  const remainder = minutes % 15;
  if (remainder === 0) {
    return addMinutes(clean, 15);
  }
  return addMinutes(clean, 15 - remainder);
}

function mergeIntervals(intervals: Interval[]): Interval[] {
  if (intervals.length <= 1) {
    return intervals;
  }
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged: Interval[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i += 1) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }
  return merged;
}

function computeFreeIntervals(window: Interval, busy: Interval[]): Interval[] {
  const clipped = busy
    .map((item) => ({
      start: Math.max(window.start, item.start),
      end: Math.min(window.end, item.end),
    }))
    .filter((item) => item.end > item.start);

  const mergedBusy = mergeIntervals(clipped);
  const free: Interval[] = [];
  let cursor = window.start;

  for (const block of mergedBusy) {
    if (block.start > cursor) {
      free.push({ start: cursor, end: block.start });
    }
    cursor = Math.max(cursor, block.end);
  }

  if (cursor < window.end) {
    free.push({ start: cursor, end: window.end });
  }

  return free;
}

function sortTasksForScheduling(tasks: readonly TaskItem[], nowMs: number): TaskItem[] {
  return [...tasks].sort((a, b) => {
    const aDue = a.dueDate ? Date.parse(a.dueDate) : Number.POSITIVE_INFINITY;
    const bDue = b.dueDate ? Date.parse(b.dueDate) : Number.POSITIVE_INFINITY;

    const aOverdue = aDue < nowMs;
    const bOverdue = bDue < nowMs;
    if (aOverdue !== bOverdue) {
      return aOverdue ? -1 : 1;
    }

    const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }

    if (aDue !== bDue) {
      return aDue - bDue;
    }

    return Date.parse(a.createdAt) - Date.parse(b.createdAt);
  });
}

/**
 * Generates non-overlapping time-block suggestions for unscheduled active tasks.
 * Never modifies or overwrites existing calendar events.
 */
export function generateTimeBlockingPlan(
  tasks: readonly TaskItem[],
  existingEvents: readonly CalendarEvent[],
  projects: readonly Project[],
  options: TimeBlockingOptions,
  now: Date = new Date(),
): TimeBlockingPlan {
  const nowMs = now.getTime();
  const projectColorMap = new Map(projects.map((p) => [p.id, p.color]));

  // Find tasks that already have an upcoming linked time block so we don't duplicate them
  const alreadyScheduledTaskIds = new Set(
    existingEvents
      .filter((event) => event.linkedTaskId && Date.parse(event.endTime) > nowMs)
      .map((event) => event.linkedTaskId as string),
  );

  const activeTasks = tasks.filter((task) => task.status !== 'done');
  const skippedAlreadyScheduledCount = activeTasks.filter((task) =>
    alreadyScheduledTaskIds.has(task.id),
  ).length;

  const eligibleTasks = sortTasksForScheduling(
    activeTasks.filter((task) => !alreadyScheduledTaskIds.has(task.id)),
    nowMs,
  );

  const bufferMs = Math.max(0, options.bufferMinutes) * 60_000;

  // Build daily working windows and existing busy intervals (expanded by buffer)
  const dayBuckets: Array<{
    day: Date;
    window: Interval;
    busy: Interval[];
  }> = [];

  for (let offset = 0; offset < Math.max(1, options.daysAhead); offset += 1) {
    const day = addDays(startOfDay(now), offset);
    const workStart = setMinutes(setHours(day, options.workStartHour), 0);
    const workEnd = setMinutes(setHours(day, options.workEndHour), 0);

    const effectiveStart = isSameDay(day, now)
      ? new Date(Math.max(workStart.getTime(), roundUpToNextQuarterHour(now).getTime()))
      : workStart;

    if (effectiveStart.getTime() >= workEnd.getTime()) {
      continue;
    }

    const window: Interval = {
      start: effectiveStart.getTime(),
      end: workEnd.getTime(),
    };

    const busy: Interval[] = existingEvents
      .filter((event) => !event.allDay)
      .map((event) => ({
        start: Date.parse(event.startTime) - bufferMs,
        end: Date.parse(event.endTime) + bufferMs,
      }))
      .filter((interval) => interval.end > window.start && interval.start < window.end);

    dayBuckets.push({ day, window, busy });
  }

  const suggestions: TimeBlockSuggestion[] = [];
  const unscheduledTasks: TimeBlockingPlan['unscheduledTasks'] = [];

  for (const task of eligibleTasks) {
    const rawDuration = task.estimatedMinutes ?? options.defaultDurationMinutes;
    const durationMinutes = Math.max(15, Math.ceil(rawDuration / 15) * 15);
    const durationMs = durationMinutes * 60_000;
    const maxDayWindowMinutes = (options.workEndHour - options.workStartHour) * 60;

    if (durationMinutes > maxDayWindowMinutes) {
      unscheduledTasks.push({
        task,
        reason: `Estimated duration (${durationMinutes}m) exceeds your daily working window.`,
      });
      continue;
    }

    let placed = false;

    for (const bucket of dayBuckets) {
      const freeIntervals = computeFreeIntervals(bucket.window, bucket.busy);
      const match = freeIntervals.find(
        (slot) => differenceInMinutes(slot.end, slot.start) >= durationMinutes,
      );

      if (match) {
        const startTime = new Date(match.start);
        const endTime = new Date(match.start + durationMs);
        const dueMs = task.dueDate ? Date.parse(task.dueDate) : null;
        const afterDeadline = dueMs !== null && endTime.getTime() > dueMs;

        const color =
          (task.projectId && projectColorMap.get(task.projectId)) ||
          PRIORITY_DEFAULT_COLORS[task.priority];

        suggestions.push({
          id: `suggestion-${task.id}-${startTime.getTime()}`,
          task,
          startTime,
          endTime,
          durationMinutes,
          color,
          afterDeadline,
        });

        // Reserve this slot (+ buffer) so subsequent suggestions never overlap it
        bucket.busy.push({
          start: startTime.getTime() - bufferMs,
          end: endTime.getTime() + bufferMs,
        });
        placed = true;
        break;
      }
    }

    if (!placed) {
      unscheduledTasks.push({
        task,
        reason: `No free ${durationMinutes}m slot available in the next ${options.daysAhead} day(s).`,
      });
    }
  }

  return {
    suggestions,
    unscheduledTasks,
    skippedAlreadyScheduledCount,
  };
}
