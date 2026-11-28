import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { PriorityBreakdownItem } from '@/types/statistics';
import { PRIORITY_BADGE_VARIANT } from '@/utils/tasks';

interface PriorityBreakdownCardProps {
  items: readonly PriorityBreakdownItem[];
}

export function PriorityBreakdownCard({ items }: PriorityBreakdownCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Task Completion by Priority</CardTitle>
        <CardDescription>Real completion ratio across your task priorities</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => {
          const total = item.completedCount + item.openCount;
          const pct = total > 0 ? Math.round((item.completedCount / total) * 100) : 0;

          return (
            <div key={item.priority} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Badge variant={PRIORITY_BADGE_VARIANT[item.priority]} className="text-[11px]">
                    {item.label}
                  </Badge>
                  <span className="text-muted-foreground">
                    {item.completedCount} done · {item.openCount} open
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-foreground">{pct}%</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
