import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicOnlyRoute } from '@/components/auth/PublicOnlyRoute';
import { AuthProvider } from '@/hooks/useAuth';
import { FocusTimerProvider } from '@/hooks/useFocusTimer';
import { MusicPlayerProvider } from '@/hooks/useMusicPlayer';
import { ThemeProvider } from '@/hooks/useTheme';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';

// Route-level code splitting for faster initial load
const DashboardPage = React.lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const CalendarPage = React.lazy(() =>
  import('@/pages/CalendarPage').then((m) => ({ default: m.CalendarPage })),
);
const TasksPage = React.lazy(() =>
  import('@/pages/TasksPage').then((m) => ({ default: m.TasksPage })),
);
const FocusPage = React.lazy(() =>
  import('@/pages/FocusPage').then((m) => ({ default: m.FocusPage })),
);
const MusicPage = React.lazy(() =>
  import('@/pages/MusicPage').then((m) => ({ default: m.MusicPage })),
);
const StatisticsPage = React.lazy(() =>
  import('@/pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage })),
);
const SettingsPage = React.lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const NotFoundPage = React.lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const DesignSystemPage = React.lazy(() =>
  import('@/pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })),
);
const LoginPage = React.lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = React.lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = React.lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = React.lazy(() =>
  import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[240px] items-center justify-center text-xs text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
      <span>Loading view...</span>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <FocusTimerProvider>
            <MusicPlayerProvider>
              <BrowserRouter>
                <React.Suspense fallback={<RouteLoadingFallback />}>
                  <Routes>
                    {/* Public authentication routes */}
                    <Route element={<PublicOnlyRoute />}>
                      <Route element={<AuthLayout />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      </Route>
                    </Route>

                    {/* Password recovery link lands here */}
                    <Route element={<AuthLayout />}>
                      <Route path="/reset-password" element={<ResetPasswordPage />} />
                    </Route>

                    {/* Protected main application routes */}
                    <Route element={<ProtectedRoute />}>
                      <Route element={<AppLayout />}>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="/calendar" element={<CalendarPage />} />
                        <Route path="/tasks" element={<TasksPage />} />
                        <Route path="/focus" element={<FocusPage />} />
                        <Route path="/music" element={<MusicPage />} />
                        <Route path="/statistics" element={<StatisticsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>
                    </Route>

                    {/* Design system preview */}
                    <Route path="/design-system" element={<DesignSystemPage />} />
                  </Routes>
                </React.Suspense>
              </BrowserRouter>
            </MusicPlayerProvider>
          </FocusTimerProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
