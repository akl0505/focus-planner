import {
  Disc3,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';
import { cn } from '@/lib/utils';
import { formatAudioTime } from '@/utils/demoAudio';

export function PlayerControlsCard() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffle,
    togglePlayPause,
    nextTrack,
    previousTrack,
    seek,
    setVolume,
    toggleMute,
    cycleRepeatMode,
    toggleShuffle,
  } = useMusicPlayer();

  const effectiveDuration = duration > 0 ? duration : currentTrack?.durationSeconds ?? 0;

  return (
    <Card>
      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* Track info */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary">
            <Disc3
              className={cn('h-6 w-6', isPlaying && 'animate-spin')}
              style={isPlaying ? { animationDuration: '6s' } : undefined}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold tracking-tight text-foreground">
                {currentTrack?.title ?? 'No track selected'}
              </h3>
              {currentTrack && (
                <Badge variant={currentTrack.sourceType === 'local' ? 'outline' : 'accent'}>
                  {currentTrack.sourceType === 'local' ? 'Local' : 'Ambient CC0'}
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {currentTrack?.artist ?? 'Select a track or import local audio files'}
            </p>
          </div>
        </div>

        {/* Seek scrubber */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={effectiveDuration || 1}
            step={0.5}
            value={Math.min(currentTime, effectiveDuration || 1)}
            onChange={(e) => seek(Number(e.target.value))}
            disabled={!currentTrack || effectiveDuration === 0}
            aria-label="Seek audio position"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary disabled:cursor-not-allowed disabled:opacity-50"
          />
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(effectiveDuration)}</span>
          </div>
        </div>

        {/* Transport & volume controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-center gap-1.5 sm:justify-start">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              title={shuffle ? 'Shuffle on' : 'Shuffle off'}
              className={cn(
                'h-8 w-8',
                shuffle ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Shuffle className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={previousTrack}
              aria-label="Previous track"
              className="h-9 w-9"
            >
              <SkipBack className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              size="icon"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="h-10 w-10 rounded-full"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 pl-0.5" />}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={nextTrack}
              aria-label="Next track"
              className="h-9 w-9"
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={cycleRepeatMode}
              aria-label={`Repeat mode: ${repeatMode}`}
              title={`Repeat: ${repeatMode}`}
              className={cn(
                'h-8 w-8',
                repeatMode !== 'off' ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Volume control */}
          <div className="flex items-center justify-center gap-2 sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="h-8 w-8 text-muted-foreground"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-1.5 w-28 cursor-pointer appearance-none rounded-full bg-secondary accent-primary"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
