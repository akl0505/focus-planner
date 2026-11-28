import { AlertCircle, Loader2 } from 'lucide-react';
import { AccountSettingsCard } from '@/components/settings/AccountSettingsCard';
import { AppearanceSettingsCard } from '@/components/settings/AppearanceSettingsCard';
import { PomodoroPreferencesCard } from '@/components/settings/PomodoroPreferencesCard';
import { SchedulePreferencesCard } from '@/components/settings/SchedulePreferencesCard';
import { useUserProfile } from '@/hooks/useUserProfile';

export function SettingsPage() {
  const { profile, isLoading, error, savePreferences } = useUserProfile();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Settings</h2>
        <p className="text-xs text-muted-foreground">
          Personalize your profile, theme, working hours, and Focus Mode defaults.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-border bg-card text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Loading preferences...</span>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <AccountSettingsCard profile={profile} onSave={savePreferences} />
          <AppearanceSettingsCard onSave={savePreferences} />
          <SchedulePreferencesCard profile={profile} onSave={savePreferences} />
          <PomodoroPreferencesCard />
        </div>
      )}
    </div>
  );
}
