import { Target, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDailyFocusNote } from '@/hooks/useDailyFocusNote';

interface DailyFocusCardProps {
  now: Date;
}

export function DailyFocusCard({ now }: DailyFocusCardProps) {
  const { note, setNote, clearNote } = useDailyFocusNote(now);

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:shrink-0">
          <Target className="h-4 w-4 text-primary" aria-hidden="true" />
          <label htmlFor="daily-focus-input">Main focus today</label>
        </div>

        <div className="flex flex-1 items-center gap-2">
          <Input
            id="daily-focus-input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Write the single most important outcome for today..."
            maxLength={140}
            className="h-8 bg-surface/60 text-sm"
          />
          {note.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={clearNote}
              aria-label="Clear daily focus"
              className="h-8 w-8 shrink-0 text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
