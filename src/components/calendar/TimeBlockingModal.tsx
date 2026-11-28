import * as React from 'react';
import { format } from 'date-fns';
import { AlertTriangle, CalendarCheck, Check, Clock, Loader2, Sparkles, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DEFAULT_USER_PREFERENCES, getUserProfile } from '@/db/userProfile';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import type {
  CalendarEvent,
  CalendarEventInput,
  Project,
  TaskItem,
} from '@/types/database';
import type { TimeBlockingOptions } from '@/types/timeBlocking';
import { formatDurationMinutes } from '@/utils/date';
import { PRIORITY_BADGE_VARIANT, PRIORITY_LABELS } from '@/utils/tasks';
import { generateTimeBlockingPlan } from '@/utils/timeBlocking';

interface TimeBlockingModalProps {
  isOpen: boolean;
  tasks: readonly TaskItem[];
  events: readonly CalendarEvent[];
  projects: readonly Project[];
  onClose: () => void;
  onConfirmSave: (inputs: CalendarEventInput[]) => Promise<{ savedCount: number; error: string | null }>;
}

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, hour) => hour);

const selectClass =
  'h-8 rounded-md border border-input bg-background px-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function formatHourOption(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function TimeBlockingModal({
  isOpen,
  tasks,
  events,
  projects,
  onClose,
  onConfirmSave,
}: TimeBlockingModalProps) {
  const { user } = useAuth();

  const [options, setOptions] = React.useState<TimeBlockingOptions>({
    workStartHour: DEFAULT_USER_PREFERENCES.workStartHour,
    workEndHour: DEFAULT_USER_PREFERENCES.workEndHour,
    daysAhead: 5,
    bufferMinutes: 10,
    defaultDurationMinutes: 30,
  });

  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load user's saved working hours from profile when opening
  React.useEffect(() => {
    if (!isOpen || !user) {
      return;
    }
    let active = true;
    getUserProfile(user.uid)
      .then((profile) => {
        if (active && profile) {
          setOptions((prev) => ({
            ...prev,
            workStartHour: profile.workStartHour,
            workEndHour: profile.workEndHour,
          }));
        }
      })
      .catch(() => {
        // Keep defaults if profile cannot be loaded
      });
    return () => {
      active = false;
    };
  }, [isOpen, user]);

  const plan = React.useMemo(() => {
    if (!isOpen) {
      return null;
    }
    return generateTimeBlockingPlan(tasks, events, projects, options, new Date());
  }, [isOpen, tasks, events, projects, options]);

  // Select all generated suggestions whenever the plan recomputes
  React.useEffect(() => {
    if (!plan) {
      return;
    }
    setSelectedIds(new Set(plan.suggestions.map((item) => item.id)));
    setError(null);
  }, [plan]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !plan) {
    return null;
  }

  const toggleSuggestion = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === plan.suggestions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(plan.suggestions.map((s) => s.id)));
    }
  };

  const handleConfirm = async () => {
    const chosen = plan.suggestions.filter((item) => selectedIds.has(item.id));
    if (chosen.length === 0) {
      return;
    }

    setError(null);
    setIsSaving(true);

    const inputs: CalendarEventInput[] = chosen.map((item) => ({
      title: item.task.title,
      description: item.task.description
        ? `${item.task.description}\n\nScheduled via Automatic Time Blocking.`
        : 'Scheduled via Automatic Time Blocking.',
      startTime: item.startTime.toISOString(),
      endTime: item.endTime.toISOString(),
      allDay: false,
      color: item.color,
      source: 'time_block',
      linkedTaskId: item.task.id,
    }));

    const result = await onConfirmSave(inputs);
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  };

  const selectedCount = selectedIds.size;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="time-blocking-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => {
          if (!isSaving) {
            onClose();
          }
        }}
      />

      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 id="time-blocking-modal-title" className="text-sm font-semibold text-foreground">
              Automatic Time Blocking
            </h3>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="h-7 w-7 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Availability controls */}
        <div className="grid gap-3 border-b border-border bg-surface/50 px-5 py-3 sm:grid-cols-4">
          <div className="space-y-1">
            <label htmlFor="tb-start-hour" className="text-[11px] font-medium text-muted-foreground">
              Work start
            </label>
            <select
              id="tb-start-hour"
              value={options.workStartHour}
              onChange={(e) => {
                const start = Number(e.target.value);
                setOptions((prev) => ({
                  ...prev,
                  workStartHour: start,
                  workEndHour: Math.max(start + 1, prev.workEndHour),
                }));
              }}
              className={cn(selectClass, 'w-full')}
            >
              {HOUR_OPTIONS.slice(0, 23).map((hour) => (
                <option key={hour} value={hour}>
                  {formatHourOption(hour)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="tb-end-hour" className="text-[11px] font-medium text-muted-foreground">
              Work end
            </label>
            <select
              id="tb-end-hour"
              value={options.workEndHour}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, workEndHour: Number(e.target.value) }))
              }
              className={cn(selectClass, 'w-full')}
            >
              {HOUR_OPTIONS.filter((hour) => hour > options.workStartHour).map((hour) => (
                <option key={hour} value={hour}>
                  {formatHourOption(hour)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="tb-days" className="text-[11px] font-medium text-muted-foreground">
              Horizon
            </label>
            <select
              id="tb-days"
              value={options.daysAhead}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, daysAhead: Number(e.target.value) }))
              }
              className={cn(selectClass, 'w-full')}
            >
              <option value={1}>Today only</option>
              <option value={3}>Next 3 days</option>
              <option value={5}>Next 5 days</option>
              <option value={7}>Next 7 days</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="tb-buffer" className="text-[11px] font-medium text-muted-foreground">
              Buffer
            </label>
            <select
              id="tb-buffer"
              value={options.bufferMinutes}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, bufferMinutes: Number(e.target.value) }))
              }
              className={cn(selectClass, 'w-full')}
            >
              <option value={0}>No buffer</option>
              <option value={5}>5 min</option>
              <option value={10}>10 min</option>
              <option value={15}>15 min</option>
            </select>
          </div>
        </div>

        {/* Suggestions body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {plan.suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/40 px-4 py-10 text-center">
              <CalendarCheck className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-medium text-foreground">
                No time blocks to suggest right now
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                {plan.skippedAlreadyScheduledCount > 0
                  ? `${plan.skippedAlreadyScheduledCount} active task(s) already have upcoming time blocks on your calendar.`
                  : 'Create active tasks with estimated durations, or widen your working hours / horizon.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  Suggested blocks ({plan.suggestions.length})
                </span>
                <button
                  type="button"
                  onClick={toggleAll}
                  className="text-primary hover:underline"
                >
                  {selectedCount === plan.suggestions.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>

              <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
                {plan.suggestions.map((item) => {
                  const checked = selectedIds.has(item.id);
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface/60',
                        !checked && 'opacity-55',
                      )}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleSuggestion(item.id)}
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
                          checked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-muted-foreground/50 bg-background',
                        )}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-sm font-medium text-foreground">
                            {item.task.title}
                          </span>
                          <Badge
                            variant={PRIORITY_BADGE_VARIANT[item.task.priority]}
                            className="text-[10px]"
                          >
                            {PRIORITY_LABELS[item.task.priority]}
                          </Badge>
                          {item.afterDeadline && (
                            <Badge variant="destructive" className="text-[10px]">
                              After deadline
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-muted-foreground">
                          <span>{format(item.startTime, 'EEE, MMM d')}</span>
                          <span>
                            {format(item.startTime, 'h:mm a')} – {format(item.endTime, 'h:mm a')}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatDurationMinutes(item.durationMinutes)}
                          </span>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {plan.unscheduledTasks.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-warning/30 bg-warning/10 p-3 text-xs">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <AlertTriangle className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                <span>
                  Could not fit {plan.unscheduledTasks.length} task(s) without overlapping existing
                  events
                </span>
              </div>
              <ul className="space-y-1 pl-5 text-muted-foreground">
                {plan.unscheduledTasks.map(({ task, reason }) => (
                  <li key={task.id} className="list-disc">
                    <span className="font-medium text-foreground">{task.title}</span> — {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-border bg-surface/40 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-muted-foreground">
            Existing calendar events are never modified or overwritten.
          </p>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirm}
              disabled={isSaving || selectedCount === 0}
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Confirm &amp; Save ({selectedCount})
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
