import * as React from 'react';
import { getLocalDateKey } from '@/utils/date';

const STORAGE_PREFIX = 'focus-planner-daily-focus-';

function readStoredNote(dateKey: string): string {
  if (typeof window === 'undefined') {
    return '';
  }
  try {
    return window.localStorage.getItem(`${STORAGE_PREFIX}${dateKey}`) ?? '';
  } catch {
    return '';
  }
}

/**
 * Persists a lightweight "Today's Main Focus" note in localStorage, keyed by local date.
 */
export function useDailyFocusNote(date: Date) {
  const dateKey = getLocalDateKey(date);
  const [note, setNoteState] = React.useState<string>(() => readStoredNote(dateKey));

  React.useEffect(() => {
    setNoteState(readStoredNote(dateKey));
  }, [dateKey]);

  const setNote = React.useCallback(
    (value: string) => {
      setNoteState(value);
      try {
        if (value.trim().length === 0) {
          window.localStorage.removeItem(`${STORAGE_PREFIX}${dateKey}`);
        } else {
          window.localStorage.setItem(`${STORAGE_PREFIX}${dateKey}`, value);
        }
      } catch {
        // Ignore storage errors
      }
    },
    [dateKey],
  );

  const clearNote = React.useCallback(() => setNote(''), [setNote]);

  return { note, setNote, clearNote };
}
