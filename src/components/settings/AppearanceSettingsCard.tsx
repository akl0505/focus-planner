import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { UpdateUserPreferencesInput } from '@/types/database';
import type { ThemeMode } from '@/types/theme';

interface AppearanceSettingsCardProps {
  onSave: (updates: UpdateUserPreferencesInput) => Promise<{ error: string | null }>;
}

const THEME_CARDS: ReadonlyArray<{
  value: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    value: 'light',
    label: 'Light',
    description: 'Crisp white surfaces with neutral borders.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Low-glare charcoal theme for evening focus.',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'System',
    description: 'Automatically follows your OS appearance.',
    icon: Monitor,
  },
];

export function AppearanceSettingsCard({ onSave }: AppearanceSettingsCardProps) {
  const { theme, setTheme } = useTheme();

  const handleSelectTheme = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    void onSave({ theme: nextTheme });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Appearance
        </CardTitle>
        <CardDescription>Choose your preferred color theme across Focus Planner.</CardDescription>
      </CardHeader>

      <CardContent>
        <div role="radiogroup" aria-label="Appearance theme" className="grid gap-3 sm:grid-cols-3">
          {THEME_CARDS.map(({ value, label, description, icon: Icon }) => {
            const isSelected = theme === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectTheme(value)}
                className={cn(
                  'flex flex-col items-start gap-2 rounded-lg border p-3.5 text-left transition-colors',
                  isSelected
                    ? 'border-primary bg-accent/60 text-foreground'
                    : 'border-border bg-surface/40 text-muted-foreground hover:bg-surface hover:text-foreground',
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    className={cn('h-4 w-4', isSelected ? 'text-primary' : 'text-muted-foreground')}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-foreground">{label}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
