'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function LanguageToggle() {
  const router = useRouter();
  const [locale, setLocale] = useState('he');

  useEffect(() => {
    const stored = document.cookie.match(/locale=([^;]+)/)?.[1] || 'he';
    setLocale(stored);
    document.documentElement.lang = stored;
    document.documentElement.dir = stored === 'he' ? 'rtl' : 'ltr';
  }, []);

  const toggle = () => {
    const next = locale === 'he' ? 'en' : 'he';
    document.cookie = `locale=${next}; path=/; max-age=31536000`;
    setLocale(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'he' ? 'rtl' : 'ltr';
    router.refresh();
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 hover:bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]"
      style={{ color: 'var(--text-secondary)' }}
      aria-label="Toggle language"
    >
      <span className="text-base">{locale === 'he' ? '🇮🇱' : '🇺🇸'}</span>
      <span className="font-medium">{locale === 'he' ? 'EN' : 'עב'}</span>
    </button>
  );
}
