'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Info, AlertCircle, XCircle, X } from 'lucide-react';
import { useToastStore, ToastType } from '@/lib/store/toast';

const ICONS: Record<ToastType, React.ElementType> = {
  success: CheckCircle,
  info: Info,
  warning: AlertCircle,
  error: XCircle,
};

const COLORS: Record<ToastType, { bg: string; fg: string; border: string }> = {
  success: { bg: 'rgba(22, 163, 74, 0.1)', fg: '#16A34A', border: '#16A34A' },
  info: { bg: 'rgba(59, 130, 246, 0.1)', fg: '#3B82F6', border: '#3B82F6' },
  warning: { bg: 'rgba(217, 119, 6, 0.1)', fg: '#D97706', border: '#D97706' },
  error: { bg: 'rgba(220, 38, 38, 0.1)', fg: '#DC2626', border: '#DC2626' },
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none"
      style={{ minWidth: '320px', maxWidth: '420px' }}
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.type];
          const colors = COLORS[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border p-4 pointer-events-auto shadow-lg flex items-start gap-3"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: colors.border + '40',
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.bg, color: colors.fg }}
              >
                {(() => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const I = Icon as any;
                  return <I className="w-4 h-4" />;
                })()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {t.title}
                </p>
                {t.description && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {t.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-[var(--bg-tertiary)] transition-colors flex-shrink-0"
              >
                <X className="w-3.5 h-3.5" style={{ color: 'var(--text-tertiary)' }} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
