import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { cn } from '@/lib/utils';
import type { FocusSessionMode, TaskItem } from '@/types/database';
import { FOCUS_MODE_LABELS, formatCountdown } from '@/utils/focus';

interface TimerDisplayCardProps {
  activeTasks: readonly TaskItem[];
}

const MODES: readonly FocusSessionMode[] = ['focus', 'short_break', 'long_break'];

export function TimerDisplayCard({ activeTasks }: TimerDisplayCardProps) {
  const {
    mode,
    status,
    remainingSeconds,
    totalSeconds,
    selectedTaskId,
    soundEnabled,
    completedFocusCycles,
    setMode,
    setSelectedTaskId,
    toggleSound,
    start,
    pause,
    resume,
    reset,
    finishEarly,
  } = useFocusTimer();

  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  const cyclePosition = completedFocusCycles % 4;

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-6 p-6 sm:p-8">
        {/* Mode switcher + sound toggle */}
        <div className="flex w-full items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Pomodoro mode"
            className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5"
          >
            {MODES.map((item) => {
              const isActive = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setMode(item)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-background text-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {FOCUS_MODE_LABELS[item]}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
            title={soundEnabled ? 'Chime on' : 'Chime muted'}
            className="h-8 w-8 text-muted-foreground"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>

        {/* Circular timer ring */}
        <div className="relative flex h-60 w-60 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-secondary"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="text-primary transition-[stroke-dashoffset] duration-300 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {FOCUS_MODE_LABELS[mode]}
            </span>
            <span className="mt-1 font-mono text-5xl font-semibold tracking-tight tabular-nums text-foreground">
              {formatCountdown(remainingSeconds)}
            </span>
            <span className="mt-2 text-xs text-muted-foreground">
              {status === 'running'
                ? 'In progress'
                : status === 'paused'
                  ? 'Paused'
                  : 'Ready'}
            </span>
          </div>
        </div>

        {/* Cycle dots */}
        <div className="flex items-center gap-2" aria-label="Pomodoro cycle progress">
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={cn(
                'h-2 w-2 rounded-full transition-colors',
                index < cyclePosition ? 'bg-primary' : 'bg-secondary',
              )}
            />
          ))}
          <span className="ml-1 text-[11px] text-muted-foreground">
            {completedFocusCycles} focus {completedFocusCycles === 1 ? 'cycle' : 'cycles'}
          </span>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {status === 'idle' && (
            <Button type="button" size="lg" onClick={start} className="min-w-32">
              <Play className="h-4 w-4" aria-hidden="true" />
              Start
            </Button>
          )}

          {status === 'running' && (
            <Button type="button" size="lg" variant="secondary" onClick={pause} className="min-w-32">
              <Pause className="h-4 w-4" aria-hidden="true" />
              Pause
            </Button>
          )}

          {status === 'paused' && (
            <Button type="button" size="lg" onClick={resume} className="min-w-32">
              <Play className="h-4 w-4" aria-hidden="true" />
              Resume
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={reset}
            disabled={status === 'idle' && remainingSeconds === totalSeconds}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>

          {status !== 'idle' && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => void finishEarly()}
              aria-label="Finish and skip to next interval"
              title="Finish current session"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              Finish
            </Button>
          )}
        </div>

        {/* Optional linked task selector */}
        <div className="w-full max-w-sm space-y-1.5 pt-2">
          <label
            htmlFor="focus-task-select"
            className="block text-xs font-medium text-muted-foreground"
          >
            Linked task (optional)
          </label>
          <select
            id="focus-task-select"
            value={selectedTaskId ?? ''}
            onChange={(e) => setSelectedTaskId(e.target.value || null)}
            className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">No specific task</option>
            {activeTasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>
      </CardContent>
    </Card>
  );
}
