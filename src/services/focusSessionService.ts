import { addDoc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { focusSessionsCollectionRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validateFocusSessionInput } from '@/db/validators';
import type {
  FocusSession,
  FocusSessionInput,
  FocusSessionMode,
} from '@/types/database';

function parseMode(value: unknown): FocusSessionMode {
  if (value === 'focus' || value === 'short_break' || value === 'long_break') {
    return value;
  }
  return 'focus';
}

export function subscribeToFocusSessions(
  userId: string,
  onData: (sessions: FocusSession[]) => void,
  onError: (message: string) => void,
  maxItems = 50,
): () => void {
  if (!firestoreDb) {
    onData([]);
    return () => {};
  }

  const sessionsQuery = query(
    focusSessionsCollectionRef(userId),
    orderBy('startedAt', 'desc'),
    limit(maxItems),
  );

  return onSnapshot(
    sessionsQuery,
    (snapshot) => {
      const items: FocusSession[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          mode: parseMode(data.mode),
          plannedMinutes: typeof data.plannedMinutes === 'number' ? data.plannedMinutes : 25,
          actualSeconds: typeof data.actualSeconds === 'number' ? data.actualSeconds : 0,
          completed: Boolean(data.completed),
          taskId: typeof data.taskId === 'string' ? data.taskId : null,
          startedAt: String(data.startedAt ?? ''),
          endedAt: String(data.endedAt ?? ''),
          createdAt: String(data.createdAt ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError(error.message || 'Failed to load focus sessions.');
    },
  );
}

export async function recordFocusSession(
  userId: string,
  input: FocusSessionInput,
): Promise<{ id: string | null; error: string | null }> {
  const validationError = validateFocusSessionInput(input);
  if (validationError) {
    return { id: null, error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const docRef = await addDoc(focusSessionsCollectionRef(userId), {
      mode: input.mode,
      plannedMinutes: input.plannedMinutes,
      actualSeconds: input.actualSeconds,
      completed: input.completed,
      taskId: input.taskId ?? null,
      startedAt: input.startedAt,
      endedAt: input.endedAt,
      createdAt: nowIso,
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return {
      id: null,
      error: error instanceof Error ? error.message : 'Could not save focus session.',
    };
  }
}
