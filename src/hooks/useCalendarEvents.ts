import * as React from 'react';
import { addMinutes, differenceInMilliseconds, startOfDay } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  subscribeToEvents,
  updateCalendarEvent,
} from '@/services/eventService';
import type { CalendarEvent, CalendarEventInput } from '@/types/database';

export function useCalendarEvents() {
  const { user } = useAuth();
  const [events, setEvents] = React.useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!user) {
      setEvents([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = subscribeToEvents(
      user.uid,
      (nextEvents) => {
        setEvents(nextEvents);
        setIsLoading(false);
      },
      (message) => {
        setError(message);
        setIsLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  const createEvent = React.useCallback(
    async (input: CalendarEventInput) => {
      if (!user) {
        return { id: null, error: 'You must be signed in to create events.' };
      }
      return createCalendarEvent(user.uid, input);
    },
    [user],
  );

  const updateEvent = React.useCallback(
    async (eventId: string, input: CalendarEventInput) => {
      if (!user) {
        return { error: 'You must be signed in to edit events.' };
      }
      return updateCalendarEvent(user.uid, eventId, input);
    },
    [user],
  );

  const deleteEvent = React.useCallback(
    async (eventId: string) => {
      if (!user) {
        return { error: 'You must be signed in to delete events.' };
      }
      return deleteCalendarEvent(user.uid, eventId);
    },
    [user],
  );

  const moveEventToStart = React.useCallback(
    async (event: CalendarEvent, newStart: Date) => {
      if (!user) {
        return { error: 'You must be signed in to move events.' };
      }

      const oldStart = new Date(event.startTime);
      const oldEnd = new Date(event.endTime);

      let nextStart: Date;
      let nextEnd: Date;

      if (event.allDay) {
        const durationMs = Math.max(0, differenceInMilliseconds(oldEnd, oldStart));
        nextStart = startOfDay(newStart);
        nextEnd = new Date(nextStart.getTime() + durationMs);
      } else {
        const durationMs = Math.max(15 * 60_000, differenceInMilliseconds(oldEnd, oldStart));
        nextStart = newStart;
        nextEnd = new Date(nextStart.getTime() + durationMs);
      }

      return updateCalendarEvent(user.uid, event.id, {
        title: event.title,
        description: event.description,
        startTime: nextStart.toISOString(),
        endTime: nextEnd.toISOString(),
        allDay: event.allDay,
        color: event.color,
        source: event.source,
        linkedTaskId: event.linkedTaskId,
      });
    },
    [user],
  );

  const resizeEventDuration = React.useCallback(
    async (event: CalendarEvent, newDurationMinutes: number) => {
      if (!user) {
        return { error: 'You must be signed in to resize events.' };
      }
      const start = new Date(event.startTime);
      const clampedDuration = Math.max(15, newDurationMinutes);
      const nextEnd = addMinutes(start, clampedDuration);

      return updateCalendarEvent(user.uid, event.id, {
        title: event.title,
        description: event.description,
        startTime: start.toISOString(),
        endTime: nextEnd.toISOString(),
        allDay: false,
        color: event.color,
        source: event.source,
        linkedTaskId: event.linkedTaskId,
      });
    },
    [user],
  );

  return {
    events,
    isLoading,
    error,
    createEvent,
    updateEvent,
    deleteEvent,
    moveEventToStart,
    resizeEventDuration,
  };
}
