'use client';
import { useCallback, useState } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import { Upload, ImageIcon, AlertCircle } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { useEditingStore } from '@/lib/store/editing';
import { usePersonalizeStore } from '@/lib/store/personalize';
import { api } from '@/lib/api';
import { toast } from '@/lib/store/toast';

const EXAMPLE_IMAGES = [
  { label: 'כלב חמוד', emoji: '🐕', src: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop' },
  { label: 'חתול שמנמן', emoji: '🐈', src: 'https://plus.unsplash.com/premium_photo-1667030474693-6d0632f97029?w=400&h=400&fit=crop' },
  { label: 'מכונית ספורט', emoji: '🚗', src: 'https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?w=400&h=400&fit=crop' },
  { label: "מצלמה וינטאג'", emoji: '📷', src: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop' },
];

export function UploadZone() {
  const { setImage, setGenerating, setModel, setError, state, error } = useStudioStore();
  const [localError, setLocalError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setLocalError(null);
    useEditingStore.getState().resetEdits();
    usePersonalizeStore.getState().reset();
    const previewUrl = URL.createObjectURL(file);
    setImage(file, previewUrl);
    await new Promise(r => setTimeout(r, 800));
    setGenerating();
    toast.info('מעלה תמונה...', 'יוצר מודל תלת-מימדי באמצעות AI');
    try {
      const model = await api.generate(file);
      setModel(model);
    } catch {
      setError('שגיאה ביצירת המודל - Generation failed');
    }
  }, [setImage, setGenerating, setModel, setError]);

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
    if (rejectedFiles.length > 0) {
      const err = rejectedFiles[0].errors[0];
      if (err.code === 'file-too-large') setLocalError('הקובץ גדול מדי - File too large (max 10MB)');
      else if (err.code === 'file-invalid-type') setLocalError('סוג קובץ לא נתמך - Unsupported file type');
      else setLocalError('שגיאה בהעלאה - Upload error');
      return;
    }
    if (acceptedFiles.length > 0) {
      await processFile(acceptedFiles[0]);
    }
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.heic', '.webp'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  const handleExampleClick = async (src: string) => {
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const file = new File([blob], 'example.jpg', { type: 'image/jpeg' });
      await processFile(file);
    } catch {
      const file = new File([], 'example.jpg', { type: 'image/jpeg' });
      await processFile(file);
    }
  };

  const displayError = localError || (state === 'error' ? error : null);

  return (
    <div className="space-y-8">
      {/* Main drop zone */}
      <div
        {...getRootProps()}
        className="relative rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-300 p-12 text-center group"
        style={{
          borderColor: isDragActive ? 'var(--accent)' : 'var(--border-default)',
          backgroundColor: isDragActive ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
          transform: isDragActive ? 'scale(1.01)' : 'scale(1)',
        }}
      >
        <input {...getInputProps()} />

        {/* Icon */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-all duration-300"
          style={{
            backgroundColor: isDragActive ? 'var(--accent)' : 'var(--bg-tertiary)',
            color: isDragActive ? 'white' : 'var(--text-tertiary)',
          }}
        >
          {isDragActive ? (
            <Upload className="w-8 h-8" />
          ) : (
            <ImageIcon className="w-8 h-8" />
          )}
        </div>

        {isDragActive ? (
          <p className="text-xl font-semibold" style={{ color: 'var(--accent)' }}>
            שחררו כאן · Drop it here!
          </p>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              העלו תמונה · Upload a photo
            </h2>
            <p className="text-base mb-1" style={{ color: 'var(--text-secondary)' }}>
              גררו תמונה לכאן או לחצו לבחירה
            </p>
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
              Drag & drop or click to choose · JPG, PNG, HEIC up to 10MB
            </p>
          </>
        )}

        {/* Tips row */}
        {!isDragActive && (
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            {['רקע נקי · Clean background', 'אובייקט יחיד · Single object', 'תאורה טובה · Good lighting'].map(tip => (
              <span
                key={tip}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
              >
                ✓ {tip}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {displayError && (
        <div
          className="flex items-center gap-3 p-4 rounded-2xl"
          style={{ backgroundColor: 'rgba(220, 38, 38, 0.08)', color: 'var(--error)' }}
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{displayError}</p>
        </div>
      )}

      {/* Example images */}
      <div>
        <p className="text-sm font-medium mb-4 text-center" style={{ color: 'var(--text-tertiary)' }}>
          לא בטוחים? נסו אחת מהדוגמאות · Not sure? Try one of these
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {EXAMPLE_IMAGES.map((ex) => (
            <button
              key={ex.src}
              onClick={() => handleExampleClick(ex.src)}
              className="group relative rounded-2xl overflow-hidden aspect-square border transition-all duration-200 hover:scale-[1.03] hover:shadow-lg"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ex.src} alt={ex.label} className="w-full h-full object-cover" />
              <div
                className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
              >
                <span className="text-2xl mb-1">{ex.emoji}</span>
                <span className="text-white text-xs font-medium">{ex.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
