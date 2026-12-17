'use client';
import { Header } from '@/components/layout/Header';
import { useLibraryStore } from '@/lib/store/library';
import { useStudioStore } from '@/lib/store/studio';
import { Trash2, Eye, Calendar, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function LibraryPage() {
  const [mounted, setMounted] = useState(false);
  const models = useLibraryStore((s) => s.models);
  const removeModel = useLibraryStore((s) => s.removeModel);
  const loadFromLibrary = useStudioStore((s) => s.loadFromLibrary);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <>
        <Header />
        <main className="min-h-screen pt-16" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="h-12 w-48 rounded-lg animate-shimmer" />
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="mb-10">
            <h1
              className="text-4xl font-bold tracking-tight mb-2"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
            >
              הספרייה שלי · My Library
            </h1>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              {models.length === 0
                ? 'עדיין לא יצרתם מודלים. צרו אחד עכשיו!'
                : `${models.length} מודלים שיצרתם · ${models.length} models created`}
            </p>
          </div>

          {models.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {models.map((m, idx) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  className="group relative rounded-2xl overflow-hidden border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-secondary)',
                  }}
                >
                  <div className="aspect-square">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.thumbnailUrl}
                      alt={m.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="p-3">
                    <p
                      className="font-semibold text-sm truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {m.name}
                    </p>
                    <div
                      className="flex items-center gap-1 mt-1 text-xs"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(m.createdAt).toLocaleDateString('he-IL')}</span>
                    </div>
                    {m.style && m.style !== 'realistic' && (
                      <div className="mt-2 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                        <span
                          className="text-[10px] font-medium"
                          style={{ color: 'var(--accent)' }}
                        >
                          {m.style}
                        </span>
                      </div>
                    )}
                  </div>
                  {/* Hover actions */}
                  <div
                    className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, transparent 100%)',
                    }}
                  >
                    <button
                      onClick={() => {
                        loadFromLibrary(
                          { id: m.id, url: m.modelUrl, name: m.name, volume_cm3: m.volume_cm3 ?? 20, weight_g: m.weight_g ?? 30, print_time_hours: m.print_time_hours ?? 4 },
                          m.thumbnailUrl,
                        );
                        router.push('/studio');
                      }}
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'var(--accent)', color: 'white' }}
                      title="פתח בסטודיו · Open in studio"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeModel(m.id)}
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(220,38,38,0.9)', color: 'white' }}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function EmptyState() {
  return (
    <div
      className="text-center py-20 rounded-3xl border-2 border-dashed"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="text-6xl mb-4">🎨</div>
      <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
        עדיין אין מודלים
      </h2>
      <p className="text-base mb-6" style={{ color: 'var(--text-secondary)' }}>
        כל מודל שתיצרו בסטודיו יישמר כאן אוטומטית
      </p>
      <a
        href="/studio"
        className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white transition-all hover:scale-[1.02]"
        style={{ backgroundColor: 'var(--accent)' }}
      >
        צרו את המודל הראשון שלכם →
      </a>
    </div>
  );
}
