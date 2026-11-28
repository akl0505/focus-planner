import { Calendar, CheckSquare, Clock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  formatClockTime,
  formatFullDate,
  getGreeting,
  getLocalTimeZone,
} from '@/utils/date';

interface DashboardHeaderProps {
  now: Date;
}

export function DashboardHeader({ now }: DashboardHeaderProps) {
  const greeting = getGreeting(now);
  const fullDate = formatFullDate(now);
  const clockTime = formatClockTime(now);
  const timeZone = getLocalTimeZone();

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{fullDate}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-foreground">
            <Clock className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
            {clockTime}
          </span>
          <span className="hidden sm:inline text-muted-foreground">({timeZone})</span>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          {greeting}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm">
          <Link to="/focus">
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Start Focus
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/calendar">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Calendar
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/tasks">
            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Tasks
          </Link>
        </Button>
      </div>
    </section>
  );
}
