import { useState, useEffect } from 'react';
import { Sun, Moon, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ThemeMode = 'clinical' | 'cyber' | 'warm';

const themes: { id: ThemeMode; icon: typeof Sun; label: string; desc: string }[] = [
  { id: 'clinical', icon: Sun, label: 'Clinical', desc: 'Clean light' },
  { id: 'cyber', icon: Zap, label: 'Cyber', desc: 'Dark neon' },
  { id: 'warm', icon: Moon, label: 'Warm', desc: 'Soft light' },
];

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('vv-theme') as ThemeMode) || 'clinical';
    }
    return 'clinical';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vv-theme', theme);
  }, [theme]);

  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-muted/50 border border-border">
      {themes.map(t => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all',
            theme === t.id
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
          title={t.desc}
        >
          <t.icon className="h-3 w-3" />
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
