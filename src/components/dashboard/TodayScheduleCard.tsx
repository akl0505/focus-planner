import { ArrowRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { DashboardEvent } from '@/types/dashboard';
import { formatClockTime, formatTimeRange } from '@/utils/date';

interface TodayScheduleCardProps {
  events: readonly DashboardEvent[];
  now: Date;
}

export function TodayScheduleCard({ events, now }: TodayScheduleCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle>Today&apos;s Schedule</CardTitle>
          <CardDescription>
            Current time:{' '}
            <span className="font-mono tabular-nums text-foreground">
              {formatClockTime(now)}
            </span>
          </CardDescription>
        </div>

        <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground">
          <Link to="/calendar">
            Open Calendar
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="flex-1">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/40 px-4 py-10 text-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">No events scheduled today</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Your upcoming calendar events and time blocks will appear here once created.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/calendar">Go to Calendar</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {events.map((event) => (
              <li key={event.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: event.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-medium text-foreground">
                    {event.title}
                  </span>
                </div>

                {event.allDay ? (
                  <Badge variant="secondary">All day</Badge>
                ) : (
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {formatTimeRange(event.startTime, event.endTime)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
