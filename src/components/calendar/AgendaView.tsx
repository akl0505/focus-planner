import { addDays, eachDayOfInterval, format, isToday, startOfDay } from 'date-fns';
import { Calendar, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { CalendarEvent } from '@/types/database';
import { eventOccursOnDay, formatEventTimeLabel } from '@/utils/calendar';

interface AgendaViewProps {
  currentDate: Date;
  events: readonly CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateEvent: () => void;
}

export function AgendaView({
  currentDate,
  events,
  onSelectEvent,
  onCreateEvent,
}: AgendaViewProps) {
  const start = startOfDay(currentDate);
  const end = addDays(start, 29);
  const days = eachDayOfInterval({ start, end });

  const grouped = days
    .map((day) => ({
      day,
      items: events.filter((event) => eventOccursOnDay(event, day)),
    }))
    .filter((group) => group.items.length > 0);

  if (grouped.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-4 py-14 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground">
          <Calendar className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="mt-3 text-sm font-medium text-foreground">
          No events in the next 30 days
        </p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Create your first event to start organizing your schedule.
        </p>
        <Button type="button" size="sm" className="mt-4" onClick={onCreateEvent}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Event
        </Button>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
      {grouped.map(({ day, items }) => {
        const today = isToday(day);
        return (
          <div key={day.toISOString()} className="grid gap-3 p-4 sm:grid-cols-[160px_1fr]">
            <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-0.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {format(day, 'EEE, MMM d')}
                </span>
                {today && <Badge variant="accent">Today</Badge>}
              </div>
              <span className="text-xs text-muted-foreground">{format(day, 'yyyy')}</span>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <button
                  key={`${day.toISOString()}-${item.id}`}
                  type="button"
                  onClick={() => onSelectEvent(item)}
                  className="flex w-full items-start justify-between gap-3 rounded-md border border-border bg-surface/40 px-3 py-2.5 text-left transition-colors hover:bg-surface"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {formatEventTimeLabel(item)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
