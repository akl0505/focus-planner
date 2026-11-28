import { Calendar, CheckCircle2, Clock, Layers, SlidersHorizontal } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/hooks/useTheme';

const COLOR_TOKENS = [
  { name: 'Background', swatchClass: 'bg-background border border-border', token: '--background' },
  { name: 'Surface', swatchClass: 'bg-surface border border-border', token: '--surface' },
  { name: 'Secondary', swatchClass: 'bg-secondary border border-border', token: '--secondary' },
  { name: 'Primary', swatchClass: 'bg-primary', token: '--primary' },
  { name: 'Accent', swatchClass: 'bg-accent border border-border', token: '--accent' },
  { name: 'Destructive', swatchClass: 'bg-destructive', token: '--destructive' },
] as const;

const ARCHITECTURE_MODULES = [
  { dir: 'src/pages', purpose: 'Top-level route views' },
  { dir: 'src/components/ui', purpose: 'Reusable shadcn/ui primitives' },
  { dir: 'src/layouts', purpose: 'Application shells and navigation frames' },
  { dir: 'src/hooks', purpose: 'Custom React hooks and state providers' },
  { dir: 'src/services', purpose: 'API and domain service layers' },
  { dir: 'src/types', purpose: 'Strict shared TypeScript interfaces' },
  { dir: 'src/utils', purpose: 'Pure helper functions' },
  { dir: 'src/db', purpose: 'Firebase client and database queries' },
] as const;

export function DesignSystemPage() {
  const { resolvedTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-150">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight">Focus Planner</span>
              <span className="ml-2 text-xs text-muted-foreground">Milestone 1</span>
            </div>
          </div>

          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <section className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Design System Foundation</Badge>
            <Badge variant="outline">Active theme: {resolvedTheme}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Minimal Modern UI Foundation
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Core color tokens, typography hierarchy, theme switching, and reusable component
            primitives configured for Focus Planner.
          </p>
        </section>

        <Separator />

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Color Tokens
              </CardTitle>
              <CardDescription>
                Neutral surfaces with a restrained indigo accent in light and dark modes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {COLOR_TOKENS.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col gap-1.5 rounded-md border border-border bg-surface/50 p-2.5"
                >
                  <div className={`h-8 w-full rounded-sm ${item.swatchClass}`} />
                  <div className="text-xs font-medium text-foreground">{item.name}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">{item.token}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Typography &amp; Hierarchy
              </CardTitle>
              <CardDescription>
                Inter for interface clarity and JetBrains Mono for timers and schedules.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-lg font-semibold tracking-tight">Heading — Weekly Schedule</p>
                <p className="text-sm text-foreground">
                  Body text — Plan deep work blocks around your existing calendar events.
                </p>
                <p className="text-xs text-muted-foreground">
                  Muted caption — Updated automatically with local time zone support.
                </p>
              </div>
              <Separator />
              <div className="flex items-center justify-between rounded-md bg-surface px-3 py-2">
                <span className="text-xs text-muted-foreground">Monospace timer readout</span>
                <span className="font-mono text-sm font-medium tabular-nums">25:00</span>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Core UI Primitives
              </CardTitle>
              <CardDescription>
                Buttons, badges, and inputs built on shadcn/ui patterns.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button size="sm">Primary</Button>
                <Button size="sm" variant="secondary">
                  Secondary
                </Button>
                <Button size="sm" variant="outline">
                  Outline
                </Button>
                <Button size="sm" variant="ghost">
                  Ghost
                </Button>
                <Button size="sm" variant="destructive">
                  Destructive
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="default">Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="accent">Accent</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Urgent</Badge>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="sample-input"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Sample input field
                </label>
                <Input
                  id="sample-input"
                  placeholder="Add a task or search schedule..."
                  readOnly
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Modular Architecture
              </CardTitle>
              <CardDescription>
                Directory boundaries prepared for upcoming milestones.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border text-xs">
                {ARCHITECTURE_MODULES.map((mod) => (
                  <li key={mod.dir} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                    <code className="font-mono text-foreground">{mod.dir}</code>
                    <span className="text-right text-muted-foreground">{mod.purpose}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
