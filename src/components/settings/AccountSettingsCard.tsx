import * as React from 'react';
import { Check, KeyRound, Loader2, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
import { useAuth } from '@/hooks/useAuth';
import type { UpdateUserPreferencesInput, UserProfile } from '@/types/database';
import { validateFullName } from '@/utils/validation';

interface AccountSettingsCardProps {
  profile: UserProfile | null;
  onSave: (updates: UpdateUserPreferencesInput) => Promise<{ error: string | null }>;
}

export function AccountSettingsCard({ profile, onSave }: AccountSettingsCardProps) {
  const { user, requestPasswordReset, signOut } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = React.useState(
    profile?.displayName ?? user?.displayName ?? '',
  );
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  const [resetMessage, setResetMessage] = React.useState<string | null>(null);
  const [resetError, setResetError] = React.useState<string | null>(null);
  const [isSendingReset, setIsSendingReset] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  React.useEffect(() => {
    setDisplayName(profile?.displayName ?? user?.displayName ?? '');
  }, [profile?.displayName, user?.displayName]);

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);
    setSaved(false);

    const nameError = validateFullName(displayName);
    if (nameError) {
      setSaveError(nameError);
      return;
    }

    setIsSaving(true);
    const result = await onSave({ displayName: displayName.trim() });
    setIsSaving(false);

    if (result.error) {
      setSaveError(result.error);
      return;
    }

    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordReset = async () => {
    const email = user?.email;
    if (!email) return;

    setResetMessage(null);
    setResetError(null);
    setIsSendingReset(true);
    const result = await requestPasswordReset(email);
    setIsSendingReset(false);

    if (result.error) {
      setResetError(result.error);
    } else {
      setResetMessage(`Password reset email sent to ${email}.`);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    navigate('/login', { replace: true });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Account &amp; Profile
        </CardTitle>
        <CardDescription>Manage your display name, email, and account security.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={handleSaveProfile} className="space-y-3.5" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="settings-display-name" className="text-xs font-medium text-foreground">
                Display name
              </label>
              <Input
                id="settings-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                maxLength={80}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-email" className="text-xs font-medium text-foreground">
                Email address
              </label>
              <Input
                id="settings-email"
                value={user?.email ?? ''}
                readOnly
                disabled
                className="bg-surface/60"
              />
            </div>
          </div>

          {saveError && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {saveError}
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
              Save Profile
            </Button>
          </div>
        </form>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">Password &amp; Session</p>
            <p className="text-xs text-muted-foreground">
              Send a password reset link to your email or sign out of this device.
            </p>
            {resetMessage && <p className="text-xs text-success">{resetMessage}</p>}
            {resetError && <p className="text-xs text-destructive">{resetError}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePasswordReset}
              disabled={isSendingReset || !user?.email}
            >
              {isSendingReset ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Reset Password
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
