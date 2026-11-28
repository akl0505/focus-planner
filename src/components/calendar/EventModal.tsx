import * as React from 'react';
import { addHours, endOfDay, startOfDay } from 'date-fns';
import { Loader2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { EventDraft } from '@/types/calendar';
import {
  DEFAULT_EVENT_COLORS,
  type CalendarEvent,
  type CalendarEventInput,
} from '@/types/database';
import {
  combineLocalDateAndTime,
  formatLocalDateInput,
  formatLocalTimeInput,
} from '@/utils/calendar';

interface EventModalProps {
  isOpen: boolean;
  editingEvent: CalendarEvent | null;
  draft: EventDraft | null;
  onClose: () => void;
  onSave: (input: CalendarEventInput, eventId?: string) => Promise<{ error: string | null }>;
  onDelete: (eventId: string) => Promise<{ error: string | null }>;
}

export function EventModal({
  isOpen,
  editingEvent,
  draft,
  onClose,
  onSave,
  onDelete,
}: EventModalProps) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [allDay, setAllDay] = React.useState(false);
  const [startDate, setStartDate] = React.useState('');
  const [startTime, setStartTime] = React.useState('09:00');
  const [endDate, setEndDate] = React.useState('');
  const [endTime, setEndTime] = React.useState('10:00');
  const [color, setColor] = React.useState<string>(DEFAULT_EVENT_COLORS[0]);
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    setError(null);
    if (editingEvent) {
      const start = new Date(editingEvent.startTime);
      const end = new Date(editingEvent.endTime);
      setTitle(editingEvent.title);
      setDescription(editingEvent.description ?? '');
      setAllDay(editingEvent.allDay);
      setStartDate(formatLocalDateInput(start));
      setStartTime(formatLocalTimeInput(start));
      setEndDate(formatLocalDateInput(end));
      setEndTime(formatLocalTimeInput(end));
      setColor(editingEvent.color);
    } else {
      const baseStart = draft?.startTime ?? new Date();
      const baseEnd = draft?.endTime ?? addHours(baseStart, 1);
      setTitle('');
      setDescription('');
      setAllDay(draft?.allDay ?? false);
      setStartDate(formatLocalDateInput(baseStart));
      setStartTime(formatLocalTimeInput(baseStart));
      setEndDate(formatLocalDateInput(baseEnd));
      setEndTime(formatLocalTimeInput(baseEnd));
      setColor(DEFAULT_EVENT_COLORS[0]);
    }
  }, [isOpen, editingEvent, draft]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, isDeleting, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter an event title.');
      return;
    }
    if (!startDate || !endDate) {
      setError('Please select start and end dates.');
      return;
    }

    const start = allDay
      ? startOfDay(combineLocalDateAndTime(startDate, '00:00'))
      : combineLocalDateAndTime(startDate, startTime);
    const end = allDay
      ? endOfDay(combineLocalDateAndTime(endDate, '23:59'))
      : combineLocalDateAndTime(endDate, endTime);

    if (end.getTime() < start.getTime()) {
      setError('End time must be after start time.');
      return;
    }

    setIsSaving(true);
    const result = await onSave(
      {
        title: title.trim(),
        description: description.trim() || null,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        allDay,
        color,
        source: editingEvent?.source ?? 'manual',
        linkedTaskId: editingEvent?.linkedTaskId ?? null,
      },
      editingEvent?.id,
    );
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  };

  const handleDelete = async () => {
    if (!editingEvent) {
      return;
    }
    setError(null);
    setIsDeleting(true);
    const result = await onDelete(editingEvent.id);
    setIsDeleting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => {
          if (!isSaving && !isDeleting) {
            onClose();
          }
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-lg border border-border bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h3 id="event-modal-title" className="text-sm font-semibold text-foreground">
            {editingEvent ? 'Edit Event' : 'New Event'}
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isSaving || isDeleting}
            aria-label="Close modal"
            className="h-7 w-7 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="event-title" className="text-xs font-medium text-foreground">
              Title
            </label>
            <Input
              id="event-title"
              placeholder="Deep work session, team sync..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              autoFocus
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-input accent-primary"
            />
            All-day event
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="event-start-date" className="text-xs font-medium text-foreground">
                Start date
              </label>
              <Input
                id="event-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setStartDate(next);
                  if (endDate < next) {
                    setEndDate(next);
                  }
                }}
                required
              />
            </div>

            {!allDay && (
              <div className="space-y-1.5">
                <label htmlFor="event-start-time" className="text-xs font-medium text-foreground">
                  Start time
                </label>
                <Input
                  id="event-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="event-end-date" className="text-xs font-medium text-foreground">
                End date
              </label>
              <Input
                id="event-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            {!allDay && (
              <div className="space-y-1.5">
                <label htmlFor="event-end-time" className="text-xs font-medium text-foreground">
                  End time
                </label>
                <Input
                  id="event-end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Color</span>
            <div className="flex flex-wrap items-center gap-2">
              {DEFAULT_EVENT_COLORS.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className={cn(
                    'h-6 w-6 rounded-full transition-transform duration-150',
                    color === swatch
                      ? 'scale-110 ring-2 ring-ring ring-offset-2 ring-offset-card'
                      : 'hover:scale-105',
                  )}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="event-description" className="text-xs font-medium text-foreground">
              Description
            </label>
            <textarea
              id="event-description"
              rows={3}
              maxLength={2000}
              placeholder="Optional notes, meeting link, or agenda..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            {editingEvent ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                disabled={isSaving || isDeleting}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Delete
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSaving || isDeleting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSaving || isDeleting}>
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {editingEvent ? 'Save changes' : 'Create event'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
