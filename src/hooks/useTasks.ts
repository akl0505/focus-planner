import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  createProject as createProjectService,
  deleteProject as deleteProjectService,
  subscribeToProjects,
} from '@/services/projectService';
import {
  createTask as createTaskService,
  deleteTask as deleteTaskService,
  subscribeToTasks,
  toggleTaskDone,
  updateTask as updateTaskService,
} from '@/services/taskService';
import type { Project, ProjectInput, TaskInput, TaskItem } from '@/types/database';

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = React.useState(true);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!user) {
      setTasks([]);
      setProjects([]);
      setIsLoadingTasks(false);
      setIsLoadingProjects(false);
      return;
    }

    setIsLoadingTasks(true);
    setIsLoadingProjects(true);
    setError(null);

    const unsubTasks = subscribeToTasks(
      user.uid,
      (nextTasks) => {
        setTasks(nextTasks);
        setIsLoadingTasks(false);
      },
      (message) => {
        setError(message);
        setIsLoadingTasks(false);
      },
    );

    const unsubProjects = subscribeToProjects(
      user.uid,
      (nextProjects) => {
        setProjects(nextProjects);
        setIsLoadingProjects(false);
      },
      (message) => {
        setError(message);
        setIsLoadingProjects(false);
      },
    );

    return () => {
      unsubTasks();
      unsubProjects();
    };
  }, [user]);

  const createTask = React.useCallback(
    async (input: TaskInput) => {
      if (!user) {
        return { id: null, error: 'You must be signed in to create tasks.' };
      }
      return createTaskService(user.uid, input);
    },
    [user],
  );

  const updateTask = React.useCallback(
    async (task: TaskItem, input: TaskInput) => {
      if (!user) {
        return { error: 'You must be signed in to edit tasks.' };
      }
      return updateTaskService(user.uid, task.id, input, task.completedAt);
    },
    [user],
  );

  const toggleComplete = React.useCallback(
    async (task: TaskItem) => {
      if (!user) {
        return { error: 'You must be signed in to update tasks.' };
      }
      return toggleTaskDone(user.uid, task);
    },
    [user],
  );

  const deleteTask = React.useCallback(
    async (taskId: string) => {
      if (!user) {
        return { error: 'You must be signed in to delete tasks.' };
      }
      return deleteTaskService(user.uid, taskId);
    },
    [user],
  );

  const createProject = React.useCallback(
    async (input: ProjectInput) => {
      if (!user) {
        return { id: null, error: 'You must be signed in to create projects.' };
      }
      return createProjectService(user.uid, input);
    },
    [user],
  );

  const deleteProject = React.useCallback(
    async (projectId: string) => {
      if (!user) {
        return { error: 'You must be signed in to delete projects.' };
      }
      return deleteProjectService(user.uid, projectId);
    },
    [user],
  );

  return {
    tasks,
    projects,
    isLoading: isLoadingTasks || isLoadingProjects,
    error,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
    createProject,
    deleteProject,
  };
}
