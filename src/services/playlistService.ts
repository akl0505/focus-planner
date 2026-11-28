import {
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { playlistDocRef, playlistsCollectionRef } from '@/db/collections';
import { firestoreDb } from '@/db/firebase';
import { validatePlaylistInput } from '@/db/validators';
import type { Playlist, PlaylistInput, PlaylistTrack } from '@/types/database';

function sanitizeTracksForStorage(tracks: readonly PlaylistTrack[]): PlaylistTrack[] {
  return tracks.map((track) => {
    const clean: PlaylistTrack = {
      id: track.id,
      title: track.title,
      artist: track.artist,
      sourceType: track.sourceType,
    };
    if (typeof track.durationSeconds === 'number' && Number.isFinite(track.durationSeconds)) {
      clean.durationSeconds = Math.round(track.durationSeconds);
    }
    // Never persist ephemeral blob: URLs to Firestore
    if (track.url && !track.url.startsWith('blob:')) {
      clean.url = track.url;
    }
    return clean;
  });
}

export function subscribeToPlaylists(
  userId: string,
  onData: (playlists: Playlist[]) => void,
  onError: (message: string) => void,
): () => void {
  if (!firestoreDb) {
    onData([]);
    return () => {};
  }

  const playlistsQuery = query(playlistsCollectionRef(userId), orderBy('createdAt', 'asc'));

  return onSnapshot(
    playlistsQuery,
    (snapshot) => {
      const items: Playlist[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const rawTracks = Array.isArray(data.tracks) ? data.tracks : [];
        const tracks: PlaylistTrack[] = rawTracks.map((t) => ({
          id: String(t?.id ?? ''),
          title: String(t?.title ?? 'Untitled Track'),
          artist: String(t?.artist ?? 'Unknown'),
          sourceType: t?.sourceType === 'local' ? 'local' : 'demo',
          url: typeof t?.url === 'string' ? t.url : undefined,
          durationSeconds:
            typeof t?.durationSeconds === 'number' ? t.durationSeconds : undefined,
        }));

        return {
          id: docSnap.id,
          name: String(data.name ?? 'Untitled Playlist'),
          tracks,
          createdAt: String(data.createdAt ?? ''),
          updatedAt: String(data.updatedAt ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError(error.message || 'Failed to load playlists.');
    },
  );
}

export async function createPlaylist(
  userId: string,
  input: PlaylistInput,
): Promise<{ id: string | null; error: string | null }> {
  const validationError = validatePlaylistInput(input);
  if (validationError) {
    return { id: null, error: validationError };
  }

  try {
    const nowIso = new Date().toISOString();
    const docRef = await addDoc(playlistsCollectionRef(userId), {
      name: input.name.trim(),
      tracks: sanitizeTracksForStorage(input.tracks),
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    return {
      id: null,
      error: error instanceof Error ? error.message : 'Could not create playlist.',
    };
  }
}

export async function updatePlaylist(
  userId: string,
  playlistId: string,
  input: PlaylistInput,
): Promise<{ error: string | null }> {
  const validationError = validatePlaylistInput(input);
  if (validationError) {
    return { error: validationError };
  }

  try {
    await updateDoc(playlistDocRef(userId, playlistId), {
      name: input.name.trim(),
      tracks: sanitizeTracksForStorage(input.tracks),
      updatedAt: new Date().toISOString(),
    });
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not update playlist.',
    };
  }
}

export async function deletePlaylist(
  userId: string,
  playlistId: string,
): Promise<{ error: string | null }> {
  try {
    await deleteDoc(playlistDocRef(userId, playlistId));
    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Could not delete playlist.',
    };
  }
}
