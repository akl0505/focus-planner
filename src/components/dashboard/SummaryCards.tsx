import { Calendar, CheckCircle2, CheckSquare, Timer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { DashboardSummaryMetrics } from '@/types/dashboard';
import { formatDurationMinutes } from '@/utils/date';

interface SummaryCardsProps {
  metrics: DashboardSummaryMetrics;
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  const items = [
    {
      label: "Today's Events",
      value: String(metrics.todayEventsCount),
      helper: metrics.todayEventsCount === 0 ? 'No events scheduled' : 'On your calendar today',
      icon: Calendar,
    },
    {
      label: 'Open Tasks',
      value: String(metrics.openTasksCount),
      helper: metrics.openTasksCount === 0 ? 'All caught up' : 'Remaining to complete',
      icon: CheckSquare,
    },
    {
      label: 'Focus Time',
      value: formatDurationMinutes(metrics.focusMinutesToday),
      helper:
        metrics.focusMinutesToday === 0
          ? 'No focus sessions yet'
          : 'Recorded today',
      icon: Timer,
    },
    {
      label: 'Completed Today',
      value: String(metrics.completedTodayCount),
      helper:
        metrics.completedTodayCount === 0
          ? 'Tasks & sessions finished'
          : 'Completed today',
      icon: CheckCircle2,
    },
  ] as const;

  return (
    <section aria-label="Daily summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, helper, icon: Icon }) => (
        <Card key={label}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
              <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {value}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
