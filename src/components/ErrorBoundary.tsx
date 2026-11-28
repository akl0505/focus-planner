import * as React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('Unhandled UI error:', error);
  }

  private handleReload = () => {
    window.location.reload();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <div className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-destructive">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h1 className="text-base font-semibold">Something went wrong</h1>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {this.state.message}
            </p>
            <Button type="button" size="sm" onClick={this.handleReload}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reload application
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
