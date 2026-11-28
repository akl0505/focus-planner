import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function FirebaseConfigNotice() {
  const { isConfigured } = useAuth();

  if (isConfigured) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2.5 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-foreground"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-medium">Firebase environment variables not set</p>
        <p className="text-muted-foreground">
          Copy <code className="font-mono text-foreground">.env.example</code> to{' '}
          <code className="font-mono text-foreground">.env</code> and fill in your{' '}
          <code className="font-mono text-foreground">VITE_FIREBASE_*</code> values from Firebase
          Console, then restart the dev server.
        </p>
      </div>
    </div>
  );
}
