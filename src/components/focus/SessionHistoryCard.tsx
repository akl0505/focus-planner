import { format, isToday } from 'date-fns';
import { Clock, History, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import type { TaskItem } from '@/types/database';
import { formatDurationMinutes } from '@/utils/date';
import { FOCUS_MODE_LABELS } from '@/utils/focus';

interface SessionHistoryCardProps {
  taskTitleMap: ReadonlyMap<string, string>;
}

export function SessionHistoryCard({ taskTitleMap }: SessionHistoryCardProps) {
  const { sessions, isLoadingSessions } = useFocusTimer();

  const todayFocusSessions = sessions.filter(
    (item) => item.mode === 'focus' && item.startedAt && isToday(new Date(item.startedAt)),
  );
  const todayFocusMinutes = Math.round(
    todayFocusSessions.reduce((sum, item) => sum + item.actualSeconds, 0) / 60,
  );
  const recentSessions = sessions.slice(0, 8);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Recent Sessions
          </CardTitle>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Today: {formatDurationMinutes(todayFocusMinutes)}
          </span>
        </div>
        <CardDescription>
          {todayFocusSessions.length} focus{' '}
          {todayFocusSessions.length === 1 ? 'session' : 'sessions'} recorded today
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoadingSessions ? (
          <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Loading history...
          </div>
        ) : recentSessions.length === 0 ? (
          <div className="rounded-md border border-dashed border-border bg-surface/40 px-4 py-8 text-center">
            <p className="text-xs font-medium text-foreground">No sessions recorded yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Completed Pomodoro intervals will appear here automatically.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {recentSessions.map((session) => {
              const linkedTitle = session.taskId ? taskTitleMap.get(session.taskId) : undefined;
              const minutes = Math.max(1, Math.round(session.actualSeconds / 60));
              const started = new Date(session.startedAt);

              return (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={session.mode === 'focus' ? 'accent' : 'secondary'}
                        className="text-[10px]"
                      >
                        {FOCUS_MODE_LABELS[session.mode]}
                      </Badge>
                      {!session.completed && (
                        <span className="text-[10px] text-muted-foreground">Partial</span>
                      )}
                    </div>
                    {linkedTitle && (
                      <p className="truncate text-xs text-foreground">{linkedTitle}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      {Number.isNaN(started.getTime())
                        ? ''
                        : format(started, 'MMM d, h:mm a')}
                    </p>
                  </div>

                  <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-foreground">
                    {formatDurationMinutes(minutes)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export type { TaskItem };
