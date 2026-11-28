import { CheckCircle2, Clock, Flame, Timer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { StatisticsOverview, StatsPeriod } from '@/types/statistics';
import { formatDurationMinutes } from '@/utils/date';

interface StatsKpiCardsProps {
  overview: StatisticsOverview;
  period: StatsPeriod;
}

const PERIOD_CAPTION: Record<StatsPeriod, string> = {
  daily: 'Last 14 days',
  weekly: 'Last 8 weeks',
  monthly: 'Last 6 months',
};

export function StatsKpiCards({ overview, period }: StatsKpiCardsProps) {
  const periodLabel = PERIOD_CAPTION[period];

  const items = [
    {
      label: 'Focus Time',
      value: formatDurationMinutes(overview.periodFocusMinutes),
      helper: `${periodLabel} · All-time: ${formatDurationMinutes(overview.totalFocusMinutes)}`,
      icon: Clock,
    },
    {
      label: 'Completed Tasks',
      value: String(overview.periodCompletedTasks),
      helper: `${periodLabel} · All-time: ${overview.totalCompletedTasks}`,
      icon: CheckCircle2,
    },
    {
      label: 'Pomodoro Sessions',
      value: String(overview.periodPomodoroSessions),
      helper:
        overview.averageSessionMinutes > 0
          ? `Avg ${overview.averageSessionMinutes}m per session`
          : 'No focus sessions recorded yet',
      icon: Timer,
    },
    {
      label: 'Current Streak',
      value: `${overview.streaks.currentStreakDays}d`,
      helper: `Longest: ${overview.streaks.longestStreakDays}d · ${overview.streaks.activeDaysLast30}/30 active days`,
      icon: Flame,
    },
  ] as const;

  return (
    <section aria-label="Productivity metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
