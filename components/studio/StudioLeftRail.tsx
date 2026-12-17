'use client';
import { Plus, Layers, Download } from 'lucide-react';

interface StudioLeftRailProps {
  onNew: () => void;
  onScrollToTools?: () => void;
  onScrollToLibrary?: () => void;
}

/**
 * Slim left icon rail — primary action is "New" (start a new project).
 * Tripo-style chrome: narrow column with grouped icons + tooltips.
 */
export function StudioLeftRail({
  onNew,
  onScrollToTools,
  onScrollToLibrary,
}: StudioLeftRailProps) {
  return (
    <aside
      className="hidden lg:flex flex-col items-center gap-2 py-4 border-e"
      style={{
        width: 64,
        flexShrink: 0,
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Studio tools"
    >
      <RailButton primary label="פרויקט חדש · New" onClick={onNew}>
        <Plus className="w-5 h-5" />
      </RailButton>

      <Divider />

      <RailButton label="כלים · Tools" onClick={onScrollToTools}>
        <Layers className="w-4 h-4" />
      </RailButton>
      <RailButton label="הספרייה שלי · Library" onClick={onScrollToLibrary}>
        <Download className="w-4 h-4" />
      </RailButton>
    </aside>
  );
}

function Divider() {
  return (
    <div
      className="w-6 h-px my-1"
      style={{ backgroundColor: 'var(--border-subtle)' }}
      aria-hidden
    />
  );
}

function RailButton({
  children,
  label,
  onClick,
  primary,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="w-11 h-11 rounded-xl flex items-center justify-center transition-all hover:scale-[1.05]"
      style={
        primary
          ? {
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-foreground)',
              boxShadow: 'var(--shadow-sm)',
            }
          : {
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
            }
      }
      onMouseEnter={(e) => {
        if (!primary) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
      }}
      onMouseLeave={(e) => {
        if (!primary) e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {children}
    </button>
  );
}
