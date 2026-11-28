import { AlertCircle } from 'lucide-react';
import { PlayerControlsCard } from '@/components/music/PlayerControlsCard';
import { PlaylistSidebarCard } from '@/components/music/PlaylistSidebarCard';
import { TrackListCard } from '@/components/music/TrackListCard';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';

export function MusicPage() {
  const { error } = useMusicPlayer();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Background Music</h2>
        <p className="text-xs text-muted-foreground">
          Built-in royalty-free ambient soundscapes and local audio import — playback continues
          while you navigate Focus Planner.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <PlayerControlsCard />

      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <PlaylistSidebarCard />
        <TrackListCard />
      </div>
    </div>
  );
}
