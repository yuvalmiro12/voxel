'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Wand2, RotateCcw, Sparkles } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { useEditingStore } from '@/lib/store/editing';
import { api } from '@/lib/api';
import { STYLES, DETAIL_LEVELS, POSES } from '@/lib/mock/styles';
import { cn } from '@/lib/utils';

export function EditPanel() {
  const setRegenerating = useStudioStore((s) => s.setRegenerating);
  const setModel = useStudioStore((s) => s.setModel);
  const imageFile = useStudioStore((s) => s.imageFile);

  const {
    style,
    detail,
    pose,
    magicBrushPrompt,
    isDirty,
    regenCount,
    setStyle,
    setDetail,
    setPose,
    setMagicBrushPrompt,
    markClean,
    incrementRegen,
  } = useEditingStore();

  const [magicBrushOpen, setMagicBrushOpen] = useState(false);

  const handleRegenerate = async () => {
    setRegenerating();
    incrementRegen();
    markClean();
    try {
      const newModel = await api.regenerateModel({
        baseImageFile: imageFile,
        style,
        detail,
        pose,
        magicBrushPrompt: magicBrushPrompt.trim() || undefined,
      });
      setModel(newModel);
      setMagicBrushPrompt('');
    } catch {
      // ignore for mock
    }
  };

  return (
    <motion.div
      className="rounded-2xl border overflow-hidden"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="p-5 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' }}
            >
              <Wand2 className="w-3.5 h-3.5" />
            </div>
            <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              עריכת מודל · Edit
            </h3>
          </div>
          {regenCount > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
            >
              v{regenCount + 1}
            </span>
          )}
        </div>

        {/* Style picker */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
            🎨 סגנון · Style
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {STYLES.map((s) => {
              const isActive = style === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setStyle(s.key)}
                  className="relative flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl border transition-all duration-200"
                  style={{
                    borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                  }}
                >
                  <span className="text-xl">{s.emoji}</span>
                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}
                  >
                    {s.labelHe}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail level */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
            🔻 פירוט · Detail
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {DETAIL_LEVELS.map((d) => {
              const isActive = detail === d.key;
              return (
                <button
                  key={d.key}
                  onClick={() => setDetail(d.key)}
                  className="py-2 rounded-xl text-center border transition-all duration-200"
                  style={{
                    borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  <div className="text-xs font-bold">{d.labelHe}</div>
                  <div className="text-[10px] opacity-70 font-mono-nums">{d.faces}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pose chips */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
            🔄 תנוחה · Pose
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {POSES.map((p) => {
              const isActive = pose === p.key;
              return (
                <button
                  key={p.key}
                  onClick={() => setPose(p.key)}
                  className="flex flex-col items-center gap-0.5 py-2 rounded-xl border transition-all duration-200"
                  style={{
                    borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                  }}
                >
                  <span className="text-base">{p.emoji}</span>
                  <span
                    className="text-[10px] font-semibold leading-tight"
                    style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}
                  >
                    {p.labelHe}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Magic Brush - collapsible */}
        <div>
          <button
            onClick={() => setMagicBrushOpen(!magicBrushOpen)}
            className="flex items-center justify-between w-full text-xs font-semibold uppercase tracking-wide transition-colors"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              ✨ Magic Brush
            </span>
            {magicBrushOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <AnimatePresence initial={false}>
            {magicBrushOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div className="mt-3 space-y-2">
                  <div className="relative">
                    <textarea
                      value={magicBrushPrompt}
                      onChange={(e) => setMagicBrushPrompt(e.target.value)}
                      placeholder="לדוגמה: תקן את הראש, הוסף עיניים, צבע בכחול..."
                      rows={3}
                      maxLength={200}
                      className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none transition-colors resize-none"
                      style={{
                        backgroundColor: 'var(--bg-primary)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <span
                      className="absolute bottom-2 left-2 text-[10px] font-mono-nums"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {magicBrushPrompt.length}/200
                    </span>
                  </div>
                  <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
                    תארו במילים מה לתקן באזור ספציפי במודל. ה-AI ינסה לערוך לפי הבקשה ביצירה הבאה.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Regenerate button */}
        <button
          onClick={handleRegenerate}
          disabled={!isDirty}
          className={cn(
            'w-full py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2',
            isDirty
              ? 'text-white hover:scale-[1.02] active:scale-[0.98]'
              : 'cursor-not-allowed'
          )}
          style={{
            backgroundColor: isDirty ? 'var(--accent)' : 'var(--bg-tertiary)',
            color: isDirty ? 'white' : 'var(--text-tertiary)',
            boxShadow: isDirty ? '0 4px 16px rgba(255,107,53,0.3)' : 'none',
          }}
        >
          {isDirty ? (
            <>
              <RotateCcw className="w-4 h-4" />
              <span>צרו מחדש · Regenerate</span>
            </>
          ) : (
            <>
              <span>✓ שינויים נשמרו</span>
            </>
          )}
        </button>

        {/* Hint */}
        <p className="text-[10px] text-center" style={{ color: 'var(--text-tertiary)' }}>
          🤖 כל יצירה מחדש לוקחת כ-10 שניות
        </p>
      </div>
    </motion.div>
  );
}
