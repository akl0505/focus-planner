import { Calendar, Check, Clock, Pencil, Tag, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project, TaskItem } from '@/types/database';
import { formatDurationMinutes } from '@/utils/date';
import {
  PRIORITY_BADGE_VARIANT,
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatDueDateMeta,
} from '@/utils/tasks';

interface TaskRowProps {
  task: TaskItem;
  project?: Project;
  onToggleComplete: (task: TaskItem) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (taskId: string) => void;
}

export function TaskRow({
  task,
  project,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const isDone = task.status === 'done';
  const dueMeta = formatDueDateMeta(task.dueDate, isDone);

  return (
    <div className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface/60">
      <button
        type="button"
        onClick={() => onToggleComplete(task)}
        aria-label={isDone ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as complete`}
        className={cn(
          'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-sm border transition-colors',
          isDone
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/50 bg-background hover:border-primary',
        )}
      >
        {isDone && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
      </button>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className={cn(
              'truncate text-left text-sm font-medium transition-colors hover:text-primary',
              isDone ? 'text-muted-foreground line-through' : 'text-foreground',
            )}
          >
            {task.title}
          </button>

          {task.status === 'in_progress' && (
            <Badge variant="outline" className="text-[11px]">
              {STATUS_LABELS[task.status]}
            </Badge>
          )}
        </div>

        {task.description && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {project && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: project.color }}
                aria-hidden="true"
              />
              {project.name}
            </span>
          )}

          {task.category && (
            <span className="inline-flex items-center gap-1">
              <Tag className="h-3 w-3" aria-hidden="true" />
              {task.category}
            </span>
          )}

          {task.estimatedMinutes !== null && (
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatDurationMinutes(task.estimatedMinutes)}
            </span>
          )}

          {dueMeta && (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-medium',
                dueMeta.isOverdue && 'text-destructive',
                dueMeta.isDueToday && 'text-primary',
              )}
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {dueMeta.isOverdue ? `Overdue · ${dueMeta.label}` : dueMeta.label}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Badge variant={PRIORITY_BADGE_VARIANT[task.priority]} className="text-[11px]">
          {PRIORITY_LABELS[task.priority]}
        </Badge>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="h-7 w-7 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          className="h-7 w-7 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
