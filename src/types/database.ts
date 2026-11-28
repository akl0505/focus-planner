import type { TaskPriority } from '@/types/dashboard';
import type { ThemeMode } from '@/types/theme';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type EventSource = 'manual' | 'time_block';
export type FocusSessionMode = 'focus' | 'short_break' | 'long_break';
export type AudioSourceType = 'demo' | 'local';

export const DEFAULT_EVENT_COLORS = [
  '#4f46e5', // Indigo (primary)
  '#2563eb', // Blue
  '#0d9488', // Teal
  '#16a34a', // Green
  '#d97706', // Amber
  '#dc2626', // Red
  '#7c3aed', // Violet
  '#64748b', // Slate
] as const;

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  timeZone: string;
  theme: ThemeMode;
  workStartHour: number;
  workEndHour: number;
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserPreferencesInput {
  displayName?: string | null;
  timeZone?: string;
  theme?: ThemeMode;
  workStartHour?: number;
  workEndHour?: number;
  pomodoroFocusMinutes?: number;
  pomodoroShortBreakMinutes?: number;
  pomodoroLongBreakMinutes?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string;
  source: EventSource;
  linkedTaskId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEventInput {
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string;
  source?: EventSource;
  linkedTaskId?: string | null;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  name: string;
  color: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  projectId: string | null;
  category: string | null;
  dueDate: string | null;
  estimatedMinutes: number | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  status?: TaskStatus;
  projectId?: string | null;
  category?: string | null;
  dueDate?: string | null;
  estimatedMinutes?: number | null;
}

export interface FocusSession {
  id: string;
  mode: FocusSessionMode;
  plannedMinutes: number;
  actualSeconds: number;
  completed: boolean;
  taskId: string | null;
  startedAt: string;
  endedAt: string;
  createdAt: string;
}

export interface FocusSessionInput {
  mode: FocusSessionMode;
  plannedMinutes: number;
  actualSeconds: number;
  completed: boolean;
  taskId?: string | null;
  startedAt: string;
  endedAt: string;
}

export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  sourceType: AudioSourceType;
  url?: string;
  durationSeconds?: number;
}

export interface Playlist {
  id: string;
  name: string;
  tracks: PlaylistTrack[];
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistInput {
  name: string;
  tracks: PlaylistTrack[];
}
