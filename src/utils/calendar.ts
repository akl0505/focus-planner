import {
  addDays,
  addMonths,
  addWeeks,
  differenceInMinutes,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isWithinInterval,
  setHours,
  setMinutes,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns';
import type { CalendarViewMode, PositionedEvent } from '@/types/calendar';
import type { CalendarEvent } from '@/types/database';

export const PIXELS_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * 60;
export const SNAP_MINUTES = 15;
export const MIN_EVENT_MINUTES = 15;
export const HOURS = Array.from({ length: 24 }, (_, index) => index);

export function snapMinutes(minutes: number): number {
  return Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
}

export function clampMinutes(minutes: number, min = 0, max = MINUTES_PER_DAY): number {
  return Math.max(min, Math.min(max, minutes));
}

export function navigateDate(
  current: Date,
  view: CalendarViewMode,
  direction: 'prev' | 'next',
): Date {
  if (direction === 'next') {
    switch (view) {
      case 'day':
        return addDays(current, 1);
      case 'week':
        return addWeeks(current, 1);
      case 'month':
        return addMonths(current, 1);
      case 'agenda':
        return addWeeks(current, 2);
    }
  }
  switch (view) {
    case 'day':
      return subDays(current, 1);
    case 'week':
      return subWeeks(current, 1);
    case 'month':
      return subMonths(current, 1);
    case 'agenda':
      return subWeeks(current, 2);
  }
}

export function getViewTitle(current: Date, view: CalendarViewMode): string {
  switch (view) {
    case 'day':
      return format(current, 'EEEE, MMMM d, yyyy');
    case 'week': {
      const start = startOfWeek(current, { weekStartsOn: 1 });
      const end = endOfWeek(current, { weekStartsOn: 1 });
      if (start.getMonth() === end.getMonth()) {
        return `${format(start, 'MMMM d')} – ${format(end, 'd, yyyy')}`;
      }
      if (start.getFullYear() === end.getFullYear()) {
        return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
      }
      return `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')}`;
    }
    case 'month':
      return format(current, 'MMMM yyyy');
    case 'agenda': {
      const start = startOfDay(current);
      const end = addDays(start, 29);
      return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
    }
  }
}

export function getWeekDays(current: Date): Date[] {
  const start = startOfWeek(current, { weekStartsOn: 1 });
  const end = endOfWeek(current, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function getMonthGridDays(current: Date): Date[] {
  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: gridStart, end: gridEnd });
}

export function eventOccursOnDay(event: CalendarEvent, day: Date): boolean {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  const eventStart = new Date(event.startTime);
  const eventEnd = new Date(event.endTime);

  if (event.allDay) {
    return (
      isSameDay(eventStart, day) ||
      isSameDay(eventEnd, day) ||
      isWithinInterval(dayStart, { start: startOfDay(eventStart), end: endOfDay(eventEnd) })
    );
  }

  return eventStart < dayEnd && eventEnd > dayStart;
}

/**
 * Computes vertical position and side-by-side column layout for timed events on a single day.
 */
export function layoutDayTimedEvents(
  events: readonly CalendarEvent[],
  day: Date,
): PositionedEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);

  const items = events
    .filter((event) => !event.allDay && eventOccursOnDay(event, day))
    .map((event) => {
      const rawStart = new Date(event.startTime);
      const rawEnd = new Date(event.endTime);
      const clampedStart = rawStart < dayStart ? dayStart : rawStart;
      const clampedEnd = rawEnd > dayEnd ? dayEnd : rawEnd;
      const startMinutes = clampMinutes(differenceInMinutes(clampedStart, dayStart));
      const durationMinutes = Math.max(
        MIN_EVENT_MINUTES,
        differenceInMinutes(clampedEnd, clampedStart),
      );
      const endMinutes = clampMinutes(startMinutes + durationMinutes, startMinutes + MIN_EVENT_MINUTES);

      return {
        event,
        startMinutes,
        endMinutes,
      };
    })
    .sort((a, b) => a.startMinutes - b.startMinutes || b.endMinutes - a.endMinutes);

  const positioned: PositionedEvent[] = [];
  let cluster: typeof items = [];
  let clusterEnd = -1;

  const flushCluster = () => {
    if (cluster.length === 0) {
      return;
    }
    const columnEndTimes: number[] = [];
    const assignments: Array<{ item: (typeof items)[number]; col: number }> = [];

    for (const item of cluster) {
      let assignedCol = columnEndTimes.findIndex((endTime) => endTime <= item.startMinutes);
      if (assignedCol === -1) {
        assignedCol = columnEndTimes.length;
        columnEndTimes.push(item.endMinutes);
      } else {
        columnEndTimes[assignedCol] = item.endMinutes;
      }
      assignments.push({ item, col: assignedCol });
    }

    const totalColumns = Math.max(1, columnEndTimes.length);
    for (const { item, col } of assignments) {
      const topPx = (item.startMinutes / 60) * PIXELS_PER_HOUR;
      const heightPx = Math.max(
        (MIN_EVENT_MINUTES / 60) * PIXELS_PER_HOUR,
        ((item.endMinutes - item.startMinutes) / 60) * PIXELS_PER_HOUR,
      );
      positioned.push({
        event: item.event,
        topPx,
        heightPx,
        columnIndex: col,
        totalColumns,
      });
    }

    cluster = [];
    clusterEnd = -1;
  };

  for (const item of items) {
    if (cluster.length > 0 && item.startMinutes >= clusterEnd) {
      flushCluster();
    }
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.endMinutes);
  }
  flushCluster();

  return positioned;
}

export function formatHourLabel(hour: number): string {
  const sample = setMinutes(setHours(new Date(2000, 0, 1), hour), 0);
  return format(sample, 'h a');
}

export function formatLocalDateInput(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatLocalTimeInput(date: Date): string {
  return format(date, 'HH:mm');
}

export function combineLocalDateAndTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, hours ?? 0, minutes ?? 0, 0, 0);
}

export function formatEventTimeLabel(event: CalendarEvent): string {
  if (event.allDay) {
    return 'All day';
  }
  const start = new Date(event.startTime);
  const end = new Date(event.endTime);
  return `${format(start, 'h:mm a')} – ${format(end, 'h:mm a')}`;
}
