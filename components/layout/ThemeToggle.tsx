'use client';
import { useEffect, useState } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

type ThemeChoice = 'light' | 'dark' | 'system';

const ORDER: ThemeChoice[] = ['system', 'light', 'dark'];

function readStoredChoice(): ThemeChoice {
  if (typeof document === 'undefined') return 'system';
  try {
    const ls = localStorage.getItem('theme');
    if (ls === 'light' || ls === 'dark' || ls === 'system') return ls;
  } catch {}
  const cookie = document.cookie.match(/(?:^|; )theme=([^;]+)/)?.[1];
  if (cookie === 'light' || cookie === 'dark' || cookie === 'system') return cookie;
  return 'system';
}

function applyTheme(choice: ThemeChoice) {
  if (typeof document === 'undefined') return;
  if (choice === 'system') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', choice);
  }
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setChoice(readStoredChoice());
    setMounted(true);
  }, []);

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
    setChoice(next);
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  // Render the current icon. Until mounted, show the moon as a stable
  // SSR-safe default — the inline bootstrap script has already set the real
  // theme on <html> before paint.
  const Icon = !mounted ? Moon : choice === 'light' ? Sun : choice === 'dark' ? Moon : Monitor;

  const label =
    choice === 'light'
      ? 'מצב בהיר · Light (לחיצה תעבור לכהה)'
      : choice === 'dark'
      ? 'מצב כהה · Dark (לחיצה תעבור למערכת)'
      : 'מצב מערכת · System (לחיצה תעבור לבהיר)';

  return (
    <button
      onClick={cycle}
      className="flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 hover:bg-[var(--bg-tertiary)] border"
      style={{
        color: 'var(--text-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label={label}
      title={label}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
