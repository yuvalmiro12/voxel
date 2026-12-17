'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { useSubscriptionStore } from '@/lib/store/subscription';
import { PLANS } from '@/lib/mock/plans';
import { VoxelLogo } from '@/components/ui/VoxelLogo';

export function Header() {
  const [mounted, setMounted] = useState(false);
  const tier = useSubscriptionStore((s) => s.tier);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-primary) 85%, transparent)',
        borderColor: 'var(--border-subtle)',
        transition: 'background-color 0.3s ease',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" aria-label="VOXEL">
          <VoxelLogo variant="gradient" size={28} accent="#EA5A24" />
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            בית · Home
          </Link>
          <Link
            href="/studio"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            סטודיו · Studio
          </Link>
          <Link
            href="/library"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            ספרייה · Library
          </Link>
          <Link
            href="/pricing"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            מחירים · Pricing
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          {mounted && tier !== 'free' && (
            <Link
              href="/account"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all hover:scale-[1.02]"
              style={{
                backgroundColor: 'var(--accent-subtle)',
                color: 'var(--accent)',
                borderColor: 'var(--accent)',
              }}
            >
              ⭐ {PLANS[tier].nameHe}
            </Link>
          )}
          <ThemeToggle />
          <LanguageToggle />
          <Link
            href="/studio"
            className="inline-flex items-center px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            התחילו ליצור
          </Link>
        </div>
      </div>
    </header>
  );
}
