import {
  collection,
  doc,
  type CollectionReference,
  type DocumentReference,
  type Firestore,
} from 'firebase/firestore';
import { firestoreDb } from '@/db/firebase';

export const COLLECTIONS = {
  users: 'users',
  events: 'events',
  projects: 'projects',
  tasks: 'tasks',
  focusSessions: 'focus_sessions',
  playlists: 'playlists',
} as const;

export function requireFirestore(): Firestore {
  if (!firestoreDb) {
    throw new Error(
      'Firestore is not initialized. Check your VITE_FIREBASE_* environment variables.',
    );
  }
  return firestoreDb;
}

export function userDocRef(userId: string): DocumentReference {
  return doc(requireFirestore(), COLLECTIONS.users, userId);
}

export function eventsCollectionRef(userId: string): CollectionReference {
  return collection(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.events);
}

export function eventDocRef(userId: string, eventId: string): DocumentReference {
  return doc(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.events, eventId);
}

export function projectsCollectionRef(userId: string): CollectionReference {
  return collection(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.projects);
}

export function projectDocRef(userId: string, projectId: string): DocumentReference {
  return doc(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.projects, projectId);
}

export function tasksCollectionRef(userId: string): CollectionReference {
  return collection(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.tasks);
}

export function taskDocRef(userId: string, taskId: string): DocumentReference {
  return doc(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.tasks, taskId);
}

export function focusSessionsCollectionRef(userId: string): CollectionReference {
  return collection(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.focusSessions);
}

export function playlistsCollectionRef(userId: string): CollectionReference {
  return collection(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.playlists);
}

export function playlistDocRef(userId: string, playlistId: string): DocumentReference {
  return doc(requireFirestore(), COLLECTIONS.users, userId, COLLECTIONS.playlists, playlistId);
}
