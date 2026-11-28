import type {
  CalendarEventInput,
  FocusSessionInput,
  PlaylistInput,
  ProjectInput,
  TaskInput,
  UpdateUserPreferencesInput,
} from '@/types/database';

const VALID_PRIORITIES = new Set(['urgent', 'high', 'medium', 'low']);
const VALID_STATUSES = new Set(['todo', 'in_progress', 'done']);
const VALID_FOCUS_MODES = new Set(['focus', 'short_break', 'long_break']);
const VALID_THEMES = new Set(['light', 'dark', 'system']);

function isValidIsoDate(value: string): boolean {
  const timestamp = Date.parse(value);
  return !Number.isNaN(timestamp);
}

export function validateEventInput(input: CalendarEventInput): string | null {
  const title = input.title.trim();
  if (!title) {
    return 'Event title is required.';
  }
  if (title.length > 200) {
    return 'Event title must be 200 characters or fewer.';
  }
  if (input.description && input.description.length > 2000) {
    return 'Event description must be 2000 characters or fewer.';
  }
  if (!isValidIsoDate(input.startTime) || !isValidIsoDate(input.endTime)) {
    return 'Event start and end times must be valid dates.';
  }
  if (Date.parse(input.endTime) < Date.parse(input.startTime)) {
    return 'Event end time cannot be earlier than start time.';
  }
  if (!input.color.trim() || input.color.length > 32) {
    return 'Event color is required.';
  }
  return null;
}

export function validateProjectInput(input: ProjectInput): string | null {
  const name = input.name.trim();
  if (!name) {
    return 'Project name is required.';
  }
  if (name.length > 80) {
    return 'Project name must be 80 characters or fewer.';
  }
  if (!input.color.trim() || input.color.length > 32) {
    return 'Project color is required.';
  }
  return null;
}

export function validateTaskInput(input: TaskInput): string | null {
  const title = input.title.trim();
  if (!title) {
    return 'Task title is required.';
  }
  if (title.length > 200) {
    return 'Task title must be 200 characters or fewer.';
  }
  if (input.description && input.description.length > 2000) {
    return 'Task description must be 2000 characters or fewer.';
  }
  if (!VALID_PRIORITIES.has(input.priority)) {
    return 'Invalid task priority.';
  }
  if (input.status && !VALID_STATUSES.has(input.status)) {
    return 'Invalid task status.';
  }
  if (input.dueDate && !isValidIsoDate(input.dueDate)) {
    return 'Task due date must be a valid date.';
  }
  if (
    input.estimatedMinutes !== undefined &&
    input.estimatedMinutes !== null &&
    (!Number.isInteger(input.estimatedMinutes) ||
      input.estimatedMinutes < 5 ||
      input.estimatedMinutes > 1440)
  ) {
    return 'Estimated duration must be a whole number between 5 and 1440 minutes.';
  }
  return null;
}

export function validateFocusSessionInput(input: FocusSessionInput): string | null {
  if (!VALID_FOCUS_MODES.has(input.mode)) {
    return 'Invalid focus session mode.';
  }
  if (
    !Number.isInteger(input.plannedMinutes) ||
    input.plannedMinutes < 1 ||
    input.plannedMinutes > 180
  ) {
    return 'Planned minutes must be between 1 and 180.';
  }
  if (
    !Number.isInteger(input.actualSeconds) ||
    input.actualSeconds < 0 ||
    input.actualSeconds > 14400
  ) {
    return 'Actual session duration is out of range.';
  }
  if (!isValidIsoDate(input.startedAt) || !isValidIsoDate(input.endedAt)) {
    return 'Session start and end timestamps must be valid dates.';
  }
  return null;
}

export function validatePlaylistInput(input: PlaylistInput): string | null {
  const name = input.name.trim();
  if (!name) {
    return 'Playlist name is required.';
  }
  if (name.length > 100) {
    return 'Playlist name must be 100 characters or fewer.';
  }
  if (input.tracks.length > 200) {
    return 'A playlist can contain at most 200 tracks.';
  }
  return null;
}

export function validateUserPreferences(
  input: UpdateUserPreferencesInput,
  currentWorkHours?: { start: number; end: number },
): string | null {
  if (input.displayName !== undefined && input.displayName !== null) {
    if (input.displayName.trim().length > 80) {
      return 'Display name must be 80 characters or fewer.';
    }
  }
  if (input.theme !== undefined && !VALID_THEMES.has(input.theme)) {
    return 'Invalid theme preference.';
  }
  const start = input.workStartHour ?? currentWorkHours?.start;
  const end = input.workEndHour ?? currentWorkHours?.end;
  if (start !== undefined && (!Number.isInteger(start) || start < 0 || start > 23)) {
    return 'Work start hour must be between 0 and 23.';
  }
  if (end !== undefined && (!Number.isInteger(end) || end < 1 || end > 24)) {
    return 'Work end hour must be between 1 and 24.';
  }
  if (start !== undefined && end !== undefined && end <= start) {
    return 'Work end hour must be later than work start hour.';
  }
  if (
    input.pomodoroFocusMinutes !== undefined &&
    (!Number.isInteger(input.pomodoroFocusMinutes) ||
      input.pomodoroFocusMinutes < 5 ||
      input.pomodoroFocusMinutes > 180)
  ) {
    return 'Focus duration must be between 5 and 180 minutes.';
  }
  if (
    input.pomodoroShortBreakMinutes !== undefined &&
    (!Number.isInteger(input.pomodoroShortBreakMinutes) ||
      input.pomodoroShortBreakMinutes < 1 ||
      input.pomodoroShortBreakMinutes > 60)
  ) {
    return 'Short break duration must be between 1 and 60 minutes.';
  }
  if (
    input.pomodoroLongBreakMinutes !== undefined &&
    (!Number.isInteger(input.pomodoroLongBreakMinutes) ||
      input.pomodoroLongBreakMinutes < 5 ||
      input.pomodoroLongBreakMinutes > 90)
  ) {
    return 'Long break duration must be between 5 and 90 minutes.';
  }
  return null;
}
