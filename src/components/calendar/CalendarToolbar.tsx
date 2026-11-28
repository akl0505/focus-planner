import { ChevronLeft, ChevronRight, Globe, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { CalendarViewMode } from '@/types/calendar';
import { getViewTitle } from '@/utils/calendar';
import { getLocalTimeZone } from '@/utils/date';

interface CalendarToolbarProps {
  currentDate: Date;
  view: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCreateEvent: () => void;
  onOpenTimeBlocking: () => void;
}

const VIEW_OPTIONS: ReadonlyArray<{ value: CalendarViewMode; label: string }> = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
];

export function CalendarToolbar({
  currentDate,
  view,
  onViewChange,
  onToday,
  onPrev,
  onNext,
  onCreateEvent,
  onOpenTimeBlocking,
}: CalendarToolbarProps) {
  const title = getViewTitle(currentDate, view);
  const timeZone = getLocalTimeZone();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onToday}>
          Today
        </Button>

        <div className="inline-flex items-center rounded-md border border-border bg-background">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onPrev}
            aria-label="Previous period"
            className="h-8 w-8 rounded-r-none"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onNext}
            aria-label="Next period"
            className="h-8 w-8 rounded-l-none border-l border-border"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <h2 className="ml-1 text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {title}
        </h2>

        <span
          className="hidden items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-muted-foreground md:inline-flex"
          title={`Local time zone: ${timeZone}`}
        >
          <Globe className="h-3 w-3" aria-hidden="true" />
          {timeZone}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <div
          role="tablist"
          aria-label="Calendar view"
          className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5"
        >
          {VIEW_OPTIONS.map((option) => {
            const isActive = view === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onViewChange(option.value)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-background text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <Button type="button" variant="outline" size="sm" onClick={onOpenTimeBlocking}>
          <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Auto Block
        </Button>

        <Button type="button" size="sm" onClick={onCreateEvent}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Event
        </Button>
      </div>
    </div>
  );
}
