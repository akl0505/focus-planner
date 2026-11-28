import * as React from 'react';
import { Check, Clock, Globe, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DEFAULT_USER_PREFERENCES } from '@/db/userProfile';
import type { UpdateUserPreferencesInput, UserProfile } from '@/types/database';
import { getLocalTimeZone } from '@/utils/date';

interface SchedulePreferencesCardProps {
  profile: UserProfile | null;
  onSave: (updates: UpdateUserPreferencesInput) => Promise<{ error: string | null }>;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const COMMON_TIMEZONES = [
  'Asia/Ho_Chi_Minh',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
] as const;

const selectClass =
  'flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function SchedulePreferencesCard({ profile, onSave }: SchedulePreferencesCardProps) {
  const detectedTz = getLocalTimeZone();

  const [workStartHour, setWorkStartHour] = React.useState<number>(
    profile?.workStartHour ?? DEFAULT_USER_PREFERENCES.workStartHour,
  );
  const [workEndHour, setWorkEndHour] = React.useState<number>(
    profile?.workEndHour ?? DEFAULT_USER_PREFERENCES.workEndHour,
  );
  const [timeZone, setTimeZone] = React.useState<string>(profile?.timeZone ?? detectedTz);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    if (!profile) return;
    setWorkStartHour(profile.workStartHour);
    setWorkEndHour(profile.workEndHour);
    setTimeZone(profile.timeZone);
  }, [profile]);

  const timeZoneOptions = React.useMemo(() => {
    const set = new Set<string>([detectedTz, timeZone, ...COMMON_TIMEZONES]);
    return Array.from(set).filter(Boolean);
  }, [detectedTz, timeZone]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (workEndHour <= workStartHour) {
      setError('Work end hour must be later than work start hour.');
      return;
    }

    setIsSaving(true);
    const result = await onSave({
      workStartHour,
      workEndHour,
      timeZone,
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
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Working Hours &amp; Time Zone
        </CardTitle>
        <CardDescription>
          Used by Automatic Time Blocking to schedule tasks within your availability.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="settings-work-start" className="text-xs font-medium text-foreground">
                Work day starts
              </label>
              <select
                id="settings-work-start"
                value={workStartHour}
                onChange={(e) => {
                  const start = Number(e.target.value);
                  setWorkStartHour(start);
                  if (workEndHour <= start) {
                    setWorkEndHour(Math.min(23, start + 1));
                  }
                }}
                className={selectClass}
              >
                {HOURS.slice(0, 23).map((hour) => (
                  <option key={hour} value={hour}>
                    {formatHour(hour)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-work-end" className="text-xs font-medium text-foreground">
                Work day ends
              </label>
              <select
                id="settings-work-end"
                value={workEndHour}
                onChange={(e) => setWorkEndHour(Number(e.target.value))}
                className={selectClass}
              >
                {HOURS.filter((hour) => hour > workStartHour).map((hour) => (
                  <option key={hour} value={hour}>
                    {formatHour(hour)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="settings-timezone" className="text-xs font-medium text-foreground">
                Time zone
              </label>
              <button
                type="button"
                onClick={() => setTimeZone(detectedTz)}
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
              >
                <Globe className="h-3 w-3" aria-hidden="true" />
                Use detected ({detectedTz})
              </button>
            </div>
            <select
              id="settings-timezone"
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              className={selectClass}
            >
              {timeZoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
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
              Save Schedule
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
