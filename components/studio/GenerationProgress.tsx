'use client';
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStudioStore } from '@/lib/store/studio';

const STEPS = [
  { labelHe: 'מזהה אובייקט', labelEn: 'Detecting object', durationMs: 4000 },
  { labelHe: 'מעריך עומק', labelEn: 'Estimating depth', durationMs: 5000 },
  { labelHe: 'בונה רשת תלת-מימדית', labelEn: 'Building 3D mesh', durationMs: 8000 },
  { labelHe: 'מוסיף טקסטורות', labelEn: 'Adding textures', durationMs: 6000 },
];
// Total fake steps: ~23s. Real API takes ~15-30s.
// After steps complete we show a slow-breathing bar until the model arrives.

export function GenerationProgress({ imagePreviewUrl }: { imagePreviewUrl: string }) {
  const setGenerationStep = useStudioStore((s) => s.setGenerationStep);
  const [currentStep, setCurrentStep] = useState(0);
  const [subProgress, setSubProgress] = useState(0);
  const [waiting, setWaiting] = useState(false); // all fake steps done, API not yet back
  const [waitPulse, setWaitPulse] = useState(0);

  useEffect(() => {
    let stepIdx = 0;
    let cancelled = false;

    const advanceStep = () => {
      if (cancelled) return;
      if (stepIdx >= STEPS.length) {
        setWaiting(true);
        return;
      }
      setCurrentStep(stepIdx);
      setGenerationStep(stepIdx);
      setSubProgress(0);

      const start = Date.now();
      const duration = STEPS[stepIdx].durationMs;
      const interval = setInterval(() => {
        if (cancelled) { clearInterval(interval); return; }
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        setSubProgress(progress);
        if (progress >= 1) {
          clearInterval(interval);
          stepIdx++;
          setTimeout(advanceStep, 100);
        }
      }, 50);
    };

    advanceStep();
    return () => { cancelled = true; };
  }, [setGenerationStep]);

  // Slow-breathing progress for "waiting" phase (97→99%, never reaches 100)
  useEffect(() => {
    if (!waiting) return;
    let v = 0;
    const id = setInterval(() => { v = (v + 0.4) % 100; setWaitPulse(v); }, 80);
    return () => clearInterval(id);
  }, [waiting]);

  const stepsProgress = (currentStep / STEPS.length) + (subProgress / STEPS.length);
  // Cap steps at 97% — the last 3% is filled only when the API returns (component unmounts)
  const overallProgress = waiting
    ? 0.97 + 0.02 * Math.sin(waitPulse * 0.063)
    : Math.min(stepsProgress, 0.97);

  return (
    <div className="flex flex-col md:flex-row gap-10 items-center min-h-[60vh]">
      {/* Left: image preview */}
      <div className="flex-shrink-0">
        <div
          className="w-48 h-48 rounded-2xl overflow-hidden border"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagePreviewUrl} alt="Uploaded" className="w-full h-full object-cover" />
        </div>
        <p className="text-xs text-center mt-2" style={{ color: 'var(--text-tertiary)' }}>
          תמונתכם · Your image
        </p>
      </div>

      {/* Right: steps */}
      <div className="flex-1 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          יוצר מודל תלת-מימדי...
        </h2>
        <p className="text-base mb-8" style={{ color: 'var(--text-secondary)' }}>
          Creating your 3D model...
        </p>

        {/* Overall progress bar */}
        <div className="h-1.5 rounded-full mb-8 overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.round(overallProgress * 100)}%`,
              backgroundColor: 'var(--accent)',
              transition: 'width 0.3s ease-out',
            }}
          />
        </div>

        {/* Steps list */}
        <div className="space-y-4">
          {STEPS.map((step, idx) => {
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;
            const isPending = idx > currentStep;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-4"
              >
                {/* Icon */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500"
                  style={{
                    backgroundColor: isDone
                      ? 'var(--success)'
                      : isCurrent
                      ? 'var(--accent)'
                      : 'var(--bg-tertiary)',
                    color: isDone || isCurrent ? 'white' : 'var(--text-tertiary)',
                  }}
                >
                  {isDone ? (
                    <Check className="w-4 h-4" />
                  ) : isCurrent ? (
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-xs font-bold">{idx + 1}</span>
                  )}
                </div>

                {/* Label */}
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-semibold"
                    style={{
                      color: isPending ? 'var(--text-tertiary)' : 'var(--text-primary)',
                    }}
                  >
                    {step.labelHe}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {step.labelEn}
                  </p>
                </div>

                {/* Status */}
                <span
                  className="text-xs font-medium flex-shrink-0"
                  style={{
                    color: isDone ? 'var(--success)' : isCurrent ? 'var(--accent)' : 'var(--text-tertiary)',
                  }}
                >
                  {isDone ? '✓ done' : isCurrent ? 'בתהליך...' : 'ממתין'}
                </span>
              </motion.div>
            );
          })}
        </div>

        {waiting && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6 flex items-center gap-3"
          >
            <div
              className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin flex-shrink-0"
              style={{ borderColor: 'var(--accent)' }}
            />
            <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
              ה-AI מסיים... מיד מוכן · AI finishing up...
            </p>
          </motion.div>
        )}
        {!waiting && currentStep >= STEPS.length - 1 && subProgress > 0.7 && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6 text-sm font-medium animate-pulse"
            style={{ color: 'var(--accent)' }}
          >
            כמעט מוכן... Almost done...
          </motion.p>
        )}
      </div>
    </div>
  );
}
