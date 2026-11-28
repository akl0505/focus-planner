import * as React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FirebaseConfigNotice } from '@/components/auth/FirebaseConfigNotice';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import {
  MIN_PASSWORD_LENGTH,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validation';

export function ResetPasswordPage() {
  const { confirmPasswordReset, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode') ?? '';

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isUpdated, setIsUpdated] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validationError =
      validatePassword(password) ??
      validatePasswordConfirmation(password, confirmPassword);

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    const result = await confirmPasswordReset(oobCode, password);
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setIsUpdated(true);
  };

  if (isUpdated) {
    return (
      <Card>
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg">Password updated</CardTitle>
          <CardDescription>
            Your password has been changed successfully. Sign in with your new password.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button
            type="button"
            size="sm"
            className="w-full"
            onClick={() => navigate('/login', { replace: true })}
          >
            Go to Sign in
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-lg">Set a new password</CardTitle>
        <CardDescription>Choose a strong password for your Focus Planner account.</CardDescription>
      </CardHeader>

      <CardContent>
        <FirebaseConfigNotice />

        {isConfigured && !oobCode && (
          <p className="mb-4 rounded-md border border-border bg-surface p-3 text-xs text-muted-foreground">
            Open this page from the password reset link sent to your email (containing an{' '}
            <code className="font-mono text-foreground">oobCode</code> parameter).
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="text-xs font-medium text-foreground">
              New password
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isSubmitting || !isConfigured || !oobCode}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-new-password" className="text-xs font-medium text-foreground">
              Confirm new password
            </label>
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isSubmitting || !isConfigured || !oobCode}
              required
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || !isConfigured || !oobCode}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Update password
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border pt-4">
        <Link to="/login" className="text-xs text-muted-foreground hover:text-foreground">
          Back to Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
