import {
  BarChart3,
  Calendar,
  CheckSquare,
  LayoutDashboard,
  Music,
  Settings,
  Timer,
} from 'lucide-react';
import type { NavItem } from '@/types/navigation';

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    to: '/',
    icon: LayoutDashboard,
    description: 'Overview of your day, upcoming events, and priority tasks.',
    group: 'primary',
  },
  {
    label: 'Calendar',
    to: '/calendar',
    icon: Calendar,
    description: 'Day, week, month, and agenda scheduling with time blocking.',
    group: 'primary',
  },
  {
    label: 'Tasks',
    to: '/tasks',
    icon: CheckSquare,
    description: 'Organize tasks by priority, project, deadline, and duration.',
    group: 'primary',
  },
  {
    label: 'Focus Mode',
    to: '/focus',
    icon: Timer,
    description: 'Distraction-free Pomodoro timer with session tracking.',
    group: 'primary',
  },
  {
    label: 'Music',
    to: '/music',
    icon: Music,
    description: 'Background focus audio player with playlist management.',
    group: 'primary',
  },
  {
    label: 'Statistics',
    to: '/statistics',
    icon: BarChart3,
    description: 'Real productivity metrics, focus hours, and streak history.',
    group: 'primary',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    description: 'Account preferences, theme, and workspace configuration.',
    group: 'secondary',
  },
] as const;

export function getActiveNavItem(pathname: string): NavItem | undefined {
  if (pathname === '/') {
    return NAV_ITEMS.find((item) => item.to === '/');
  }
  return NAV_ITEMS.find(
    (item) => item.to !== '/' && (pathname === item.to || pathname.startsWith(`${item.to}/`)),
  );
}
