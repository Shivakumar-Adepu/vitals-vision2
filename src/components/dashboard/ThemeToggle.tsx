import { useState, useEffect } from 'react';
import { Sun, Moon, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ThemeMode = 'cyber' | 'clinical' | 'warm';

const themes: { id: ThemeMode; icon: typeof Sun; label: string }[] = [
  { id: 'cyber', icon: Zap, label: 'Cyber' },
  { id: 'clinical', icon: Sun, label: 'Clinical' },
  { id: 'warm', icon: Moon, label: 'Warm' },
];

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('vv-theme') as ThemeMode) || 'cyber';
    }
    return 'cyber';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vv-theme', theme);
  }, [theme]);

  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-muted/30 border border-border/20">
      {themes.map(t => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all',
            theme === t.id
              ? 'bg-primary/15 text-primary shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
          )}
          title={t.label}
        >
          <t.icon className="h-3 w-3" />
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
