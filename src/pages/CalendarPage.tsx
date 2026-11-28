import * as React from 'react';
import { addHours, setMinutes, setSeconds } from 'date-fns';
import { AlertCircle, Loader2 } from 'lucide-react';
import { AgendaView } from '@/components/calendar/AgendaView';
import { CalendarToolbar } from '@/components/calendar/CalendarToolbar';
import { EventModal } from '@/components/calendar/EventModal';
import { MonthView } from '@/components/calendar/MonthView';
import { TimeBlockingModal } from '@/components/calendar/TimeBlockingModal';
import { TimeGridView } from '@/components/calendar/TimeGridView';
import { useCalendarEvents } from '@/hooks/useCalendarEvents';
import { useCurrentTime } from '@/hooks/useCurrentTime';
import { useTasks } from '@/hooks/useTasks';
import type { CalendarViewMode, EventDraft } from '@/types/calendar';
import type { CalendarEvent, CalendarEventInput } from '@/types/database';
import { getWeekDays, navigateDate } from '@/utils/calendar';

export function CalendarPage() {
  const now = useCurrentTime();
  const {
    events,
    isLoading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
    moveEventToStart,
    resizeEventDuration,
  } = useCalendarEvents();
  const { tasks, projects } = useTasks();

  const [view, setView] = React.useState<CalendarViewMode>('week');
  const [currentDate, setCurrentDate] = React.useState<Date>(() => new Date());
  const [modalOpen, setModalOpen] = React.useState(false);
  const [timeBlockingOpen, setTimeBlockingOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEvent | null>(null);
  const [draft, setDraft] = React.useState<EventDraft | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const openNewEventModal = React.useCallback((nextDraft?: EventDraft) => {
    setEditingEvent(null);
    if (nextDraft) {
      setDraft(nextDraft);
    } else {
      const roundedStart = addHours(setSeconds(setMinutes(new Date(), 0), 0), 1);
      setDraft({
        startTime: roundedStart,
        endTime: addHours(roundedStart, 1),
        allDay: false,
      });
    }
    setModalOpen(true);
  }, []);

  const openEditEventModal = React.useCallback((event: CalendarEvent) => {
    setDraft(null);
    setEditingEvent(event);
    setModalOpen(true);
  }, []);

  const handleSave = React.useCallback(
    async (input: CalendarEventInput, eventId?: string) => {
      setActionError(null);
      if (eventId) {
        return updateEvent(eventId, input);
      }
      const result = await createEvent(input);
      return { error: result.error };
    },
    [createEvent, updateEvent],
  );

  const handleDelete = React.useCallback(
    async (eventId: string) => {
      setActionError(null);
      return deleteEvent(eventId);
    },
    [deleteEvent],
  );

  const handleMoveEvent = React.useCallback(
    async (event: CalendarEvent, newStart: Date) => {
      setActionError(null);
      const result = await moveEventToStart(event, newStart);
      if (result.error) {
        setActionError(result.error);
      }
    },
    [moveEventToStart],
  );

  const handleResizeEvent = React.useCallback(
    async (event: CalendarEvent, newDurationMinutes: number) => {
      setActionError(null);
      const result = await resizeEventDuration(event, newDurationMinutes);
      if (result.error) {
        setActionError(result.error);
      }
    },
    [resizeEventDuration],
  );

  const handleSelectDay = React.useCallback((day: Date) => {
    setCurrentDate(day);
    setView('day');
  }, []);

  const handleSaveTimeBlocks = React.useCallback(
    async (inputs: CalendarEventInput[]) => {
      setActionError(null);
      let savedCount = 0;
      for (const input of inputs) {
        const result = await createEvent(input);
        if (result.error) {
          return { savedCount, error: result.error };
        }
        savedCount += 1;
      }
      return { savedCount, error: null };
    },
    [createEvent],
  );

  const displayError = actionError ?? error;

  return (
    <div className="space-y-4">
      <CalendarToolbar
        currentDate={currentDate}
        view={view}
        onViewChange={setView}
        onToday={() => setCurrentDate(new Date())}
        onPrev={() => setCurrentDate((prev) => navigateDate(prev, view, 'prev'))}
        onNext={() => setCurrentDate((prev) => navigateDate(prev, view, 'next'))}
        onCreateEvent={() => openNewEventModal()}
        onOpenTimeBlocking={() => setTimeBlockingOpen(true)}
      />

      {displayError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{displayError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-border bg-card text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Loading calendar...</span>
          </div>
        </div>
      ) : (
        <>
          {view === 'day' && (
            <TimeGridView
              days={[currentDate]}
              events={events}
              now={now}
              onSelectEvent={openEditEventModal}
              onCreateAtSlot={openNewEventModal}
              onMoveEvent={handleMoveEvent}
              onResizeEvent={handleResizeEvent}
            />
          )}

          {view === 'week' && (
            <TimeGridView
              days={getWeekDays(currentDate)}
              events={events}
              now={now}
              onSelectEvent={openEditEventModal}
              onCreateAtSlot={openNewEventModal}
              onMoveEvent={handleMoveEvent}
              onResizeEvent={handleResizeEvent}
            />
          )}

          {view === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={events}
              onSelectEvent={openEditEventModal}
              onCreateAtSlot={openNewEventModal}
              onSelectDay={handleSelectDay}
              onMoveEvent={handleMoveEvent}
            />
          )}

          {view === 'agenda' && (
            <AgendaView
              currentDate={currentDate}
              events={events}
              onSelectEvent={openEditEventModal}
              onCreateEvent={() => openNewEventModal()}
            />
          )}
        </>
      )}

      <EventModal
        isOpen={modalOpen}
        editingEvent={editingEvent}
        draft={draft}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />

      <TimeBlockingModal
        isOpen={timeBlockingOpen}
        tasks={tasks}
        events={events}
        projects={projects}
        onClose={() => setTimeBlockingOpen(false)}
        onConfirmSave={handleSaveTimeBlocks}
      />
    </div>
  );
}
