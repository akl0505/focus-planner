import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
  validateEmail,
  validateFullName,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validation';

export function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validationError =
      validateFullName(fullName) ??
      validateEmail(email) ??
      validatePassword(password) ??
      validatePasswordConfirmation(password, confirmPassword);

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    const result = await signUp({ fullName, email, password });
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate('/', { replace: true });
  };

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-lg">Create your account</CardTitle>
        <CardDescription>Start planning your calendar, tasks, and focus sessions.</CardDescription>
      </CardHeader>

      <CardContent>
        <FirebaseConfigNotice />

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="register-name" className="text-xs font-medium text-foreground">
              Full name
            </label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Nguyen"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              disabled={isSubmitting || !isConfigured}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-email" className="text-xs font-medium text-foreground">
              Email
            </label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSubmitting || !isConfigured}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-password" className="text-xs font-medium text-foreground">
              Password
            </label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isSubmitting || !isConfigured}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-confirm" className="text-xs font-medium text-foreground">
              Confirm password
            </label>
            <Input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isSubmitting || !isConfigured}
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
            disabled={isSubmitting || !isConfigured}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Create account
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
