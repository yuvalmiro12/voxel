'use client';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import { DeliveryModeSelector } from './DeliveryModeSelector';
import { OptionsPanel } from './OptionsPanel';
import { PriceCard } from './PriceCard';

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Slide-over drawer holding the sales/checkout flow.
 * Kept deliberately separate from the studio so creation and purchase
 * feel like two distinct modes.
 */
export function OrderDrawer({ open, onClose }: OrderDrawerProps) {
  // Lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-[60]"
            style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden
          />

          {/* Drawer (slides from inline-end — RTL-aware) */}
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="הזמנת הדפסה"
            className="fixed top-0 bottom-0 z-[61] w-full sm:w-[440px] flex flex-col"
            style={{
              insetInlineEnd: 0,
              backgroundColor: 'var(--bg-primary)',
              borderInlineStart: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-lg)',
            }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          >
            {/* Header */}
            <div
              className="px-5 py-4 flex items-center justify-between border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--accent-subtle)',
                    color: 'var(--accent)',
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2
                    className="text-base font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    הזמינו הדפסה · Order
                  </h2>
                  <p
                    className="text-[11px]"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    בחרו שיטת אספקה והתאמות
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="סגירה"
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable body */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3"
              style={{ scrollbarWidth: 'thin' }}
            >
              <DeliveryModeSelector />
              <OptionsPanel />
              <PriceCard />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
