import * as React from 'react';
import { updateProfile as updateFirebaseAuthProfile } from 'firebase/auth';
import { ensureUserProfile, updateUserProfile } from '@/db/userProfile';
import { useAuth } from '@/hooks/useAuth';
import type { UpdateUserPreferencesInput, UserProfile } from '@/types/database';

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!user) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    ensureUserProfile(user)
      .then((loaded) => {
        if (active) {
          setProfile(loaded);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load profile.');
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  const savePreferences = React.useCallback(
    async (updates: UpdateUserPreferencesInput): Promise<{ error: string | null }> => {
      if (!user) {
        return { error: 'You must be signed in to update settings.' };
      }

      const result = await updateUserProfile(user.uid, updates);
      if (result.error) {
        return { error: result.error };
      }

      if (result.profile) {
        setProfile(result.profile);
      }

      // Sync displayName to Firebase Auth profile as well so TopBar stays consistent
      if (updates.displayName !== undefined) {
        try {
          await updateFirebaseAuthProfile(user, {
            displayName: updates.displayName?.trim() || '',
          });
        } catch {
          // Non-fatal if Firebase Auth profile update fails
        }
      }

      return { error: null };
    },
    [user],
  );

  return {
    profile,
    isLoading,
    error,
    savePreferences,
  };
}
