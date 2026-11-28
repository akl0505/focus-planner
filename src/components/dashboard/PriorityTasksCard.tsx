import { ArrowRight, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { DashboardTask, TaskPriority } from '@/types/dashboard';
import { formatDurationMinutes } from '@/utils/date';

interface PriorityTasksCardProps {
  tasks: readonly DashboardTask[];
}

const PRIORITY_BADGE_VARIANT: Record<TaskPriority, BadgeProps['variant']> = {
  urgent: 'destructive',
  high: 'accent',
  medium: 'secondary',
  low: 'outline',
};

export function PriorityTasksCard({ tasks }: PriorityTasksCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle>Priority Tasks</CardTitle>
          <CardDescription>Tasks sorted by priority and upcoming deadline</CardDescription>
        </div>

        <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground">
          <Link to="/tasks">
            View All
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="flex-1">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/40 px-4 py-10 text-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">No priority tasks yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Add tasks with deadlines and duration estimates to track them and schedule time blocks.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/tasks">Go to Tasks</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {task.projectName && <span>{task.projectName}</span>}
                    {task.estimatedMinutes !== null && (
                      <span className="font-mono tabular-nums">
                        {formatDurationMinutes(task.estimatedMinutes)}
                      </span>
                    )}
                  </div>
                </div>

                <Badge variant={PRIORITY_BADGE_VARIANT[task.priority]} className="capitalize">
                  {task.priority}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
