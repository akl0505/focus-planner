import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { DurationSettingsCard } from '@/components/focus/DurationSettingsCard';
import { SessionHistoryCard } from '@/components/focus/SessionHistoryCard';
import { TimerDisplayCard } from '@/components/focus/TimerDisplayCard';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { useTasks } from '@/hooks/useTasks';

export function FocusPage() {
  const { sessionError } = useFocusTimer();
  const { tasks } = useTasks();

  const activeTasks = React.useMemo(
    () => tasks.filter((task) => task.status !== 'done'),
    [tasks],
  );

  const taskTitleMap = React.useMemo(
    () => new Map(tasks.map((task) => [task.id, task.title])),
    [tasks],
  );

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Focus Mode</h2>
        <p className="text-xs text-muted-foreground">
          Your timer keeps running accurately even when you switch pages or browser tabs.
        </p>
      </div>

      {sessionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{sessionError}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <TimerDisplayCard activeTasks={activeTasks} />

        <div className="space-y-5">
          <DurationSettingsCard />
          <SessionHistoryCard taskTitleMap={taskTitleMap} />
        </div>
      </div>
    </div>
  );
}
