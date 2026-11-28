import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useTasks';
import { subscribeToFocusSessions } from '@/services/focusSessionService';
import type { FocusSession } from '@/types/database';
import type { StatisticsOverview, StatsPeriod } from '@/types/statistics';
import { computeStatisticsOverview } from '@/utils/statistics';

export function useStatistics(period: StatsPeriod) {
  const { user } = useAuth();
  const { tasks, isLoading: isLoadingTasks, error: tasksError } = useTasks();

  const [sessions, setSessions] = React.useState<FocusSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = React.useState<boolean>(true);
  const [sessionsError, setSessionsError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!user) {
      setSessions([]);
      setIsLoadingSessions(false);
      return;
    }

    setIsLoadingSessions(true);
    setSessionsError(null);

    return subscribeToFocusSessions(
      user.uid,
      (nextSessions) => {
        setSessions(nextSessions);
        setIsLoadingSessions(false);
      },
      (message) => {
        setSessionsError(message);
        setIsLoadingSessions(false);
      },
      500,
    );
  }, [user]);

  const overview: StatisticsOverview = React.useMemo(
    () => computeStatisticsOverview(sessions, tasks, period),
    [sessions, tasks, period],
  );

  return {
    overview,
    isLoading: isLoadingTasks || isLoadingSessions,
    error: sessionsError ?? tasksError,
  };
}
