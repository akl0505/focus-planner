import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface PagePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  milestone: string;
  plannedFeatures: readonly string[];
}

export function PagePlaceholder({
  icon: Icon,
  title,
  description,
  milestone,
  plannedFeatures,
}: PagePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Badge variant="accent">{milestone}</Badge>
          <Badge variant="outline">Shell Ready</Badge>
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader className="flex-row items-start gap-3 space-y-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <CardTitle>Planned for {milestone}</CardTitle>
            <CardDescription>
              This route is connected to the main navigation shell and ready for implementation.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {plannedFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
