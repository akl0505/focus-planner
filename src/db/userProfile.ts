import type { User } from 'firebase/auth';
import { getDoc, setDoc } from 'firebase/firestore';
import { userDocRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validateUserPreferences } from '@/db/validators';
import type { UpdateUserPreferencesInput, UserProfile } from '@/types/database';
import { getLocalTimeZone } from '@/utils/date';

export const DEFAULT_USER_PREFERENCES = {
  theme: 'system' as const,
  workStartHour: 9,
  workEndHour: 17,
  pomodoroFocusMinutes: 25,
  pomodoroShortBreakMinutes: 5,
  pomodoroLongBreakMinutes: 15,
};

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firestoreDb) {
    return null;
  }
  const snapshot = await getDoc(userDocRef(uid));
  if (!snapshot.exists()) {
    return null;
  }
  return snapshot.data() as UserProfile;
}

/**
 * Ensures the signed-in user has a profile document in Firestore (`users/{uid}`).
 * Creates one with sensible defaults on first sign-in without overwriting existing preferences.
 */
export async function ensureUserProfile(user: User): Promise<UserProfile | null> {
  if (!firestoreDb) {
    return null;
  }

  const ref = userDocRef(user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return existing.data() as UserProfile;
  }

  const nowIso = new Date().toISOString();
  const profile: UserProfile = {
    uid: user.uid,
    email: user.email ?? null,
    displayName: user.displayName?.trim() || null,
    timeZone: getLocalTimeZone(),
    ...DEFAULT_USER_PREFERENCES,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await setDoc(ref, profile);
  return profile;
}

export async function updateUserProfile(
  uid: string,
  updates: UpdateUserPreferencesInput,
): Promise<{ profile: UserProfile | null; error: string | null }> {
  if (!firestoreDb) {
    return { profile: null, error: 'Firestore is not configured.' };
  }

  const current = await getUserProfile(uid);
  if (!current) {
    return { profile: null, error: 'User profile not found.' };
  }

  const validationError = validateUserPreferences(updates, {
    start: current.workStartHour,
    end: current.workEndHour,
  });
  if (validationError) {
    return { profile: null, error: validationError };
  }

  const nextProfile: UserProfile = {
    ...current,
    ...updates,
    displayName:
      updates.displayName !== undefined
        ? updates.displayName?.trim() || null
        : current.displayName,
    updatedAt: new Date().toISOString(),
  };

  await setDoc(userDocRef(uid), nextProfile);
  return { profile: nextProfile, error: null };
}
