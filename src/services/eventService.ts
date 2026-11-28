import {
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { eventDocRef, eventsCollectionRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validateEventInput } from '@/db/validators';
import type { CalendarEvent, CalendarEventInput } from '@/types/database';

export function subscribeToEvents(
  userId: string,
  onData: (events: CalendarEvent[]) => void,
  onError: (message: string) => void,
): () => void {
  if (!firestoreDb) {
    onData([]);
    return () => {};
  }

  const eventsQuery = query(eventsCollectionRef(userId), orderBy('startTime', 'asc'));

  return onSnapshot(
    eventsQuery,
    (snapshot) => {
      const items: CalendarEvent[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title ?? ''),
          description: typeof data.description === 'string' ? data.description : null,
          startTime: String(data.startTime ?? ''),
          endTime: String(data.endTime ?? ''),
          allDay: Boolean(data.allDay),
          color: String(data.color ?? '#4f46e5'),
          source: data.source === 'time_block' ? 'time_block' : 'manual',
          linkedTaskId: typeof data.linkedTaskId === 'string' ? data.linkedTaskId : null,
          createdAt: String(data.createdAt ?? ''),
          updatedAt: String(data.updatedAt ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError(error.message || 'Failed to load calendar events.');
    },
  );
}

export async function createCalendarEvent(
  userId: string,
  input: CalendarEventInput,
): Promise<{ id: string | null; error: string | null }> {
  const validationError = validateEventInput(input);
  if (validationError) {
    return { id: null, error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const docRef = await addDoc(eventsCollectionRef(userId), {
      title: input.title.trim(),
      description: input.description?.trim() || null,
      startTime: input.startTime,
      endTime: input.endTime,
      allDay: input.allDay,
      color: input.color,
      source: input.source ?? 'manual',
      linkedTaskId: input.linkedTaskId ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return {
      id: null,
      error: error instanceof Error ? error.message : 'Could not create event.',
    };
  }
}

export async function updateCalendarEvent(
  userId: string,
  eventId: string,
  input: CalendarEventInput,
): Promise<{ error: string | null }> {
  const validationError = validateEventInput(input);
  if (validationError) {
    return { error: validationError };
  }

  try {
    await updateDoc(eventDocRef(userId, eventId), {
      title: input.title.trim(),
      description: input.description?.trim() || null,
      startTime: input.startTime,
      endTime: input.endTime,
      allDay: input.allDay,
      color: input.color,
      source: input.source ?? 'manual',
      linkedTaskId: input.linkedTaskId ?? null,
      updatedAt: new Date().toISOString(),
    });
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not update event.',
    };
  }
}

export async function deleteCalendarEvent(
  userId: string,
  eventId: string,
): Promise<{ error: string | null }> {
  try {
    await deleteDoc(eventDocRef(userId, eventId));
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not delete event.',
    };
  }
}
