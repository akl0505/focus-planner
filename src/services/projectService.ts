import {
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { projectDocRef, projectsCollectionRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validateProjectInput } from '@/db/validators';
import type { Project, ProjectInput } from '@/types/database';

export function subscribeToProjects(
  userId: string,
  onData: (projects: Project[]) => void,
  onError: (message: string) => void,
): () => void {
  if (!firestoreDb) {
    onData([]);
    return () => {};
  }

  const projectsQuery = query(projectsCollectionRef(userId), orderBy('name', 'asc'));

  return onSnapshot(
    projectsQuery,
    (snapshot) => {
      const items: Project[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          color: String(data.color ?? '#4f46e5'),
          createdAt: String(data.createdAt ?? ''),
          updatedAt: String(data.updatedAt ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError(error.message || 'Failed to load projects.');
    },
  );
}

export async function createProject(
  userId: string,
  input: ProjectInput,
): Promise<{ id: string | null; error: string | null }> {
  const validationError = validateProjectInput(input);
  if (validationError) {
    return { id: null, error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const docRef = await addDoc(projectsCollectionRef(userId), {
      name: input.name.trim(),
      color: input.color,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return {
      id: null,
      error: error instanceof Error ? error.message : 'Could not create project.',
    };
  }
}

export async function deleteProject(
  userId: string,
  projectId: string,
): Promise<{ error: string | null }> {
  try {
    await deleteDoc(projectDocRef(userId, projectId));
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not delete project.',
    };
  }
}
