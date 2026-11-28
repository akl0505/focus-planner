import * as React from 'react';
import { Music, Pause, Play, Plus, Trash2, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BUILTIN_PLAYLIST_ID, useMusicPlayer } from '@/hooks/useMusicPlayer';
import { cn } from '@/lib/utils';
import { DEFAULT_DEMO_PLAYLIST_TRACKS, formatAudioTime } from '@/utils/demoAudio';

export function TrackListCard() {
  const {
    activePlaylist,
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    isTrackPlayable,
    importLocalFiles,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
  } = useMusicPlayer();

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const isBuiltin = activePlaylist.id === BUILTIN_PLAYLIST_ID;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      void importLocalFiles(files, activePlaylist.id);
    }
    event.target.value = '';
  };

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
        <div className="space-y-0.5">
          <CardTitle>{activePlaylist.name}</CardTitle>
          <CardDescription>
            {activePlaylist.tracks.length}{' '}
            {activePlaylist.tracks.length === 1 ? 'track' : 'tracks'} · Import local MP3/WAV/OGG
            files or play built-in ambient audio.
          </CardDescription>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import Audio
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {activePlaylist.tracks.length === 0 ? (
          <div className="space-y-4 rounded-md border border-dashed border-border bg-surface/40 px-4 py-8 text-center">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
              <Music className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">This playlist is empty</p>
              <p className="text-xs text-muted-foreground">
                Import audio files from your device or add built-in ambient tracks below.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {DEFAULT_DEMO_PLAYLIST_TRACKS.map((demo) => (
                <Button
                  key={demo.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => void addTrackToPlaylist(activePlaylist.id, demo)}
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  {demo.title}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
            {activePlaylist.tracks.map((track, index) => {
              const isCurrent = currentTrack?.id === track.id;
              const playable = isTrackPlayable(track);
              const canRemove = !isBuiltin || track.sourceType === 'local';

              return (
                <div
                  key={track.id}
                  className={cn(
                    'group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface/60',
                    isCurrent && 'bg-accent/50',
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Button
                      type="button"
                      variant={isCurrent ? 'default' : 'ghost'}
                      size="icon"
                      onClick={() => {
                        if (isCurrent) {
                          togglePlayPause();
                        } else {
                          playTrack(activePlaylist.id, index);
                        }
                      }}
                      disabled={!playable}
                      aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                      className="h-7 w-7 shrink-0"
                    >
                      {isCurrent && isPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 pl-0.5" />
                      )}
                    </Button>

                    <div className="min-w-0">
                      <p
                        className={cn(
                          'truncate text-sm font-medium',
                          isCurrent ? 'text-primary' : 'text-foreground',
                        )}
                      >
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!playable && (
                      <Badge variant="outline" className="text-[10px]">
                        Re-import to play
                      </Badge>
                    )}

                    {track.durationSeconds !== undefined && (
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {formatAudioTime(track.durationSeconds)}
                      </span>
                    )}

                    {canRemove && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => void removeTrackFromPlaylist(activePlaylist.id, track.id)}
                        aria-label={`Remove ${track.title}`}
                        className="h-7 w-7 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isBuiltin && activePlaylist.tracks.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-muted-foreground">Quick add ambient:</span>
            {DEFAULT_DEMO_PLAYLIST_TRACKS.filter(
              (demo) => !activePlaylist.tracks.some((t) => t.id === demo.id),
            ).map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => void addTrackToPlaylist(activePlaylist.id, demo)}
                className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                + {demo.title}
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
