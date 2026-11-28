import { FirebaseError } from 'firebase/app';
import {
  confirmPasswordReset as firebaseConfirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { firebaseAuth } from '@/db/firebase';
import type { AuthActionResult, SignInInput, SignUpInput } from '@/types/auth';
import { validateEmail, validateFullName, validatePassword } from '@/utils/validation';

const NOT_CONFIGURED_ERROR =
  'Firebase is not configured yet. Copy .env.example to .env and fill in your VITE_FIREBASE_* values.';

function mapFirebaseAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password is too weak. Please choose a stronger password.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/expired-action-code':
      case 'auth/invalid-action-code':
        return 'This password reset link is invalid or has expired. Please request a new one.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.';
      default:
        return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected authentication error occurred.';
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  if (!firebaseAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, callback);
}

export async function signInWithEmail({
  email,
  password,
}: SignInInput): Promise<AuthActionResult> {
  if (!firebaseAuth) {
    return { error: NOT_CONFIGURED_ERROR };
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return { error: emailError };
  }
  if (!password) {
    return { error: 'Please enter your password.' };
  }

  try {
    await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    return { error: null };
  } catch (error) {
    return { error: mapFirebaseAuthError(error) };
  }
}

export async function signUpWithEmail({
  fullName,
  email,
  password,
}: SignUpInput): Promise<AuthActionResult> {
  if (!firebaseAuth) {
    return { error: NOT_CONFIGURED_ERROR };
  }

  const nameError = validateFullName(fullName);
  if (nameError) {
    return { error: nameError };
  }
  const emailError = validateEmail(email);
  if (emailError) {
    return { error: emailError };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { error: passwordError };
  }

  try {
    const credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      email.trim(),
      password,
    );
    await updateProfile(credential.user, {
      displayName: fullName.trim(),
    });
    return { error: null };
  } catch (error) {
    return { error: mapFirebaseAuthError(error) };
  }
}

export async function signOutUser(): Promise<AuthActionResult> {
  if (!firebaseAuth) {
    return { error: null };
  }
  try {
    await firebaseSignOut(firebaseAuth);
    return { error: null };
  } catch (error) {
    return { error: mapFirebaseAuthError(error) };
  }
}

export async function sendPasswordResetEmail(email: string): Promise<AuthActionResult> {
  if (!firebaseAuth) {
    return { error: NOT_CONFIGURED_ERROR };
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return { error: emailError };
  }

  try {
    await firebaseSendPasswordResetEmail(firebaseAuth, email.trim(), {
      url: `${window.location.origin}/login`,
    });
    return { error: null };
  } catch (error) {
    return { error: mapFirebaseAuthError(error) };
  }
}

export async function confirmPasswordResetWithCode(
  oobCode: string,
  newPassword: string,
): Promise<AuthActionResult> {
  if (!firebaseAuth) {
    return { error: NOT_CONFIGURED_ERROR };
  }

  if (!oobCode.trim()) {
    return { error: 'Missing password reset code. Please open the link from your email.' };
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return { error: passwordError };
  }

  try {
    await firebaseConfirmPasswordReset(firebaseAuth, oobCode.trim(), newPassword);
    return { error: null };
  } catch (error) {
    return { error: mapFirebaseAuthError(error) };
  }
}
