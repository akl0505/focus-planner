import { ArrowUpRight, BarChart3, Music, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const SHORTCUTS = [
  {
    to: '/focus',
    title: 'Focus Mode',
    description: 'Start a Pomodoro session with distraction-free timing.',
    icon: Timer,
  },
  {
    to: '/music',
    title: 'Background Music',
    description: 'Play ambient audio or local tracks while you work.',
    icon: Music,
  },
  {
    to: '/statistics',
    title: 'Statistics',
    description: 'Review your recorded focus hours, tasks, and streaks.',
    icon: BarChart3,
  },
] as const;

export function QuickShortcutsCard() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Workspace Shortcuts</CardTitle>
        <CardDescription>Jump directly into focus tools and analytics</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2.5 sm:grid-cols-3">
        {SHORTCUTS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col justify-between gap-2 rounded-md border border-border bg-surface/40 p-3.5 transition-colors duration-150 hover:bg-surface"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors group-hover:text-foreground">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">{title}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
