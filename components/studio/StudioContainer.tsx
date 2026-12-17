'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { useLibraryStore } from '@/lib/store/library';
import { useEditingStore } from '@/lib/store/editing';
import { toast } from '@/lib/store/toast';
import { UploadZone } from './UploadZone';
import { GenerationProgress } from './GenerationProgress';
import { ModelViewer3D as ModelViewer } from './ModelViewer3D';
import { StudioLeftRail } from './StudioLeftRail';
import { StudioToolsPanel } from './StudioToolsPanel';
import { StudioLibraryPanel } from './StudioLibraryPanel';
import { StudioMobileBar } from './StudioMobileBar';
import { OrderDrawer } from './OrderDrawer';

const TRANSITION = { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const };

function blobUrlToThumbnail(blobUrl: string, size = 256): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => resolve(blobUrl); // fallback: keep original
    img.src = blobUrl;
  });
}

export function StudioContainer() {
  const state = useStudioStore((s) => s.state);
  const imagePreviewUrl = useStudioStore((s) => s.imagePreviewUrl);
  const model = useStudioStore((s) => s.model);
  const reset = useStudioStore((s) => s.reset);
  const addModelToLibrary = useLibraryStore((s) => s.addModel);
  const editStyle = useEditingStore((s) => s.style);
  const editDetail = useEditingStore((s) => s.detail);
  const editPose = useEditingStore((s) => s.pose);

  const [orderOpen, setOrderOpen] = useState(false);

  // When a new model becomes ready, save it to the library + toast (once)
  useEffect(() => {
    if (state === 'ready' && model && imagePreviewUrl) {
      const existing = useLibraryStore
        .getState()
        .models.find((m) => m.modelUrl === model.url && m.createdAt > Date.now() - 30000);
      if (!existing) {
        // Convert blob URL → small base64 thumbnail so it persists across refreshes
        blobUrlToThumbnail(imagePreviewUrl).then((thumbnailUrl) => {
          addModelToLibrary({
            modelUrl: model.url,
            name: model.name,
            thumbnailUrl,
            style: editStyle,
            detail: editDetail,
            pose: editPose,
            volume_cm3: model.volume_cm3,
            weight_g: model.weight_g,
            print_time_hours: model.print_time_hours,
          });
        });
        toast.success('המודל מוכן!', 'עכשיו אפשר לערוך, להוריד או להדפיס');
      }
    }
  }, [state, model, imagePreviewUrl, addModelToLibrary, editStyle, editDetail, editPose]);

  return (
    <AnimatePresence mode="wait">
      {(state === 'idle' || state === 'uploading' || state === 'error') && (
        <motion.div
          key="upload"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={TRANSITION}
          className="max-w-4xl mx-auto px-6 py-12"
        >
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...TRANSITION, delay: 0.1 }}
          >
            <h1
              className="text-4xl font-bold tracking-tight mb-3"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
            >
              הסטודיו שלי · My Studio
            </h1>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              העלו תמונה וה-AI שלנו יהפוך אותה למודל תלת-מימדי · Upload a photo and our AI will turn it into a 3D model
            </p>
          </motion.div>
          <UploadZone />
        </motion.div>
      )}

      {state === 'generating' && (
        <motion.div
          key="generating"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={TRANSITION}
          className="max-w-4xl mx-auto px-6 py-12"
        >
          <GenerationProgress imagePreviewUrl={imagePreviewUrl!} />
        </motion.div>
      )}

      {state === 'ready' && (
        <motion.div
          key="ready"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...TRANSITION, duration: 0.5 }}
        >
          {/* Studio workspace: rail · tools · canvas · library
              Height fills viewport below the global 64px header. */}
          <div
            className="flex w-full pb-14 lg:pb-0"
            style={{
              height: 'calc(100vh - 64px)',
              backgroundColor: 'var(--bg-primary)',
            }}
          >
            <StudioLeftRail onNew={reset} />
            <StudioToolsPanel />

            {/* CENTER — 3D canvas */}
            <main className="flex-1 relative min-w-0 flex flex-col">
              <StudioSubHeader
                imagePreviewUrl={imagePreviewUrl}
                modelName={model?.name}
                onReset={reset}
                onOrder={() => setOrderOpen(true)}
              />

              <div className="flex-1 relative p-3 min-h-0">
                <div
                  className="absolute inset-3 rounded-2xl overflow-hidden"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {model && (
                    <div className="absolute inset-0">
                      <ModelViewer src={model.url} />
                    </div>
                  )}
                </div>

                {/* Floating Order CTA — mobile/tablet (desktop has it in subheader).
                    Positioned above the mobile bottom bar (≈56px tall). */}
                <button
                  onClick={() => setOrderOpen(true)}
                  className="lg:hidden fixed bottom-[72px] end-4 z-30 inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
                  style={{
                    backgroundColor: 'var(--accent)',
                    boxShadow: '0 10px 28px var(--accent-ring)',
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                  הזמינו הדפסה
                </button>
              </div>
            </main>

            <StudioLibraryPanel />
          </div>

          {/* Mobile/tablet (<lg): bottom tab bar with Edit / Personalize / Library */}
          <StudioMobileBar />

          <OrderDrawer open={orderOpen} onClose={() => setOrderOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Slim subheader above the canvas — shows current project (original photo
 * thumb + name) and the primary sales CTA on the inline-end side.
 */
function StudioSubHeader({
  imagePreviewUrl,
  modelName,
  onReset,
  onOrder,
}: {
  imagePreviewUrl: string | null | undefined;
  modelName: string | undefined;
  onReset: () => void;
  onOrder: () => void;
}) {
  return (
    <div
      className="flex items-center justify-between gap-3 px-4 lg:px-5 py-2.5 border-b"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        {imagePreviewUrl && (
          <div
            className="w-9 h-9 rounded-lg overflow-hidden border flex-shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreviewUrl}
              alt="Original"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="min-w-0">
          <div
            className="text-sm font-semibold tracking-tight truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {modelName || 'מודל ללא שם'}
          </div>
          <button
            onClick={onReset}
            className="text-[11px] underline underline-offset-2 transition-opacity hover:opacity-70"
            style={{ color: 'var(--text-tertiary)' }}
          >
            ↻ העלו תמונה אחרת
          </button>
        </div>
      </div>

      {/* Desktop CTA */}
      <button
        onClick={onOrder}
        className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--accent)',
          boxShadow: '0 4px 14px var(--accent-ring)',
        }}
      >
        <ShoppingBag className="w-4 h-4" />
        הזמינו הדפסה · Order
      </button>
    </div>
  );
}
