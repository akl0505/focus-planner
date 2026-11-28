import * as React from 'react';
import { Check, Loader2, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useFocusTimer } from '@/hooks/useFocusTimer';

export function PomodoroPreferencesCard() {
  const { durations, updateDurations } = useFocusTimer();

  const [focusMin, setFocusMin] = React.useState(String(durations.focus));
  const [shortBreakMin, setShortBreakMin] = React.useState(String(durations.short_break));
  const [longBreakMin, setLongBreakMin] = React.useState(String(durations.long_break));
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setFocusMin(String(durations.focus));
    setShortBreakMin(String(durations.short_break));
    setLongBreakMin(String(durations.long_break));
  }, [durations]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    const nextFocus = Number(focusMin);
    const nextShort = Number(shortBreakMin);
    const nextLong = Number(longBreakMin);

    if (
      !Number.isInteger(nextFocus) ||
      !Number.isInteger(nextShort) ||
      !Number.isInteger(nextLong)
    ) {
      setError('Durations must be whole numbers in minutes.');
      return;
    }

    setIsSaving(true);
    const result = await updateDurations({
      focus: nextFocus,
      short_break: nextShort,
      long_break: nextLong,
    });
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Pomodoro Defaults
        </CardTitle>
        <CardDescription>
          Default focus and break durations synchronized with Focus Mode.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="settings-focus-min" className="text-xs font-medium text-foreground">
                Focus (minutes)
              </label>
              <Input
                id="settings-focus-min"
                type="number"
                min={5}
                max={180}
                value={focusMin}
                onChange={(e) => setFocusMin(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-short-min" className="text-xs font-medium text-foreground">
                Short break (minutes)
              </label>
              <Input
                id="settings-short-min"
                type="number"
                min={1}
                max={60}
                value={shortBreakMin}
                onChange={(e) => setShortBreakMin(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-long-min" className="text-xs font-medium text-foreground">
                Long break (minutes)
              </label>
              <Input
                id="settings-long-min"
                type="number"
                min={5}
                max={90}
                value={longBreakMin}
                onChange={(e) => setLongBreakMin(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs text-success">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Saved
              </span>
            )}
            <Button type="submit" size="sm" disabled={isSaving}>
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Save Defaults
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
