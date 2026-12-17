import { cn } from '@/lib/utils';
import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-medium transition-all duration-300 ease-spring disabled:opacity-50 disabled:cursor-not-allowed select-none';
    const variants = {
      primary: 'rounded-full text-white shadow-sm hover:scale-[1.02] active:scale-[0.98]',
      secondary: 'rounded-full border hover:bg-[var(--bg-tertiary)] active:scale-[0.98]',
      ghost: 'rounded-xl hover:bg-[var(--bg-tertiary)] active:scale-[0.98]',
      outline: 'rounded-xl border border-[var(--border-default)] hover:border-[var(--border-strong)] active:scale-[0.98]',
    };
    const sizes = {
      sm: 'px-4 py-2 text-sm gap-1.5',
      md: 'px-6 py-3 text-sm gap-2',
      lg: 'px-8 py-4 text-base gap-2.5',
    };
    const primaryBg = variant === 'primary'
      ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
      : '';

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], primaryBg, className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button };
