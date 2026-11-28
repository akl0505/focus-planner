import { Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';
import { formatAudioTime } from '@/utils/demoAudio';

export function PersistentMiniPlayer() {
  const { pathname } = useLocation();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlayPause,
    nextTrack,
    previousTrack,
  } = useMusicPlayer();

  // Only show the mini bar when leaving /music while a track is active
  if (pathname === '/music' || !currentTrack || (!isPlaying && currentTime === 0)) {
    return null;
  }

  const effectiveDuration = duration > 0 ? duration : currentTrack.durationSeconds ?? 1;
  const progressPct = Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100));

  return (
    <div className="sticky bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur-xs">
      <div className="h-0.5 w-full bg-secondary">
        <div
          className="h-full bg-primary transition-[width] duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Link
          to="/music"
          className="flex min-w-0 items-center gap-2.5 rounded-md hover:opacity-85"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <Music className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">{currentTrack.title}</p>
            <p className="truncate text-[11px] text-muted-foreground">{currentTrack.artist}</p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <span className="mr-2 hidden font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
            {formatAudioTime(currentTime)} / {formatAudioTime(effectiveDuration)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={previousTrack}
            aria-label="Previous track"
            className="h-7 w-7"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="h-7 w-7"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 pl-0.5" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={nextTrack}
            aria-label="Next track"
            className="h-7 w-7"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
