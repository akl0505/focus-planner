import { describe, expect, it } from 'vitest';
import {
  validateEventInput,
  validateFocusSessionInput,
  validateTaskInput,
  validateUserPreferences,
} from '@/db/validators';

describe('database validators', () => {
  it('rejects calendar events where endTime is before startTime', () => {
    const error = validateEventInput({
      title: 'Meeting',
      startTime: '2026-11-27T11:00:00.000Z',
      endTime: '2026-11-27T10:00:00.000Z',
      allDay: false,
      color: '#4f46e5',
    });
    expect(error).toContain('end time');
  });

  it('accepts valid task input and rejects out-of-range duration', () => {
    expect(
      validateTaskInput({
        title: 'Study TypeScript',
        priority: 'high',
        estimatedMinutes: 45,
      }),
    ).toBeNull();

    expect(
      validateTaskInput({
        title: 'Invalid duration',
        priority: 'high',
        estimatedMinutes: 2,
      }),
    ).not.toBeNull();
  });

  it('validates focus session bounds and user work hours', () => {
    expect(
      validateFocusSessionInput({
        mode: 'focus',
        plannedMinutes: 25,
        actualSeconds: 1500,
        completed: true,
        startedAt: '2026-11-27T09:00:00.000Z',
        endedAt: '2026-11-27T09:25:00.000Z',
      }),
    ).toBeNull();

    expect(
      validateUserPreferences({
        workStartHour: 18,
        workEndHour: 9,
      }),
    ).toContain('Work end hour');
  });
});
