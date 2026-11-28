import { Plus, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type {
  TaskFilterState,
  TaskPriorityFilter,
  TaskSortBy,
  TaskStatusFilter,
} from '@/utils/tasks';

interface TaskFiltersBarProps {
  filters: TaskFilterState;
  onChange: (next: Partial<TaskFilterState>) => void;
  onCreateTask: () => void;
}

const selectClass =
  'h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function TaskFiltersBar({ filters, onChange, onCreateTask }: TaskFiltersBarProps) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:min-w-[220px] sm:max-w-xs">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search tasks or categories..."
          className="pl-8 pr-8 text-xs"
          aria-label="Search tasks"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ search: '' })}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value as TaskStatusFilter })}
          className={selectClass}
        >
          <option value="active">Active</option>
          <option value="all">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Completed</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onChange({ priority: e.target.value as TaskPriorityFilter })}
          className={selectClass}
        >
          <option value="all">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Sort tasks"
          value={filters.sortBy}
          onChange={(e) => onChange({ sortBy: e.target.value as TaskSortBy })}
          className={selectClass}
        >
          <option value="priority">Sort: Priority</option>
          <option value="dueDate">Sort: Deadline</option>
          <option value="newest">Sort: Newest</option>
        </select>

        <Button type="button" size="sm" onClick={onCreateTask}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Task
        </Button>
      </div>
    </div>
  );
}
