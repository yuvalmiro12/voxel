'use client';
import { useLibraryStore } from '@/lib/store/library';
import { useStudioStore } from '@/lib/store/studio';
import { ImageIcon, Trash2 } from 'lucide-react';

/**
 * Right panel — Tripo-style "Assets" view.
 * Desktop sidebar (≥xl). For mobile/tablet, use <LibraryGrid /> directly
 * inside a bottom sheet.
 */
export function StudioLibraryPanel() {
  return (
    <aside
      className="hidden xl:flex flex-col border-s"
      style={{
        width: 300,
        flexShrink: 0,
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Your library"
    >
      <LibraryHeader />
      <div
        className="flex-1 overflow-y-auto p-3"
        style={{ scrollbarWidth: 'thin' }}
      >
        <LibraryGrid />
      </div>
    </aside>
  );
}

/** Header strip, exported separately so mobile sheets can show a title. */
export function LibraryHeader() {
  const count = useLibraryStore((s) => s.models.length);
  return (
    <div
      className="px-5 py-3.5 border-b flex items-center justify-between"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div>
        <h2
          className="text-sm font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          הספרייה שלי · Assets
        </h2>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
          {count} מודלים · {count} models
        </p>
      </div>
    </div>
  );
}

/** Just the thumbnail grid — works at any width. */
export function LibraryGrid() {
  const models = useLibraryStore((s) => s.models);
  const removeModel = useLibraryStore((s) => s.removeModel);
  const setModel = useStudioStore((s) => s.setModel);
  const currentModel = useStudioStore((s) => s.model);

  if (models.length === 0) return <EmptyState />;

  const handleSelect = (m: (typeof models)[number]) => {
    setModel({
      id: m.id,
      url: m.modelUrl,
      name: m.name,
      volume_cm3: m.volume_cm3 ?? 0,
      weight_g: m.weight_g ?? 0,
      print_time_hours: m.print_time_hours ?? 0,
    });
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-2">
      {models.map((m) => {
        const isActive = currentModel?.url === m.modelUrl;
        return (
          <button
            key={m.id}
            onClick={() => handleSelect(m)}
            className="group relative aspect-square rounded-xl overflow-hidden border transition-all hover:scale-[1.02]"
            style={{
              borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
              boxShadow: isActive ? '0 0 0 2px var(--accent-ring)' : 'none',
              backgroundColor: 'var(--bg-tertiary)',
            }}
            title={m.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.thumbnailUrl}
              alt={m.name}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2"
              style={{
                background:
                  'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)',
              }}
            >
              <span className="text-[10px] text-white font-semibold truncate w-full text-start">
                {m.name}
              </span>
            </div>
            <span
              role="button"
              aria-label="Remove"
              onClick={(e) => {
                e.stopPropagation();
                removeModel(m.id);
              }}
              className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              style={{
                backgroundColor: 'rgba(0,0,0,0.65)',
                color: 'white',
              }}
            >
              <Trash2 className="w-3 h-3" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

function EmptyState() {
  return (
    <div
      className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-6 py-10 rounded-xl border border-dashed"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-tertiary)' }}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
      >
        <ImageIcon className="w-5 h-5" />
      </div>
      <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
        עדיין אין מודלים
      </p>
      <p className="text-[11px] mt-1 leading-relaxed">
        כל מודל שתייצרו יישמר כאן אוטומטית.
      </p>
    </div>
  );
}
