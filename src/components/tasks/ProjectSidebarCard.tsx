import * as React from 'react';
import { Folder, Inbox, Layers, Loader2, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  DEFAULT_EVENT_COLORS,
  type Project,
  type ProjectInput,
  type TaskItem,
} from '@/types/database';

interface ProjectSidebarCardProps {
  projects: readonly Project[];
  tasks: readonly TaskItem[];
  selectedProjectId: string;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (input: ProjectInput) => Promise<{ id: string | null; error: string | null }>;
  onDeleteProject: (projectId: string) => Promise<{ error: string | null }>;
}

export function ProjectSidebarCard({
  projects,
  tasks,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
}: ProjectSidebarCardProps) {
  const [isAdding, setIsAdding] = React.useState(false);
  const [name, setName] = React.useState('');
  const [color, setColor] = React.useState<string>(DEFAULT_EVENT_COLORS[0]);
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const openTasks = tasks.filter((task) => task.status !== 'done');
  const unassignedCount = openTasks.filter((task) => task.projectId === null).length;

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Enter a project name.');
      return;
    }

    setIsSaving(true);
    const result = await onCreateProject({ name: name.trim(), color });
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setName('');
    setColor(DEFAULT_EVENT_COLORS[0]);
    setIsAdding(false);
  };

  return (
    <Card className="h-fit">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Folder className="h-3.5 w-3.5" aria-hidden="true" />
          Projects
        </CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setError(null);
          }}
          aria-label={isAdding ? 'Cancel new project' : 'Add project'}
          className="h-7 w-7 text-muted-foreground"
        >
          {isAdding ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </Button>
      </CardHeader>

      <CardContent className="space-y-1">
        {isAdding && (
          <form
            onSubmit={handleCreate}
            className="mb-3 space-y-2.5 rounded-md border border-border bg-surface/60 p-2.5"
          >
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name..."
              maxLength={80}
              className="h-8 text-xs"
              autoFocus
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {DEFAULT_EVENT_COLORS.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Project color ${swatch}`}
                  className={cn(
                    'h-4 w-4 rounded-full transition-transform',
                    color === swatch && 'scale-110 ring-2 ring-ring ring-offset-1 ring-offset-card',
                  )}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
            {error && <p className="text-[11px] text-destructive">{error}</p>}
            <div className="flex justify-end gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setIsAdding(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="h-7 px-2.5 text-xs" disabled={isSaving}>
                {isSaving && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                Add
              </Button>
            </div>
          </form>
        )}

        <button
          type="button"
          onClick={() => onSelectProject('all')}
          className={cn(
            'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
            selectedProjectId === 'all'
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            All Tasks
          </span>
          <span className="font-mono text-[11px] tabular-nums">{openTasks.length}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectProject('none')}
          className={cn(
            'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
            selectedProjectId === 'none'
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2">
            <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
            Inbox
          </span>
          <span className="font-mono text-[11px] tabular-nums">{unassignedCount}</span>
        </button>

        {projects.map((project) => {
          const count = openTasks.filter((task) => task.projectId === project.id).length;
          const isSelected = selectedProjectId === project.id;

          return (
            <div
              key={project.id}
              className={cn(
                'group flex items-center justify-between rounded-md transition-colors',
                isSelected
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
              )}
            >
              <button
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-1.5 text-left text-xs font-medium"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: project.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{project.name}</span>
              </button>

              <div className="flex items-center gap-1 pr-1.5">
                <span className="font-mono text-[11px] tabular-nums">{count}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      onSelectProject('all');
                    }
                    void onDeleteProject(project.id);
                  }}
                  aria-label={`Delete project ${project.name}`}
                  className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
