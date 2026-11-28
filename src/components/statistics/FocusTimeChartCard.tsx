import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { formatDurationMinutes } from '@/utils/date';

interface FocusTimeChartCardProps {
  data: readonly StatsChartPoint[];
  period: StatsPeriod;
}

const PERIOD_DESCRIPTION: Record<StatsPeriod, string> = {
  daily: 'Recorded focus minutes per day (last 14 days)',
  weekly: 'Recorded focus minutes per week (last 8 weeks)',
  monthly: 'Recorded focus minutes per month (last 6 months)',
};

export function FocusTimeChartCard({ data, period }: FocusTimeChartCardProps) {
  const hasAnyData = data.some((point) => point.focusMinutes > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Focus Time</CardTitle>
        <CardDescription>{PERIOD_DESCRIPTION[period]}</CardDescription>
      </CardHeader>
      <CardContent>
        {!hasAnyData ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/40 px-4 text-center">
            <p className="text-sm font-medium text-foreground">No focus sessions in this range</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Complete a Pomodoro session in Focus Mode to see your real focus minutes charted here.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...data]} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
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
                  cursor={{ fill: 'var(--secondary)', opacity: 0.45 }}
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--foreground)',
                  }}
                  formatter={(value) => [
                    formatDurationMinutes(typeof value === 'number' ? value : Number(value ?? 0)),
                    'Focus time',
                  ]}
                />
                <Bar
                  dataKey="focusMinutes"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
