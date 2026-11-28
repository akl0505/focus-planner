import * as React from 'react';
import {
  addHours,
  addMinutes,
  differenceInMinutes,
  format,
  isToday,
  setHours,
  setMinutes,
  startOfDay,
} from 'date-fns';
import { cn } from '@/lib/utils';
import type { EventDraft } from '@/types/calendar';
import type { CalendarEvent } from '@/types/database';
import {
  HOURS,
  MIN_EVENT_MINUTES,
  PIXELS_PER_HOUR,
  clampMinutes,
  eventOccursOnDay,
  formatEventTimeLabel,
  formatHourLabel,
  layoutDayTimedEvents,
  snapMinutes,
} from '@/utils/calendar';

interface TimeGridViewProps {
  days: readonly Date[];
  events: readonly CalendarEvent[];
  now: Date;
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateAtSlot: (draft: EventDraft) => void;
  onMoveEvent: (event: CalendarEvent, newStart: Date) => Promise<void>;
  onResizeEvent: (event: CalendarEvent, newDurationMinutes: number) => Promise<void>;
}

interface ResizeState {
  event: CalendarEvent;
  initialY: number;
  initialDurationMinutes: number;
  previewDurationMinutes: number;
}

export function TimeGridView({
  days,
  events,
  now,
  onSelectEvent,
  onCreateAtSlot,
  onMoveEvent,
  onResizeEvent,
}: TimeGridViewProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [draggingEventId, setDraggingEventId] = React.useState<string | null>(null);
  const [resizeState, setResizeState] = React.useState<ResizeState | null>(null);

  // Auto-scroll to 07:30 on mount so typical daytime hours are immediately visible
  React.useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 7.5 * PIXELS_PER_HOUR;
    }
  }, []);

  // Pointer listeners for smooth bottom-edge event resizing
  React.useEffect(() => {
    if (!resizeState) {
      return;
    }

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaY = moveEvent.clientY - resizeState.initialY;
      const deltaMinutes = (deltaY / PIXELS_PER_HOUR) * 60;
      const nextDuration = Math.max(
        MIN_EVENT_MINUTES,
        snapMinutes(resizeState.initialDurationMinutes + deltaMinutes),
      );
      setResizeState((prev) =>
        prev ? { ...prev, previewDurationMinutes: nextDuration } : null,
      );
    };

    const handlePointerUp = () => {
      const finished = resizeState;
      setResizeState(null);
      if (finished.previewDurationMinutes !== finished.initialDurationMinutes) {
        void onResizeEvent(finished.event, finished.previewDurationMinutes);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [resizeState, onResizeEvent]);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowTopPx = (nowMinutes / 60) * PIXELS_PER_HOUR;

  const handleDragStart = (event: React.DragEvent, calendarEvent: CalendarEvent) => {
    event.dataTransfer.setData('text/plain', calendarEvent.id);
    event.dataTransfer.effectAllowed = 'move';
    setDraggingEventId(calendarEvent.id);
  };

  const handleDragEnd = () => {
    setDraggingEventId(null);
  };

  const handleDayColumnDrop = (event: React.DragEvent<HTMLDivElement>, day: Date) => {
    event.preventDefault();
    const eventId = event.dataTransfer.getData('text/plain');
    setDraggingEventId(null);
    if (!eventId) {
      return;
    }
    const targetEvent = events.find((item) => item.id === eventId);
    if (!targetEvent || targetEvent.allDay) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const offsetY = Math.max(0, event.clientY - rect.top);
    const rawMinutes = (offsetY / PIXELS_PER_HOUR) * 60;
    const snapped = clampMinutes(snapMinutes(rawMinutes), 0, 23 * 60 + 45);
    const nextStart = addMinutes(startOfDay(day), snapped);
    void onMoveEvent(targetEvent, nextStart);
  };

  const handleAllDayDrop = (event: React.DragEvent<HTMLDivElement>, day: Date) => {
    event.preventDefault();
    const eventId = event.dataTransfer.getData('text/plain');
    setDraggingEventId(null);
    if (!eventId) {
      return;
    }
    const targetEvent = events.find((item) => item.id === eventId);
    if (!targetEvent || !targetEvent.allDay) {
      return;
    }
    void onMoveEvent(targetEvent, startOfDay(day));
  };

  const startResize = (pointerEvent: React.PointerEvent, calendarEvent: CalendarEvent) => {
    pointerEvent.stopPropagation();
    pointerEvent.preventDefault();
    const durationMinutes = Math.max(
      MIN_EVENT_MINUTES,
      differenceInMinutes(new Date(calendarEvent.endTime), new Date(calendarEvent.startTime)),
    );
    setResizeState({
      event: calendarEvent,
      initialY: pointerEvent.clientY,
      initialDurationMinutes: durationMinutes,
      previewDurationMinutes: durationMinutes,
    });
  };

  const gridTemplateColumns = `56px repeat(${days.length}, minmax(0, 1fr))`;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      {/* Day column headers */}
      <div
        className="grid border-b border-border bg-surface/60"
        style={{ gridTemplateColumns }}
      >
        <div className="border-r border-border p-2 text-right text-[11px] font-medium text-muted-foreground">
          GMT{format(now, 'xxx').slice(0, 3)}
        </div>
        {days.map((day) => {
          const today = isToday(day);
          return (
            <div
              key={day.toISOString()}
              className="flex flex-col items-center justify-center border-r border-border px-1 py-2 last:border-r-0"
            >
              <span
                className={cn(
                  'text-[11px] font-medium uppercase tracking-wide',
                  today ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {format(day, 'EEE')}
              </span>
              <span
                className={cn(
                  'mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                  today
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground',
                )}
              >
                {format(day, 'd')}
              </span>
            </div>
          );
        })}
      </div>

      {/* All-day events row */}
      <div
        className="grid border-b border-border bg-background"
        style={{ gridTemplateColumns }}
      >
        <div className="flex items-center justify-end border-r border-border px-2 py-1.5 text-[10px] font-medium text-muted-foreground">
          All day
        </div>
        {days.map((day) => {
          const allDayEvents = events.filter(
            (item) => item.allDay && eventOccursOnDay(item, day),
          );
          return (
            <div
              key={`allday-${day.toISOString()}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleAllDayDrop(e, day)}
              onClick={() =>
                onCreateAtSlot({
                  startTime: startOfDay(day),
                  endTime: startOfDay(day),
                  allDay: true,
                })
              }
              className="min-h-8 cursor-pointer space-y-1 border-r border-border p-1 last:border-r-0 hover:bg-surface/40"
            >
              {allDayEvents.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => handleDragStart(e, item)}
                  onDragEnd={handleDragEnd}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEvent(item);
                  }}
                  className={cn(
                    'block w-full truncate rounded-sm px-1.5 py-0.5 text-left text-[11px] font-medium text-white transition-opacity',
                    draggingEventId === item.id && 'opacity-50',
                  )}
                  style={{ backgroundColor: item.color }}
                >
                  {item.title}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      {/* Scrollable 24-hour time grid */}
      <div ref={scrollContainerRef} className="max-h-[640px] overflow-y-auto">
        <div
          className="relative grid"
          style={{
            gridTemplateColumns,
            height: `${24 * PIXELS_PER_HOUR}px`,
          }}
        >
          {/* Left hour gutter */}
          <div className="relative border-r border-border bg-surface/20">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="relative pr-2 text-right"
                style={{ height: `${PIXELS_PER_HOUR}px` }}
              >
                {hour > 0 && (
                  <span className="relative -top-2 font-mono text-[10px] text-muted-foreground">
                    {formatHourLabel(hour)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const positionedEvents = layoutDayTimedEvents(events, day);
            const today = isToday(day);

            return (
              <div
                key={`col-${day.toISOString()}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDayColumnDrop(e, day)}
                className="relative border-r border-border last:border-r-0"
              >
                {/* Hourly slot click targets */}
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    onClick={() => {
                      const slotStart = setMinutes(setHours(startOfDay(day), hour), 0);
                      onCreateAtSlot({
                        startTime: slotStart,
                        endTime: addHours(slotStart, 1),
                        allDay: false,
                      });
                    }}
                    className="cursor-pointer border-b border-border/60 transition-colors hover:bg-surface/50"
                    style={{ height: `${PIXELS_PER_HOUR}px` }}
                  />
                ))}

                {/* Current time indicator */}
                {today && (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                    style={{ top: `${nowTopPx}px` }}
                  >
                    <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-destructive" />
                    <span className="h-[1.5px] flex-1 bg-destructive" />
                  </div>
                )}

                {/* Timed event blocks */}
                {positionedEvents.map(({ event: item, topPx, heightPx, columnIndex, totalColumns }) => {
                  const isResizing = resizeState?.event.id === item.id;
                  const effectiveHeightPx = isResizing
                    ? Math.max(
                        (MIN_EVENT_MINUTES / 60) * PIXELS_PER_HOUR,
                        (resizeState.previewDurationMinutes / 60) * PIXELS_PER_HOUR,
                      )
                    : heightPx;
                  const widthPercent = 100 / totalColumns;
                  const leftPercent = columnIndex * widthPercent;

                  return (
                    <div
                      key={item.id}
                      draggable={!isResizing}
                      onDragStart={(e) => handleDragStart(e, item)}
                      onDragEnd={handleDragEnd}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(item);
                      }}
                      className={cn(
                        'group absolute z-10 flex cursor-pointer flex-col overflow-hidden rounded-md border border-black/10 px-2 py-1 text-left text-white shadow-2xs transition-opacity select-none',
                        draggingEventId === item.id && 'opacity-45',
                        isResizing && 'z-30 ring-2 ring-ring',
                      )}
                      style={{
                        top: `${topPx}px`,
                        height: `${Math.max(22, effectiveHeightPx - 2)}px`,
                        left: `calc(${leftPercent}% + 2px)`,
                        width: `calc(${widthPercent}% - 4px)`,
                        backgroundColor: item.color,
                      }}
                    >
                      <span className="truncate text-xs font-medium leading-tight">
                        {item.title}
                      </span>
                      {effectiveHeightPx >= 36 && (
                        <span className="truncate font-mono text-[10px] opacity-90">
                          {formatEventTimeLabel(item)}
                        </span>
                      )}

                      {/* Bottom resize handle */}
                      <div
                        role="separator"
                        aria-label={`Resize ${item.title}`}
                        onPointerDown={(e) => startResize(e, item)}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize bg-black/0 transition-colors group-hover:bg-black/20"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
