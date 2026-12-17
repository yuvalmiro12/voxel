import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'accent' | 'success';
}

export function Badge({ children, className, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]',
    accent: 'bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent)/20]',
    success: 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950 dark:text-green-400',
  };
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium tracking-wide', variants[variant], className)}>
      {children}
    </span>
  );
}
