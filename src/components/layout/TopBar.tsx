import * as React from 'react';
import { LogOut, Menu, Timer } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { formatCountdown } from '@/utils/focus';
import { getActiveNavItem } from '@/utils/navigation';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { status: timerStatus, remainingSeconds } = useFocusTimer();
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const activeItem = getActiveNavItem(pathname);
  const title = activeItem?.label ?? 'Focus Planner';
  const displayName = user?.displayName?.trim() || user?.email || null;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="h-8 w-8 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {timerStatus !== 'idle' && pathname !== '/focus' && (
          <Link
            to="/focus"
            className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-accent px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-accent-foreground transition-colors hover:bg-accent/80"
            title="Return to Focus Mode"
          >
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatCountdown(remainingSeconds)}</span>
          </Link>
        )}

        <ThemeToggle />

        {user && (
          <div className="flex items-center gap-2 border-l border-border pl-2 sm:pl-3">
            {displayName && (
              <span
                className="hidden max-w-[160px] truncate text-xs text-muted-foreground md:inline"
                title={user.email ?? displayName}
              >
                {displayName}
              </span>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              disabled={isSigningOut}
              aria-label="Sign out"
              title="Sign out"
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
