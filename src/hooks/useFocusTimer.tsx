import * as React from 'react';
import { getUserProfile, updateUserProfile } from '@/db/userProfile';
import { useAuth } from '@/hooks/useAuth';
import {
  recordFocusSession,
  subscribeToFocusSessions,
} from '@/services/focusSessionService';
import type { FocusSession, FocusSessionMode } from '@/types/database';
import {
  DEFAULT_FOCUS_DURATIONS,
  FOCUS_MODE_LABELS,
  formatCountdown,
  playCompletionChime,
  type FocusDurations,
} from '@/utils/focus';

export type TimerStatus = 'idle' | 'running' | 'paused';

const DURATIONS_STORAGE_KEY = 'focus-planner-pomodoro-durations';
const SOUND_STORAGE_KEY = 'focus-planner-pomodoro-sound';

function readStoredDurations(): FocusDurations {
  if (typeof window === 'undefined') {
    return DEFAULT_FOCUS_DURATIONS;
  }
  try {
    const raw = window.localStorage.getItem(DURATIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_FOCUS_DURATIONS;
    const parsed = JSON.parse(raw) as Partial<FocusDurations>;
    return {
      focus:
        typeof parsed.focus === 'number' && parsed.focus >= 5 && parsed.focus <= 180
          ? Math.round(parsed.focus)
          : DEFAULT_FOCUS_DURATIONS.focus,
      short_break:
        typeof parsed.short_break === 'number' &&
        parsed.short_break >= 1 &&
        parsed.short_break <= 60
          ? Math.round(parsed.short_break)
          : DEFAULT_FOCUS_DURATIONS.short_break,
      long_break:
        typeof parsed.long_break === 'number' &&
        parsed.long_break >= 5 &&
        parsed.long_break <= 90
          ? Math.round(parsed.long_break)
          : DEFAULT_FOCUS_DURATIONS.long_break,
    };
  } catch {
    return DEFAULT_FOCUS_DURATIONS;
  }
}

function readStoredSound(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

interface FocusTimerContextValue {
  mode: FocusSessionMode;
  status: TimerStatus;
  durations: FocusDurations;
  remainingSeconds: number;
  totalSeconds: number;
  selectedTaskId: string | null;
  soundEnabled: boolean;
  completedFocusCycles: number;
  sessions: FocusSession[];
  isLoadingSessions: boolean;
  sessionError: string | null;
  setMode: (nextMode: FocusSessionMode) => void;
  setSelectedTaskId: (taskId: string | null) => void;
  toggleSound: () => void;
  updateDurations: (next: FocusDurations) => Promise<{ error: string | null }>;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  finishEarly: () => Promise<void>;
}

const FocusTimerContext = React.createContext<FocusTimerContextValue | undefined>(undefined);

export function FocusTimerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [durations, setDurationsState] = React.useState<FocusDurations>(readStoredDurations);
  const [mode, setModeState] = React.useState<FocusSessionMode>('focus');
  const [status, setStatus] = React.useState<TimerStatus>('idle');
  const [remainingSeconds, setRemainingSeconds] = React.useState<number>(
    () => readStoredDurations().focus * 60,
  );
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(readStoredSound);
  const [completedFocusCycles, setCompletedFocusCycles] = React.useState<number>(0);

  const [sessions, setSessions] = React.useState<FocusSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = React.useState<boolean>(true);
  const [sessionError, setSessionError] = React.useState<string | null>(null);

  // Wall-clock refs for drift-free timing across tabs and page navigation
  const targetEndTimeRef = React.useRef<number | null>(null);
  const sessionStartedAtRef = React.useRef<string | null>(null);
  const remainingSecondsRef = React.useRef<number>(remainingSeconds);
  const completingRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    remainingSecondsRef.current = remainingSeconds;
  }, [remainingSeconds]);

  const totalSeconds = durations[mode] * 60;

  // Sync saved Pomodoro durations from user profile on sign-in
  React.useEffect(() => {
    if (!user) {
      setSessions([]);
      setIsLoadingSessions(false);
      return;
    }

    let active = true;
    getUserProfile(user.uid)
      .then((profile) => {
        if (!active || !profile) return;
        const synced: FocusDurations = {
          focus: profile.pomodoroFocusMinutes,
          short_break: profile.pomodoroShortBreakMinutes,
          long_break: profile.pomodoroLongBreakMinutes,
        };
        setDurationsState(synced);
        if (status === 'idle') {
          setRemainingSeconds(synced[mode] * 60);
        }
      })
      .catch(() => {
        // Keep local durations if profile unavailable
      });

    setIsLoadingSessions(true);
    const unsubscribe = subscribeToFocusSessions(
      user.uid,
      (nextSessions) => {
        setSessions(nextSessions);
        setIsLoadingSessions(false);
      },
      (message) => {
        setSessionError(message);
        setIsLoadingSessions(false);
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const completeAndAdvance = React.useCallback(
    async (completedFullDuration: boolean) => {
      if (completingRef.current) {
        return;
      }
      completingRef.current = true;

      const endedAtIso = new Date().toISOString();
      const plannedMinutes = Math.max(1, Math.round(durations[mode]));
      const plannedSeconds = plannedMinutes * 60;
      const liveRemaining =
        targetEndTimeRef.current !== null
          ? Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000))
          : remainingSecondsRef.current;
      const elapsedSeconds = completedFullDuration
        ? plannedSeconds
        : Math.max(0, Math.round(plannedSeconds - liveRemaining));
      const startedAtIso =
        sessionStartedAtRef.current ??
        new Date(Date.now() - elapsedSeconds * 1000).toISOString();

      targetEndTimeRef.current = null;
      sessionStartedAtRef.current = null;
      setStatus('idle');

      if (soundEnabled && completedFullDuration) {
        playCompletionChime();
      }

      // Record session to Firestore if completed or at least 1 second elapsed
      if (user && (completedFullDuration || elapsedSeconds >= 1)) {
        const result = await recordFocusSession(user.uid, {
          mode,
          plannedMinutes,
          actualSeconds: Math.round(Math.min(14400, Math.max(1, elapsedSeconds))),
          completed: completedFullDuration,
          taskId: mode === 'focus' ? selectedTaskId : null,
          startedAt: startedAtIso,
          endedAt: endedAtIso,
        });
        if (result.error) {
          setSessionError(result.error);
        }
      }

      // Advance cleanly to next mode
      let nextMode: FocusSessionMode = 'focus';
      if (mode === 'focus') {
        const nextCycles = completedFullDuration
          ? completedFocusCycles + 1
          : completedFocusCycles;
        setCompletedFocusCycles(nextCycles);
        nextMode = nextCycles > 0 && nextCycles % 4 === 0 ? 'long_break' : 'short_break';
      } else {
        nextMode = 'focus';
      }

      setModeState(nextMode);
      setRemainingSeconds(durations[nextMode] * 60);
      completingRef.current = false;
    },
    [
      completedFocusCycles,
      durations,
      mode,
      selectedTaskId,
      soundEnabled,
      user,
    ],
  );

  // Wall-clock tick + visibilitychange sync so background tab throttling never causes drift
  React.useEffect(() => {
    if (status !== 'running') {
      return;
    }

    const syncClock = () => {
      if (targetEndTimeRef.current === null) {
        return;
      }
      const msLeft = targetEndTimeRef.current - Date.now();
      const nextSeconds = Math.max(0, Math.ceil(msLeft / 1000));
      setRemainingSeconds(nextSeconds);
      if (nextSeconds <= 0) {
        void completeAndAdvance(true);
      }
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [status, completeAndAdvance]);

  // Reflect active countdown in browser tab title
  React.useEffect(() => {
    if (status === 'running') {
      document.title = `${formatCountdown(remainingSeconds)} · ${FOCUS_MODE_LABELS[mode]} — Focus Planner`;
    } else {
      document.title = 'Focus Planner';
    }
    return () => {
      document.title = 'Focus Planner';
    };
  }, [status, remainingSeconds, mode]);

  const start = React.useCallback(() => {
    setSessionError(null);
    const secondsToRun = remainingSeconds > 0 ? remainingSeconds : durations[mode] * 60;
    if (!sessionStartedAtRef.current) {
      sessionStartedAtRef.current = new Date().toISOString();
    }
    targetEndTimeRef.current = Date.now() + secondsToRun * 1000;
    setRemainingSeconds(secondsToRun);
    setStatus('running');
  }, [durations, mode, remainingSeconds]);

  const pause = React.useCallback(() => {
    if (targetEndTimeRef.current !== null) {
      const nextSeconds = Math.max(1, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
      setRemainingSeconds(nextSeconds);
    }
    targetEndTimeRef.current = null;
    setStatus('paused');
  }, []);

  const resume = React.useCallback(() => {
    start();
  }, [start]);

  const reset = React.useCallback(() => {
    targetEndTimeRef.current = null;
    sessionStartedAtRef.current = null;
    setStatus('idle');
    setRemainingSeconds(durations[mode] * 60);
  }, [durations, mode]);

  const setMode = React.useCallback(
    (nextMode: FocusSessionMode) => {
      targetEndTimeRef.current = null;
      sessionStartedAtRef.current = null;
      setStatus('idle');
      setModeState(nextMode);
      setRemainingSeconds(durations[nextMode] * 60);
    },
    [durations],
  );

  const toggleSound = React.useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const updateDurations = React.useCallback(
    async (next: FocusDurations): Promise<{ error: string | null }> => {
      if (next.focus < 5 || next.focus > 180) {
        return { error: 'Focus duration must be between 5 and 180 minutes.' };
      }
      if (next.short_break < 1 || next.short_break > 60) {
        return { error: 'Short break must be between 1 and 60 minutes.' };
      }
      if (next.long_break < 5 || next.long_break > 90) {
        return { error: 'Long break must be between 5 and 90 minutes.' };
      }

      setDurationsState(next);
      try {
        window.localStorage.setItem(DURATIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }

      if (status === 'idle') {
        setRemainingSeconds(next[mode] * 60);
      }

      if (user) {
        const result = await updateUserProfile(user.uid, {
          pomodoroFocusMinutes: next.focus,
          pomodoroShortBreakMinutes: next.short_break,
          pomodoroLongBreakMinutes: next.long_break,
        });
        if (result.error) {
          return { error: result.error };
        }
      }

      return { error: null };
    },
    [mode, status, user],
  );

  const finishEarly = React.useCallback(async () => {
    await completeAndAdvance(false);
  }, [completeAndAdvance]);

  const value = React.useMemo<FocusTimerContextValue>(
    () => ({
      mode,
      status,
      durations,
      remainingSeconds,
      totalSeconds,
      selectedTaskId,
      soundEnabled,
      completedFocusCycles,
      sessions,
      isLoadingSessions,
      sessionError,
      setMode,
      setSelectedTaskId,
      toggleSound,
      updateDurations,
      start,
      pause,
      resume,
      reset,
      finishEarly,
    }),
    [
      mode,
      status,
      durations,
      remainingSeconds,
      totalSeconds,
      selectedTaskId,
      soundEnabled,
      completedFocusCycles,
      sessions,
      isLoadingSessions,
      sessionError,
      setMode,
      toggleSound,
      updateDurations,
      start,
      pause,
      resume,
      reset,
      finishEarly,
    ],
  );

  return <FocusTimerContext.Provider value={value}>{children}</FocusTimerContext.Provider>;
}

export function useFocusTimer(): FocusTimerContextValue {
  const context = React.useContext(FocusTimerContext);
  if (!context) {
    throw new Error('useFocusTimer must be used within a FocusTimerProvider');
  }
  return context;
}
