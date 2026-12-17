'use client';
import { useState } from 'react';
import { Wand2, Palette } from 'lucide-react';
import { EditPanel } from './EditPanel';
import { PersonalizePanel } from './PersonalizePanel';

type Tab = 'edit' | 'personalize';

/**
 * Left tools panel — Tripo-inspired tab switcher for creation tools.
 * Tabs let users focus on one tool at a time without nested headers.
 */
export function StudioToolsPanel() {
  const [tab, setTab] = useState<Tab>('edit');

  return (
    <aside
      className="hidden lg:flex flex-col border-e"
      style={{
        width: 340,
        flexShrink: 0,
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Creation tools"
    >
      {/* Tab strip */}
      <div
        role="tablist"
        className="flex items-center gap-1 px-3 pt-3 pb-2 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <TabButton
          isActive={tab === 'edit'}
          onClick={() => setTab('edit')}
          icon={<Wand2 className="w-3.5 h-3.5" />}
          label="עריכה · Edit"
        />
        <TabButton
          isActive={tab === 'personalize'}
          onClick={() => setTab('personalize')}
          icon={<Palette className="w-3.5 h-3.5" />}
          label="התאמה · Personalize"
        />
      </div>

      {/* Active tab body */}
      <div
        className="flex-1 overflow-y-auto p-3"
        style={{ scrollbarWidth: 'thin' }}
        role="tabpanel"
      >
        {tab === 'edit' ? <EditPanel /> : <PersonalizePanel />}
      </div>
    </aside>
  );
}

function TabButton({
  isActive,
  onClick,
  icon,
  label,
}: {
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
      style={{
        backgroundColor: isActive ? 'var(--accent-subtle)' : 'transparent',
        color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
      }}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
