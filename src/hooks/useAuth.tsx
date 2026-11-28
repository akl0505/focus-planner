import * as React from 'react';
import type { User } from 'firebase/auth';
import { isFirebaseConfigured } from '@/db/firebase';
import { ensureUserProfile } from '@/db/userProfile';
import {
  confirmPasswordResetWithCode,
  sendPasswordResetEmail,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthChanges,
} from '@/services/authService';
import type { AuthContextValue } from '@/types/auth';

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(isFirebaseConfigured);

  React.useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
      setIsLoading(false);

      if (nextUser) {
        void ensureUserProfile(nextUser).catch((error) => {
          console.warn('Could not sync user profile in Firestore:', error);
        });
      }
    });

    return unsubscribe;
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured: isFirebaseConfigured,
      signIn: signInWithEmail,
      signUp: signUpWithEmail,
      signOut: signOutUser,
      requestPasswordReset: sendPasswordResetEmail,
      confirmPasswordReset: confirmPasswordResetWithCode,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
