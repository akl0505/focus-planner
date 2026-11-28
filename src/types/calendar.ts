import type { CalendarEvent } from '@/types/database';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'agenda';

export interface PositionedEvent {
  event: CalendarEvent;
  topPx: number;
  heightPx: number;
  columnIndex: number;
  totalColumns: number;
}

export interface EventDraft {
  startTime: Date;
  endTime: Date;
  allDay: boolean;
}
