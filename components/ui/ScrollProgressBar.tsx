'use client';
import { useScrollProgress } from '@/lib/hooks/useScrollProgress';

export function ScrollProgressBar() {
  const progress = useScrollProgress();
  return (
    <div
      className="fixed top-0 inset-x-0 h-0.5 z-[60] pointer-events-none origin-left"
      style={{
        backgroundColor: 'var(--accent)',
        transform: `scaleX(${progress})`,
        transition: 'transform 0.05s linear',
      }}
    />
  );
}
