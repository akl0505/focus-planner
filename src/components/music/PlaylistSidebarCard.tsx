import * as React from 'react';
import { ListMusic, Loader2, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BUILTIN_PLAYLIST_ID, useMusicPlayer } from '@/hooks/useMusicPlayer';
import { cn } from '@/lib/utils';

export function PlaylistSidebarCard() {
  const {
    playlists,
    activePlaylistId,
    setActivePlaylistId,
    createCustomPlaylist,
    deleteCustomPlaylist,
  } = useMusicPlayer();

  const [isAdding, setIsAdding] = React.useState(false);
  const [name, setName] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Enter a playlist name.');
      return;
    }
    setIsSaving(true);
    const result = await createCustomPlaylist(name.trim());
    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setName('');
    setIsAdding(false);
  };

  return (
    <Card className="h-fit">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
          Playlists
        </CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setError(null);
          }}
          aria-label={isAdding ? 'Cancel new playlist' : 'New playlist'}
          className="h-7 w-7 text-muted-foreground"
        >
          {isAdding ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </Button>
      </CardHeader>

      <CardContent className="space-y-1">
        {isAdding && (
          <form
            onSubmit={handleCreate}
            className="mb-3 space-y-2 rounded-md border border-border bg-surface/60 p-2.5"
          >
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Playlist name..."
              maxLength={100}
              className="h-8 text-xs"
              autoFocus
            />
            {error && <p className="text-[11px] text-destructive">{error}</p>}
            <div className="flex justify-end gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setIsAdding(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="h-7 px-2.5 text-xs" disabled={isSaving}>
                {isSaving && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                Create
              </Button>
            </div>
          </form>
        )}

        {playlists.map((playlist) => {
          const isSelected = playlist.id === activePlaylistId;
          const isBuiltin = playlist.id === BUILTIN_PLAYLIST_ID;

          return (
            <div
              key={playlist.id}
              className={cn(
                'group flex items-center justify-between rounded-md transition-colors',
                isSelected
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
              )}
            >
              <button
                type="button"
                onClick={() => setActivePlaylistId(playlist.id)}
                className="min-w-0 flex-1 truncate px-2.5 py-1.5 text-left text-xs font-medium"
              >
                {playlist.name}
              </button>

              <div className="flex items-center gap-1 pr-1.5">
                <span className="font-mono text-[11px] tabular-nums">
                  {playlist.tracks.length}
                </span>
                {!isBuiltin && (
                  <button
                    type="button"
                    onClick={() => void deleteCustomPlaylist(playlist.id)}
                    aria-label={`Delete playlist ${playlist.name}`}
                    className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
