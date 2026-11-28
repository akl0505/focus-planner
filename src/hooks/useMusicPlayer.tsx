import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  createPlaylist as createPlaylistService,
  deletePlaylist as deletePlaylistService,
  subscribeToPlaylists,
  updatePlaylist as updatePlaylistService,
} from '@/services/playlistService';
import type { Playlist, PlaylistTrack } from '@/types/database';
import {
  DEFAULT_DEMO_PLAYLIST_TRACKS,
  getDemoTrackAudioUrl,
} from '@/utils/demoAudio';

export type RepeatMode = 'off' | 'all' | 'one';

export const BUILTIN_PLAYLIST_ID = 'builtin-focus-ambient';

const VOLUME_STORAGE_KEY = 'focus-planner-music-volume';

const BUILTIN_PLAYLIST: Playlist = {
  id: BUILTIN_PLAYLIST_ID,
  name: 'Focus Ambient (Built-in)',
  tracks: DEFAULT_DEMO_PLAYLIST_TRACKS,
  createdAt: '',
  updatedAt: '',
};

function readInitialVolume(): number {
  if (typeof window === 'undefined') {
    return 0.7;
  }
  try {
    const stored = Number(window.localStorage.getItem(VOLUME_STORAGE_KEY));
    if (Number.isFinite(stored) && stored >= 0 && stored <= 1) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 0.7;
}

interface MusicPlayerContextValue {
  playlists: Playlist[];
  activePlaylistId: string;
  activePlaylist: Playlist;
  currentTrack: PlaylistTrack | null;
  currentTrackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
  error: string | null;
  setActivePlaylistId: (playlistId: string) => void;
  playTrack: (playlistId: string, trackIndex: number) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  cycleRepeatMode: () => void;
  toggleShuffle: () => void;
  isTrackPlayable: (track: PlaylistTrack) => boolean;
  importLocalFiles: (files: FileList, playlistId?: string) => Promise<void>;
  createCustomPlaylist: (name: string) => Promise<{ error: string | null }>;
  deleteCustomPlaylist: (playlistId: string) => Promise<{ error: string | null }>;
  addTrackToPlaylist: (playlistId: string, track: PlaylistTrack) => Promise<{ error: string | null }>;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<{ error: string | null }>;
}

const MusicPlayerContext = React.createContext<MusicPlayerContextValue | undefined>(undefined);

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [customPlaylists, setCustomPlaylists] = React.useState<Playlist[]>([]);
  const [localQuickTracks, setLocalQuickTracks] = React.useState<PlaylistTrack[]>([]);
  const [activePlaylistId, setActivePlaylistId] = React.useState<string>(BUILTIN_PLAYLIST_ID);
  const [playingPlaylistId, setPlayingPlaylistId] = React.useState<string>(BUILTIN_PLAYLIST_ID);
  const [currentTrackIndex, setCurrentTrackIndex] = React.useState<number>(0);

  const [isPlaying, setIsPlaying] = React.useState<boolean>(false);
  const [currentTime, setCurrentTime] = React.useState<number>(0);
  const [duration, setDuration] = React.useState<number>(0);
  const [volume, setVolumeState] = React.useState<number>(readInitialVolume);
  const [isMuted, setIsMuted] = React.useState<boolean>(false);
  const [repeatMode, setRepeatMode] = React.useState<RepeatMode>('all');
  const [shuffle, setShuffle] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const localBlobUrlsRef = React.useRef<Map<string, string>>(new Map());
  const loadedTrackKeyRef = React.useRef<string | null>(null);

  // Subscribe to user's saved playlists in Firestore
  React.useEffect(() => {
    if (!user) {
      setCustomPlaylists([]);
      return;
    }

    return subscribeToPlaylists(
      user.uid,
      (nextPlaylists) => setCustomPlaylists(nextPlaylists),
      (message) => setError(message),
    );
  }, [user]);

  const playlists = React.useMemo<Playlist[]>(() => {
    const builtinWithLocal: Playlist = {
      ...BUILTIN_PLAYLIST,
      tracks: [...BUILTIN_PLAYLIST.tracks, ...localQuickTracks],
    };
    return [builtinWithLocal, ...customPlaylists];
  }, [customPlaylists, localQuickTracks]);

  const activePlaylist = React.useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) ?? playlists[0],
    [playlists, activePlaylistId],
  );

  const playingPlaylist = React.useMemo(
    () => playlists.find((p) => p.id === playingPlaylistId) ?? playlists[0],
    [playlists, playingPlaylistId],
  );

  const currentTrack = playingPlaylist.tracks[currentTrackIndex] ?? null;

  const resolveTrackUrl = React.useCallback((track: PlaylistTrack): string | null => {
    if (track.url && !track.url.startsWith('blob:')) {
      return track.url;
    }
    if (track.sourceType === 'demo') {
      return getDemoTrackAudioUrl(track.id);
    }
    const localUrl = localBlobUrlsRef.current.get(track.id);
    if (localUrl) {
      return localUrl;
    }
    return null;
  }, []);

  const isTrackPlayable = React.useCallback(
    (track: PlaylistTrack) => resolveTrackUrl(track) !== null,
    [resolveTrackUrl],
  );

  // Initialize persistent HTMLAudioElement once
  React.useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    audioRef.current = audio;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsPlaying(false);
      setError('Unable to play this audio track.');
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      for (const url of localBlobUrlsRef.current.values()) {
        URL.revokeObjectURL(url);
      }
      localBlobUrlsRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync volume & mute to audio element
  React.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const loadAndPlay = React.useCallback(
    (playlistId: string, index: number, autoPlay: boolean) => {
      const targetPlaylist = playlists.find((p) => p.id === playlistId);
      const track = targetPlaylist?.tracks[index];
      const audio = audioRef.current;

      if (!targetPlaylist || !track || !audio) {
        return;
      }

      const url = resolveTrackUrl(track);
      if (!url) {
        setError(
          `"${track.title}" is a local file from a previous session. Please re-import it to play.`,
        );
        return;
      }

      setError(null);
      setPlayingPlaylistId(playlistId);
      setCurrentTrackIndex(index);

      const trackKey = `${playlistId}:${track.id}`;
      if (loadedTrackKeyRef.current !== trackKey) {
        audio.src = url;
        audio.currentTime = 0;
        loadedTrackKeyRef.current = trackKey;
        setCurrentTime(0);
        setDuration(track.durationSeconds ?? 0);
      }

      if (autoPlay) {
        void audio.play().catch(() => {
          setIsPlaying(false);
        });
      }
    },
    [playlists, resolveTrackUrl],
  );

  const nextTrack = React.useCallback(() => {
    const tracks = playingPlaylist.tracks;
    if (tracks.length === 0) {
      return;
    }

    if (shuffle && tracks.length > 1) {
      let randomIndex = currentTrackIndex;
      while (randomIndex === currentTrackIndex) {
        randomIndex = Math.floor(Math.random() * tracks.length);
      }
      loadAndPlay(playingPlaylist.id, randomIndex, true);
      return;
    }

    const nextIndex = currentTrackIndex + 1;
    if (nextIndex < tracks.length) {
      loadAndPlay(playingPlaylist.id, nextIndex, true);
    } else if (repeatMode === 'all') {
      loadAndPlay(playingPlaylist.id, 0, true);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      setIsPlaying(false);
    }
  }, [currentTrackIndex, loadAndPlay, playingPlaylist, repeatMode, shuffle]);

  // Handle track ended event cleanly using latest repeat/shuffle/playlist state
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        void audio.play().catch(() => {});
        return;
      }
      nextTrack();
    };
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [repeatMode, nextTrack]);

  const previousTrack = React.useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const tracks = playingPlaylist.tracks;
    if (tracks.length === 0) {
      return;
    }

    const prevIndex =
      currentTrackIndex > 0 ? currentTrackIndex - 1 : tracks.length - 1;
    loadAndPlay(playingPlaylist.id, prevIndex, true);
  }, [currentTrackIndex, loadAndPlay, playingPlaylist]);

  const playTrack = React.useCallback(
    (playlistId: string, trackIndex: number) => {
      loadAndPlay(playlistId, trackIndex, true);
    },
    [loadAndPlay],
  );

  const togglePlayPause = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (isPlaying) {
      audio.pause();
      return;
    }
    if (!loadedTrackKeyRef.current) {
      loadAndPlay(activePlaylist.id, 0, true);
      return;
    }
    void audio.play().catch(() => {
      setError('Click play again to start audio playback.');
    });
  }, [activePlaylist.id, isPlaying, loadAndPlay]);

  const seek = React.useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) {
      return;
    }
    const clamped = Math.max(0, Math.min(seconds, audio.duration || seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = React.useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleMute = React.useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const cycleRepeatMode = React.useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const toggleShuffle = React.useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const importLocalFiles = React.useCallback(
    async (files: FileList, targetPlaylistId?: string) => {
      setError(null);
      const audioFiles = Array.from(files).filter(
        (file) => file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name),
      );
      if (audioFiles.length === 0) {
        setError('Please select valid audio files (MP3, WAV, OGG, M4A, FLAC).');
        return;
      }

      const newTracks: PlaylistTrack[] = audioFiles.map((file) => {
        const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const blobUrl = URL.createObjectURL(file);
        localBlobUrlsRef.current.set(id, blobUrl);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
        return {
          id,
          title: cleanTitle,
          artist: 'Local Audio File',
          sourceType: 'local',
        };
      });

      const destId = targetPlaylistId ?? activePlaylistId;
      if (destId === BUILTIN_PLAYLIST_ID) {
        setLocalQuickTracks((prev) => [...prev, ...newTracks]);
        return;
      }

      const target = customPlaylists.find((p) => p.id === destId);
      if (user && target) {
        const result = await updatePlaylistService(user.uid, target.id, {
          name: target.name,
          tracks: [...target.tracks, ...newTracks],
        });
        if (result.error) {
          setError(result.error);
        }
      }
    },
    [activePlaylistId, customPlaylists, user],
  );

  const createCustomPlaylist = React.useCallback(
    async (name: string) => {
      if (!user) {
        return { error: 'You must be signed in to create playlists.' };
      }
      const result = await createPlaylistService(user.uid, {
        name,
        tracks: [],
      });
      if (result.id) {
        setActivePlaylistId(result.id);
      }
      return { error: result.error };
    },
    [user],
  );

  const deleteCustomPlaylist = React.useCallback(
    async (playlistId: string) => {
      if (!user) {
        return { error: 'You must be signed in to delete playlists.' };
      }
      const result = await deletePlaylistService(user.uid, playlistId);
      if (!result.error && activePlaylistId === playlistId) {
        setActivePlaylistId(BUILTIN_PLAYLIST_ID);
      }
      return result;
    },
    [activePlaylistId, user],
  );

  const addTrackToPlaylist = React.useCallback(
    async (playlistId: string, track: PlaylistTrack) => {
      if (!user) {
        return { error: 'You must be signed in to update playlists.' };
      }
      const target = customPlaylists.find((p) => p.id === playlistId);
      if (!target) {
        return { error: 'Playlist not found.' };
      }
      if (target.tracks.some((item) => item.id === track.id)) {
        return { error: null };
      }
      return updatePlaylistService(user.uid, target.id, {
        name: target.name,
        tracks: [...target.tracks, track],
      });
    },
    [customPlaylists, user],
  );

  const removeTrackFromPlaylist = React.useCallback(
    async (playlistId: string, trackId: string) => {
      if (playlistId === BUILTIN_PLAYLIST_ID) {
        setLocalQuickTracks((prev) => prev.filter((item) => item.id !== trackId));
        return { error: null };
      }
      if (!user) {
        return { error: 'You must be signed in to update playlists.' };
      }
      const target = customPlaylists.find((p) => p.id === playlistId);
      if (!target) {
        return { error: 'Playlist not found.' };
      }
      return updatePlaylistService(user.uid, target.id, {
        name: target.name,
        tracks: target.tracks.filter((item) => item.id !== trackId),
      });
    },
    [customPlaylists, user],
  );

  const value = React.useMemo<MusicPlayerContextValue>(
    () => ({
      playlists,
      activePlaylistId,
      activePlaylist,
      currentTrack,
      currentTrackIndex,
      isPlaying,
      currentTime,
      duration,
      volume,
      isMuted,
      repeatMode,
      shuffle,
      error,
      setActivePlaylistId,
      playTrack,
      togglePlayPause,
      nextTrack,
      previousTrack,
      seek,
      setVolume,
      toggleMute,
      cycleRepeatMode,
      toggleShuffle,
      isTrackPlayable,
      importLocalFiles,
      createCustomPlaylist,
      deleteCustomPlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    }),
    [
      playlists,
      activePlaylistId,
      activePlaylist,
      currentTrack,
      currentTrackIndex,
      isPlaying,
      currentTime,
      duration,
      volume,
      isMuted,
      repeatMode,
      shuffle,
      error,
      playTrack,
      togglePlayPause,
      nextTrack,
      previousTrack,
      seek,
      setVolume,
      toggleMute,
      cycleRepeatMode,
      toggleShuffle,
      isTrackPlayable,
      importLocalFiles,
      createCustomPlaylist,
      deleteCustomPlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    ],
  );

  return <MusicPlayerContext.Provider value={value}>{children}</MusicPlayerContext.Provider>;
}

export function useMusicPlayer(): MusicPlayerContextValue {
  const context = React.useContext(MusicPlayerContext);
  if (!context) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
}
