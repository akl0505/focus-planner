import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { StatsChartPoint, StatsPeriod } from '@/types/statistics';

interface TasksAndSessionsChartCardProps {
  data: readonly StatsChartPoint[];
  period: StatsPeriod;
}

const PERIOD_DESCRIPTION: Record<StatsPeriod, string> = {
  daily: 'Completed tasks & Pomodoro sessions per day (last 14 days)',
  weekly: 'Completed tasks & Pomodoro sessions per week (last 8 weeks)',
  monthly: 'Completed tasks & Pomodoro sessions per month (last 6 months)',
};

export function TasksAndSessionsChartCard({ data, period }: TasksAndSessionsChartCardProps) {
  const hasAnyData = data.some(
    (point) => point.completedTasks > 0 || point.pomodoroSessions > 0,
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <CardTitle>Tasks &amp; Pomodoro Sessions</CardTitle>
            <CardDescription>{PERIOD_DESCRIPTION[period]}</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              Completed Tasks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              Pomodoro Sessions
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!hasAnyData ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/40 px-4 text-center">
            <p className="text-sm font-medium text-foreground">No completed activity yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Finish tasks or Pomodoro sessions to track your output over time.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[...data]} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--foreground)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="completedTasks"
                  name="Completed Tasks"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'var(--primary)' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="pomodoroSessions"
                  name="Pomodoro Sessions"
                  stroke="var(--success)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'var(--success)' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
