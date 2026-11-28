import * as React from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { TaskPriority } from '@/types/dashboard';
import type { Project, TaskInput, TaskItem, TaskStatus } from '@/types/database';
import { combineLocalDateAndTime, formatLocalDateInput } from '@/utils/calendar';
import { formatDurationMinutes } from '@/utils/date';
import { DURATION_PRESETS, PRIORITY_LABELS, STATUS_LABELS } from '@/utils/tasks';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: TaskItem | null;
  defaultProjectId: string | null;
  projects: readonly Project[];
  onClose: () => void;
  onSave: (input: TaskInput, editingTask: TaskItem | null) => Promise<{ error: string | null }>;
  onDelete: (taskId: string) => Promise<{ error: string | null }>;
}

const selectClass =
  'flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function TaskModal({
  isOpen,
  editingTask,
  defaultProjectId,
  projects,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [priority, setPriority] = React.useState<TaskPriority>('medium');
  const [status, setStatus] = React.useState<TaskStatus>('todo');
  const [projectId, setProjectId] = React.useState<string>('');
  const [category, setCategory] = React.useState('');
  const [dueDate, setDueDate] = React.useState('');
  const [estimatedMinutes, setEstimatedMinutes] = React.useState<string>('30');
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    setError(null);
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setProjectId(editingTask.projectId ?? '');
      setCategory(editingTask.category ?? '');
      setDueDate(editingTask.dueDate ? formatLocalDateInput(new Date(editingTask.dueDate)) : '');
      setEstimatedMinutes(
        editingTask.estimatedMinutes !== null ? String(editingTask.estimatedMinutes) : '',
      );
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('todo');
      setProjectId(defaultProjectId ?? '');
      setCategory('');
      setDueDate('');
      setEstimatedMinutes('30');
    }
  }, [isOpen, editingTask, defaultProjectId]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, isDeleting, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }

    let parsedMinutes: number | null = null;
    if (estimatedMinutes.trim() !== '') {
      const num = Number(estimatedMinutes);
      if (!Number.isInteger(num) || num < 5 || num > 1440) {
        setError('Estimated duration must be a whole number between 5 and 1440 minutes.');
        return;
      }
      parsedMinutes = num;
    }

    const dueDateIso = dueDate
      ? combineLocalDateAndTime(dueDate, '23:59').toISOString()
      : null;

    setIsSaving(true);
    const result = await onSave(
      {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status,
        projectId: projectId || null,
        category: category.trim() || null,
        dueDate: dueDateIso,
        estimatedMinutes: parsedMinutes,
      },
      editingTask,
    );
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  };

  const handleDelete = async () => {
    if (!editingTask) {
      return;
    }
    setError(null);
    setIsDeleting(true);
    const result = await onDelete(editingTask.id);
    setIsDeleting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => {
          if (!isSaving && !isDeleting) {
            onClose();
          }
        }}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h3 id="task-modal-title" className="text-sm font-semibold text-foreground">
            {editingTask ? 'Edit Task' : 'New Task'}
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isSaving || isDeleting}
            aria-label="Close modal"
            className="h-7 w-7 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="task-title" className="text-xs font-medium text-foreground">
              Title
            </label>
            <Input
              id="task-title"
              placeholder="Write API specification, study chapter 4..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              autoFocus
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="task-description" className="text-xs font-medium text-foreground">
              Description
            </label>
            <textarea
              id="task-description"
              rows={2}
              maxLength={2000}
              placeholder="Optional context, checklist notes, or links..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="task-priority" className="text-xs font-medium text-foreground">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={selectClass}
              >
                {(['urgent', 'high', 'medium', 'low'] as const).map((level) => (
                  <option key={level} value={level}>
                    {PRIORITY_LABELS[level]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-status" className="text-xs font-medium text-foreground">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={selectClass}
              >
                {(['todo', 'in_progress', 'done'] as const).map((state) => (
                  <option key={state} value={state}>
                    {STATUS_LABELS[state]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-project" className="text-xs font-medium text-foreground">
                Project
              </label>
              <select
                id="task-project"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className={selectClass}
              >
                <option value="">Inbox (No project)</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-category" className="text-xs font-medium text-foreground">
                Category
              </label>
              <Input
                id="task-category"
                placeholder="Work, Study, Personal..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                maxLength={64}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-due-date" className="text-xs font-medium text-foreground">
                Deadline
              </label>
              <Input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-duration" className="text-xs font-medium text-foreground">
                Estimated duration (min)
              </label>
              <Input
                id="task-duration"
                type="number"
                min={5}
                max={1440}
                step={5}
                placeholder="e.g. 45"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {DURATION_PRESETS.map((minutes) => {
              const isSelected = estimatedMinutes === String(minutes);
              return (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => setEstimatedMinutes(String(minutes))}
                  className={cn(
                    'rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors',
                    isSelected
                      ? 'border-primary bg-accent text-accent-foreground'
                      : 'border-border bg-surface text-muted-foreground hover:text-foreground',
                  )}
                >
                  {formatDurationMinutes(minutes)}
                </button>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            {editingTask ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                disabled={isSaving || isDeleting}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Delete
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSaving || isDeleting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSaving || isDeleting}>
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {editingTask ? 'Save changes' : 'Create task'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
