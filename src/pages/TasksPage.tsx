import * as React from 'react';
import { AlertCircle, CheckCircle2, CheckSquare, Loader2, Plus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TimeBlockingModal } from '@/components/calendar/TimeBlockingModal';
import { ProjectSidebarCard } from '@/components/tasks/ProjectSidebarCard';
import { TaskFiltersBar } from '@/components/tasks/TaskFiltersBar';
import { TaskModal } from '@/components/tasks/TaskModal';
import { TaskRow } from '@/components/tasks/TaskRow';
import { Button } from '@/components/ui/button';
import { useCalendarEvents } from '@/hooks/useCalendarEvents';
import { useTasks } from '@/hooks/useTasks';
import type { CalendarEventInput, TaskInput, TaskItem } from '@/types/database';
import { filterAndSortTasks, type TaskFilterState } from '@/utils/tasks';

const INITIAL_FILTERS: TaskFilterState = {
  search: '',
  status: 'active',
  priority: 'all',
  projectId: 'all',
  sortBy: 'priority',
};

export function TasksPage() {
  const {
    tasks,
    projects,
    isLoading,
    error,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
    createProject,
    deleteProject,
  } = useTasks();
  const { events, createEvent } = useCalendarEvents();

  const [filters, setFilters] = React.useState<TaskFilterState>(INITIAL_FILTERS);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [timeBlockingOpen, setTimeBlockingOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [scheduleNotice, setScheduleNotice] = React.useState<string | null>(null);

  const projectMap = React.useMemo(
    () => new Map(projects.map((project) => [project.id, project])),
    [projects],
  );

  const visibleTasks = React.useMemo(
    () => filterAndSortTasks(tasks, filters),
    [tasks, filters],
  );

  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.status === 'done').length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const updateFilters = React.useCallback((partial: Partial<TaskFilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const openNewTaskModal = React.useCallback(() => {
    setEditingTask(null);
    setModalOpen(true);
  }, []);

  const openEditTaskModal = React.useCallback((task: TaskItem) => {
    setEditingTask(task);
    setModalOpen(true);
  }, []);

  const handleSaveTask = React.useCallback(
    async (input: TaskInput, existing: TaskItem | null) => {
      setActionError(null);
      if (existing) {
        return updateTask(existing, input);
      }
      const result = await createTask(input);
      return { error: result.error };
    },
    [createTask, updateTask],
  );

  const handleDeleteTask = React.useCallback(
    async (taskId: string) => {
      setActionError(null);
      const result = await deleteTask(taskId);
      if (result.error) {
        setActionError(result.error);
      }
      return result;
    },
    [deleteTask],
  );

  const handleToggleComplete = React.useCallback(
    async (task: TaskItem) => {
      setActionError(null);
      const result = await toggleComplete(task);
      if (result.error) {
        setActionError(result.error);
      }
    },
    [toggleComplete],
  );

  const handleSaveTimeBlocks = React.useCallback(
    async (inputs: CalendarEventInput[]) => {
      setActionError(null);
      let savedCount = 0;
      for (const input of inputs) {
        const result = await createEvent(input);
        if (result.error) {
          return { savedCount, error: result.error };
        }
        savedCount += 1;
      }
      if (savedCount > 0) {
        setScheduleNotice(`Scheduled ${savedCount} time block${savedCount === 1 ? '' : 's'} onto your calendar.`);
      }
      return { savedCount, error: null };
    },
    [createEvent],
  );

  const defaultProjectId =
    filters.projectId !== 'all' && filters.projectId !== 'none'
      ? filters.projectId
      : null;

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.status !== 'active' ||
    filters.priority !== 'all' ||
    filters.projectId !== 'all';

  const displayError = actionError ?? error;

  return (
    <div className="space-y-5">
      {/* Header & real completion progress */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">Tasks</h2>
          <p className="text-xs text-muted-foreground">
            {totalCount === 0
              ? 'No tasks created yet.'
              : `${completedCount} of ${totalCount} tasks completed (${completionRate}%)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalCount > 0 && (
            <div className="w-36 space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setScheduleNotice(null);
              setTimeBlockingOpen(true);
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Auto Time Block
          </Button>
        </div>
      </div>

      {scheduleNotice && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs text-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>{scheduleNotice}</span>
          </div>
          <Link to="/calendar" className="font-medium text-primary hover:underline">
            View Calendar
          </Link>
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{displayError}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[230px_1fr]">
        <ProjectSidebarCard
          projects={projects}
          tasks={tasks}
          selectedProjectId={filters.projectId}
          onSelectProject={(projectId) => updateFilters({ projectId })}
          onCreateProject={createProject}
          onDeleteProject={deleteProject}
        />

        <div className="min-w-0 space-y-4">
          <TaskFiltersBar
            filters={filters}
            onChange={updateFilters}
            onCreateTask={openNewTaskModal}
          />

          {isLoading ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-border bg-card text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Loading tasks...</span>
              </div>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-4 py-14 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground">
                <CheckSquare className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                {totalCount === 0 ? 'No tasks yet' : 'No matching tasks'}
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                {totalCount === 0
                  ? 'Add your first task with a priority, deadline, and estimated duration.'
                  : 'Try adjusting your search query or filters.'}
              </p>
              <div className="mt-4 flex items-center gap-2">
                {hasActiveFilters && totalCount > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                  >
                    Reset filters
                  </Button>
                )}
                <Button type="button" size="sm" onClick={openNewTaskModal}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  New Task
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
              {visibleTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  project={task.projectId ? projectMap.get(task.projectId) : undefined}
                  onToggleComplete={handleToggleComplete}
                  onEdit={openEditTaskModal}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        defaultProjectId={defaultProjectId}
        projects={projects}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      <TimeBlockingModal
        isOpen={timeBlockingOpen}
        tasks={tasks}
        events={events}
        projects={projects}
        onClose={() => setTimeBlockingOpen(false)}
        onConfirmSave={handleSaveTimeBlocks}
      />
    </div>
  );
}
