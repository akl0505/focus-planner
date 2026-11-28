import * as React from 'react';
import {
  format,
  isSameMonth,
  isToday,
  setHours,
  setMinutes,
  startOfDay,
} from 'date-fns';
import { cn } from '@/lib/utils';
import type { EventDraft } from '@/types/calendar';
import type { CalendarEvent } from '@/types/database';
import { eventOccursOnDay, getMonthGridDays } from '@/utils/calendar';

interface MonthViewProps {
  currentDate: Date;
  events: readonly CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateAtSlot: (draft: EventDraft) => void;
  onSelectDay: (day: Date) => void;
  onMoveEvent: (event: CalendarEvent, newStart: Date) => Promise<void>;
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MAX_VISIBLE_EVENTS = 3;

export function MonthView({
  currentDate,
  events,
  onSelectEvent,
  onCreateAtSlot,
  onSelectDay,
  onMoveEvent,
}: MonthViewProps) {
  const days = getMonthGridDays(currentDate);
  const [draggingEventId, setDraggingEventId] = React.useState<string | null>(null);

  const handleDropOnDay = (e: React.DragEvent<HTMLDivElement>, targetDay: Date) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('text/plain');
    setDraggingEventId(null);
    if (!eventId) {
      return;
    }
    const targetEvent = events.find((item) => item.id === eventId);
    if (!targetEvent) {
      return;
    }

    if (targetEvent.allDay) {
      void onMoveEvent(targetEvent, startOfDay(targetDay));
      return;
    }

    const originalStart = new Date(targetEvent.startTime);
    const nextStart = setMinutes(
      setHours(startOfDay(targetDay), originalStart.getHours()),
      originalStart.getMinutes(),
    );
    void onMoveEvent(targetEvent, nextStart);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid grid-cols-7 border-b border-border bg-surface/60">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="border-r border-border px-2 py-2 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground last:border-r-0"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inCurrentMonth = isSameMonth(day, currentDate);
          const today = isToday(day);
          const dayEvents = events.filter((item) => eventOccursOnDay(item, day));
          const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={day.toISOString()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropOnDay(e, day)}
              onClick={() => {
                const start = setMinutes(setHours(startOfDay(day), 9), 0);
                const end = setMinutes(setHours(startOfDay(day), 10), 0);
                onCreateAtSlot({ startTime: start, endTime: end, allDay: false });
              }}
              className={cn(
                'min-h-28 cursor-pointer border-b border-r border-border p-1.5 transition-colors hover:bg-surface/40 [&:nth-child(7n)]:border-r-0',
                !inCurrentMonth && 'bg-surface/25 text-muted-foreground',
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDay(day);
                  }}
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors',
                    today
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-secondary',
                  )}
                >
                  {format(day, 'd')}
                </button>
              </div>

              <div className="space-y-1">
                {visibleEvents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', item.id);
                      e.dataTransfer.effectAllowed = 'move';
                      setDraggingEventId(item.id);
                    }}
                    onDragEnd={() => setDraggingEventId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent(item);
                    }}
                    className={cn(
                      'flex w-full items-center gap-1.5 truncate rounded-sm px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity',
                      item.allDay
                        ? 'text-white'
                        : 'bg-surface text-foreground hover:bg-secondary',
                      draggingEventId === item.id && 'opacity-50',
                    )}
                    style={item.allDay ? { backgroundColor: item.color } : undefined}
                  >
                    {!item.allDay && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.title}</span>
                  </button>
                ))}

                {hiddenCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDay(day);
                    }}
                    className="w-full px-1.5 text-left text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    +{hiddenCount} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
