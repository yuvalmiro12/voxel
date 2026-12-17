'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Palette, LayoutGrid, X } from 'lucide-react';
import { EditPanel } from './EditPanel';
import { PersonalizePanel } from './PersonalizePanel';
import { LibraryGrid } from './StudioLibraryPanel';

type Sheet = 'edit' | 'personalize' | 'library' | null;

/**
 * Mobile/tablet (<lg) bottom bar that hosts the studio's tool entry points.
 * Tapping a tab opens a half-screen bottom sheet with that panel's content.
 * Hidden on desktop, where dedicated side panels are shown instead.
 */
export function StudioMobileBar() {
  const [sheet, setSheet] = useState<Sheet>(null);
  const open = (s: Sheet) => setSheet(sheet === s ? null : s);
  const close = () => setSheet(null);

  // Lock body scroll while sheet is open
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheet]);

  return (
    <>
      {/* Bottom tab bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex items-stretch border-t"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
        aria-label="Studio tools"
      >
        <Tab
          icon={<Wand2 className="w-4 h-4" />}
          label="עריכה"
          active={sheet === 'edit'}
          onClick={() => open('edit')}
        />
        <Tab
          icon={<Palette className="w-4 h-4" />}
          label="התאמה"
          active={sheet === 'personalize'}
          onClick={() => open('personalize')}
        />
        <Tab
          icon={<LayoutGrid className="w-4 h-4" />}
          label="ספרייה"
          active={sheet === 'library'}
          onClick={() => open('library')}
        />
      </nav>

      {/* Sheet */}
      <AnimatePresence>
        {sheet && (
          <>
            <motion.div
              key="sheet-backdrop"
              className="lg:hidden fixed inset-0 z-40"
              style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              aria-hidden
            />
            <motion.div
              key="sheet-body"
              role="dialog"
              aria-modal="true"
              className="lg:hidden fixed inset-x-0 bottom-0 z-40 rounded-t-3xl overflow-hidden flex flex-col"
              style={{
                backgroundColor: 'var(--bg-primary)',
                borderTop: '1px solid var(--border-subtle)',
                maxHeight: '78vh',
                boxShadow: 'var(--shadow-lg)',
                paddingBottom: 'env(safe-area-inset-bottom)',
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              {/* Grab handle + close */}
              <div
                className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div
                  className="w-10 h-1 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-1.5"
                  style={{ backgroundColor: 'var(--border-default)' }}
                  aria-hidden
                />
                <h2
                  className="text-sm font-bold mt-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {sheet === 'edit'
                    ? 'עריכת מודל · Edit'
                    : sheet === 'personalize'
                    ? 'התאמה אישית · Personalize'
                    : 'הספרייה שלי · Library'}
                </h2>
                <button
                  onClick={close}
                  aria-label="סגירה"
                  className="mt-2 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sheet content */}
              <div
                className="flex-1 overflow-y-auto p-3"
                style={{ scrollbarWidth: 'thin' }}
              >
                {sheet === 'edit' && <EditPanel />}
                {sheet === 'personalize' && <PersonalizePanel />}
                {sheet === 'library' && <LibraryGrid />}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function Tab({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors"
      style={{
        color: active ? 'var(--accent)' : 'var(--text-secondary)',
        backgroundColor: active ? 'var(--accent-subtle)' : 'transparent',
      }}
      aria-pressed={active}
    >
      {icon}
      <span className="text-[11px] font-semibold">{label}</span>
    </button>
  );
}
