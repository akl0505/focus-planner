import * as React from 'react';
import { isToday } from 'date-fns';
import { useCalendarEvents } from '@/hooks/useCalendarEvents';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { useTasks } from '@/hooks/useTasks';
import type { DashboardOverviewData } from '@/types/dashboard';
import { eventOccursOnDay } from '@/utils/calendar';
import { PRIORITY_ORDER } from '@/utils/tasks';

export function useDashboardOverview(): DashboardOverviewData {
  const { events } = useCalendarEvents();
  const { tasks, projects } = useTasks();
  const { sessions } = useFocusTimer();

  return React.useMemo(() => {
    const today = new Date();
    const projectNameMap = new Map(projects.map((p) => [p.id, p.name]));

    const todayEvents = events
      .filter((event) => eventOccursOnDay(event, today))
      .map((event) => ({
        id: event.id,
        title: event.title,
        startTime: event.startTime,
        endTime: event.endTime,
        allDay: event.allDay,
        color: event.color,
      }));

    const openTasks = tasks.filter((task) => task.status !== 'done');
    const priorityTasks = [...openTasks]
      .sort((a, b) => {
        const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (diff !== 0) return diff;
        if (a.dueDate && b.dueDate) return Date.parse(a.dueDate) - Date.parse(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      })
      .slice(0, 6)
      .map((task) => ({
        id: task.id,
        title: task.title,
        priority: task.priority,
        estimatedMinutes: task.estimatedMinutes,
        dueDate: task.dueDate,
        projectName: task.projectId ? (projectNameMap.get(task.projectId) ?? null) : null,
        completed: task.status === 'done',
      }));

    const todayFocusSessions = sessions.filter(
      (s) => s.mode === 'focus' && s.actualSeconds > 0 && s.startedAt && isToday(new Date(s.startedAt)),
    );
    const todayFocusSeconds = todayFocusSessions.reduce((sum, s) => sum + s.actualSeconds, 0);
    const focusMinutesToday =
      todayFocusSeconds > 0 ? Math.max(1, Math.round(todayFocusSeconds / 60)) : 0;

    const completedTasksToday = tasks.filter(
      (t) => t.status === 'done' && t.completedAt && isToday(new Date(t.completedAt)),
    ).length;

    return {
      metrics: {
        todayEventsCount: todayEvents.length,
        openTasksCount: openTasks.length,
        completedTodayCount: completedTasksToday + todayFocusSessions.length,
        focusMinutesToday,
      },
      todayEvents,
      priorityTasks,
    };
  }, [events, projects, sessions, tasks]);
}
