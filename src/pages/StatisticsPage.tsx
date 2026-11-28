import * as React from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { FocusTimeChartCard } from '@/components/statistics/FocusTimeChartCard';
import { PriorityBreakdownCard } from '@/components/statistics/PriorityBreakdownCard';
import { StatsKpiCards } from '@/components/statistics/StatsKpiCards';
import { TasksAndSessionsChartCard } from '@/components/statistics/TasksAndSessionsChartCard';
import { useStatistics } from '@/hooks/useStatistics';
import { cn } from '@/lib/utils';
import type { StatsPeriod } from '@/types/statistics';

const PERIOD_OPTIONS: ReadonlyArray<{ value: StatsPeriod; label: string }> = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function StatisticsPage() {
  const [period, setPeriod] = React.useState<StatsPeriod>('daily');
  const { overview, isLoading, error } = useStatistics(period);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">Statistics</h2>
          <p className="text-xs text-muted-foreground">
            Calculated exclusively from your recorded focus sessions and completed tasks.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Statistics time period"
          className="inline-flex w-fit items-center rounded-lg border border-border bg-surface p-0.5"
        >
          {PERIOD_OPTIONS.map((option) => {
            const isActive = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPeriod(option.value)}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-background text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-border bg-card text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Loading statistics...</span>
          </div>
        </div>
      ) : (
        <>
          <StatsKpiCards overview={overview} period={period} />

          <section className="grid gap-6 lg:grid-cols-2">
            <FocusTimeChartCard data={overview.series} period={period} />
            <TasksAndSessionsChartCard data={overview.series} period={period} />
          </section>

          <PriorityBreakdownCard items={overview.priorityBreakdown} />
        </>
      )}
    </div>
  );
}
