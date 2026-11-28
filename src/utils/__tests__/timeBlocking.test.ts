import { describe, expect, it } from 'vitest';
import type { CalendarEvent, Project, TaskItem } from '@/types/database';
import { generateTimeBlockingPlan } from '@/utils/timeBlocking';

function makeTask(overrides: Partial<TaskItem> & { id: string; title: string }): TaskItem {
  return {
    description: null,
    priority: 'medium',
    status: 'todo',
    projectId: null,
    category: null,
    dueDate: null,
    estimatedMinutes: 60,
    completedAt: null,
    createdAt: '2026-11-27T08:00:00.000Z',
    updatedAt: '2026-11-27T08:00:00.000Z',
    ...overrides,
  };
}

function makeEvent(
  overrides: Partial<CalendarEvent> & { id: string; title: string; startTime: string; endTime: string },
): CalendarEvent {
  return {
    description: null,
    allDay: false,
    color: '#4f46e5',
    source: 'manual',
    linkedTaskId: null,
    createdAt: '2026-11-27T08:00:00.000Z',
    updatedAt: '2026-11-27T08:00:00.000Z',
    ...overrides,
  };
}

describe('generateTimeBlockingPlan', () => {
  const now = new Date(2026, 10, 27, 8, 0, 0); // 2026-11-27 08:00 local
  const projects: Project[] = [
    { id: 'proj-1', name: 'Work', color: '#2563eb', createdAt: '', updatedAt: '' },
  ];

  it('schedules higher-priority tasks first without overlapping existing events', () => {
    const existingEvents: CalendarEvent[] = [
      makeEvent({
        id: 'ev-1',
        title: 'Standup',
        startTime: new Date(2026, 10, 27, 9, 0, 0).toISOString(),
        endTime: new Date(2026, 10, 27, 10, 0, 0).toISOString(),
      }),
    ];

    const tasks: TaskItem[] = [
      makeTask({ id: 't-low', title: 'Low priority task', priority: 'low', estimatedMinutes: 30 }),
      makeTask({ id: 't-urgent', title: 'Urgent task', priority: 'urgent', estimatedMinutes: 60 }),
    ];

    const plan = generateTimeBlockingPlan(
      tasks,
      existingEvents,
      projects,
      {
        workStartHour: 9,
        workEndHour: 17,
        daysAhead: 1,
        bufferMinutes: 10,
        defaultDurationMinutes: 30,
      },
      now,
    );

    expect(plan.suggestions).toHaveLength(2);
    expect(plan.suggestions[0].task.id).toBe('t-urgent');
    // Must start at or after 10:10 (after Standup 9:00-10:00 + 10m buffer)
    expect(plan.suggestions[0].startTime.getTime()).toBeGreaterThanOrEqual(
      new Date(2026, 10, 27, 10, 10, 0).getTime(),
    );
    // Second suggestion must not overlap first suggestion
    expect(plan.suggestions[1].startTime.getTime()).toBeGreaterThanOrEqual(
      plan.suggestions[0].endTime.getTime(),
    );
  });

  it('skips completed tasks and tasks that already have an upcoming linked time block', () => {
    const existingEvents: CalendarEvent[] = [
      makeEvent({
        id: 'ev-tb',
        title: 'Already scheduled',
        source: 'time_block',
        linkedTaskId: 't-scheduled',
        startTime: new Date(2026, 10, 27, 14, 0, 0).toISOString(),
        endTime: new Date(2026, 10, 27, 15, 0, 0).toISOString(),
      }),
    ];

    const tasks: TaskItem[] = [
      makeTask({ id: 't-done', title: 'Finished', status: 'done' }),
      makeTask({ id: 't-scheduled', title: 'Already scheduled' }),
      makeTask({ id: 't-open', title: 'Needs slot', projectId: 'proj-1' }),
    ];

    const plan = generateTimeBlockingPlan(
      tasks,
      existingEvents,
      projects,
      {
        workStartHour: 9,
        workEndHour: 17,
        daysAhead: 2,
        bufferMinutes: 0,
        defaultDurationMinutes: 30,
      },
      now,
    );

    expect(plan.skippedAlreadyScheduledCount).toBe(1);
    expect(plan.suggestions).toHaveLength(1);
    expect(plan.suggestions[0].task.id).toBe('t-open');
    expect(plan.suggestions[0].color).toBe('#2563eb');
  });

  it('reports tasks as unscheduled when no free slot fits without overwriting events', () => {
    const existingEvents: CalendarEvent[] = [
      makeEvent({
        id: 'ev-full',
        title: 'All-day workshop',
        startTime: new Date(2026, 10, 27, 9, 0, 0).toISOString(),
        endTime: new Date(2026, 10, 27, 17, 0, 0).toISOString(),
      }),
    ];

    const tasks: TaskItem[] = [makeTask({ id: 't-1', title: 'Deep work', estimatedMinutes: 60 })];

    const plan = generateTimeBlockingPlan(
      tasks,
      existingEvents,
      projects,
      {
        workStartHour: 9,
        workEndHour: 17,
        daysAhead: 1,
        bufferMinutes: 0,
        defaultDurationMinutes: 30,
      },
      now,
    );

    expect(plan.suggestions).toHaveLength(0);
    expect(plan.unscheduledTasks).toHaveLength(1);
    expect(plan.unscheduledTasks[0].task.id).toBe('t-1');
  });
});
