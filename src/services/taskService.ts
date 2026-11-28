import {
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { taskDocRef, tasksCollectionRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validateTaskInput } from '@/db/validators';
import type { TaskPriority } from '@/types/dashboard';
import type { TaskInput, TaskItem, TaskStatus } from '@/types/database';

function parsePriority(value: unknown): TaskPriority {
  if (value === 'urgent' || value === 'high' || value === 'medium' || value === 'low') {
    return value;
  }
  return 'medium';
}

function parseStatus(value: unknown): TaskStatus {
  if (value === 'todo' || value === 'in_progress' || value === 'done') {
    return value;
  }
  return 'todo';
}

export function subscribeToTasks(
  userId: string,
  onData: (tasks: TaskItem[]) => void,
  onError: (message: string) => void,
): () => void {
  if (!firestoreDb) {
    onData([]);
    return () => {};
  }

  const tasksQuery = query(tasksCollectionRef(userId), orderBy('createdAt', 'desc'));

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const items: TaskItem[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title ?? ''),
          description: typeof data.description === 'string' ? data.description : null,
          priority: parsePriority(data.priority),
          status: parseStatus(data.status),
          projectId: typeof data.projectId === 'string' ? data.projectId : null,
          category: typeof data.category === 'string' ? data.category : null,
          dueDate: typeof data.dueDate === 'string' ? data.dueDate : null,
          estimatedMinutes:
            typeof data.estimatedMinutes === 'number' ? data.estimatedMinutes : null,
          completedAt: typeof data.completedAt === 'string' ? data.completedAt : null,
          createdAt: String(data.createdAt ?? ''),
          updatedAt: String(data.updatedAt ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError(error.message || 'Failed to load tasks.');
    },
  );
}

export async function createTask(
  userId: string,
  input: TaskInput,
): Promise<{ id: string | null; error: string | null }> {
  const validationError = validateTaskInput(input);
  if (validationError) {
    return { id: null, error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const status: TaskStatus = input.status ?? 'todo';
    const docRef = await addDoc(tasksCollectionRef(userId), {
      title: input.title.trim(),
      description: input.description?.trim() || null,
      priority: input.priority,
      status,
      projectId: input.projectId || null,
      category: input.category?.trim() || null,
      dueDate: input.dueDate || null,
      estimatedMinutes: input.estimatedMinutes ?? null,
      completedAt: status === 'done' ? nowIso : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return {
      id: null,
      error: error instanceof Error ? error.message : 'Could not create task.',
    };
  }
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: TaskInput,
  previousCompletedAt: string | null,
): Promise<{ error: string | null }> {
  const validationError = validateTaskInput(input);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const status: TaskStatus = input.status ?? 'todo';
    const completedAt = status === 'done' ? (previousCompletedAt ?? nowIso) : null;

    await updateDoc(taskDocRef(userId, taskId), {
      title: input.title.trim(),
      description: input.description?.trim() || null,
      priority: input.priority,
      status,
      projectId: input.projectId || null,
      category: input.category?.trim() || null,
      dueDate: input.dueDate || null,
      estimatedMinutes: input.estimatedMinutes ?? null,
      completedAt,
      updatedAt: nowIso,
    });
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not update task.',
    };
  }
}

export async function toggleTaskDone(
  userId: string,
  task: TaskItem,
): Promise<{ error: string | null }> {
  const nextStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
  const nowIso = new Date().toISOString();
  try {
    await updateDoc(taskDocRef(userId, task.id), {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: nextStatus,
      projectId: task.projectId,
      category: task.category,
      dueDate: task.dueDate,
      estimatedMinutes: task.estimatedMinutes,
      completedAt: nextStatus === 'done' ? nowIso : null,
      updatedAt: nowIso,
    });
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not update task status.',
    };
  }
}

export async function deleteTask(
  userId: string,
  taskId: string,
): Promise<{ error: string | null }> {
  try {
    await deleteDoc(taskDocRef(userId, taskId));
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not delete task.',
    };
  }
}
