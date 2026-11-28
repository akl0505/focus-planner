import { describe, expect, it } from 'vitest';
import type { TaskItem } from '@/types/database';
import { filterAndSortTasks } from '@/utils/tasks';

function makeTask(overrides: Partial<TaskItem> & { id: string; title: string }): TaskItem {
  return {
    description: null,
    priority: 'medium',
    status: 'todo',
    projectId: null,
    category: null,
    dueDate: null,
    estimatedMinutes: 30,
    completedAt: null,
    createdAt: '2026-11-27T08:00:00.000Z',
    updatedAt: '2026-11-27T08:00:00.000Z',
    ...overrides,
  };
}

describe('filterAndSortTasks', () => {
  const tasks: TaskItem[] = [
    makeTask({ id: '1', title: 'Write docs', priority: 'low', category: 'Work', projectId: 'p1' }),
    makeTask({ id: '2', title: 'Fix auth bug', priority: 'urgent', category: 'Engineering', projectId: 'p1' }),
    makeTask({ id: '3', title: 'Buy groceries', priority: 'medium', status: 'done', category: 'Personal' }),
  ];

  it('filters active tasks and sorts by priority', () => {
    const result = filterAndSortTasks(tasks, {
      search: '',
      status: 'active',
      priority: 'all',
      projectId: 'all',
      sortBy: 'priority',
    });

    expect(result.map((t) => t.id)).toEqual(['2', '1']);
  });

  it('matches search query against title and category', () => {
    const result = filterAndSortTasks(tasks, {
      search: 'engineering',
      status: 'all',
      priority: 'all',
      projectId: 'all',
      sortBy: 'newest',
    });

    expect(result.map((t) => t.id)).toEqual(['2']);
  });
});
