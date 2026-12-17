'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Type, Image as ImageIcon, Palette, Upload, X, Check } from 'lucide-react';
import { usePersonalizeStore } from '@/lib/store/personalize';
import {
  MODEL_PARTS,
  ENGRAVING_FONTS,
  ENGRAVING_POSITIONS,
  COLORS,
  PERSONALIZE_PRICES,
} from '@/lib/mock/personalize';

export function PersonalizePanel() {
  const state = usePersonalizeStore();
  const [openSection, setOpenSection] = useState<'multicolor' | 'engraving' | 'logo' | null>(null);

  const toggleSection = (section: 'multicolor' | 'engraving' | 'logo') => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <motion.div
      className="rounded-2xl border overflow-hidden"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="p-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' }}
          >
            ✨
          </div>
          <div>
            <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              התאמה אישית · Personalize
            </h3>
            <p className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>
              הוסיפו צבעים, כתב או לוגו
            </p>
          </div>
        </div>
      </div>

      {/* Multi-color section */}
      <PersonalizeSection
        icon={<Palette className="w-4 h-4" />}
        titleHe="צבעים מרובים"
        titleEn="Multi-color"
        priceAddon={state.multiColorEnabled ? PERSONALIZE_PRICES.multiColor : null}
        enabled={state.multiColorEnabled}
        onToggle={state.toggleMultiColor}
        open={openSection === 'multicolor'}
        onToggleOpen={() => toggleSection('multicolor')}
      >
        <MultiColorEditor />
      </PersonalizeSection>

      {/* Engraving section */}
      <PersonalizeSection
        icon={<Type className="w-4 h-4" />}
        titleHe="חריטה / כתב"
        titleEn="Engraving"
        priceAddon={state.engravingEnabled ? PERSONALIZE_PRICES.engraving : null}
        enabled={state.engravingEnabled}
        onToggle={state.toggleEngraving}
        open={openSection === 'engraving'}
        onToggleOpen={() => toggleSection('engraving')}
      >
        <EngravingEditor />
      </PersonalizeSection>

      {/* Logo section */}
      <PersonalizeSection
        icon={<ImageIcon className="w-4 h-4" />}
        titleHe="לוגו / תמונה"
        titleEn="Logo / Image"
        priceAddon={state.logoEnabled ? PERSONALIZE_PRICES.logo : null}
        enabled={state.logoEnabled}
        onToggle={state.toggleLogo}
        open={openSection === 'logo'}
        onToggleOpen={() => toggleSection('logo')}
        isLast
      >
        <LogoEditor />
      </PersonalizeSection>
    </motion.div>
  );
}

interface SectionProps {
  icon: React.ReactNode;
  titleHe: string;
  titleEn: string;
  priceAddon: number | null;
  enabled: boolean;
  onToggle: () => void;
  open: boolean;
  onToggleOpen: () => void;
  children: React.ReactNode;
  isLast?: boolean;
}

function PersonalizeSection({
  icon, titleHe, titleEn, priceAddon, enabled, onToggle, open, onToggleOpen, children, isLast,
}: SectionProps) {
  return (
    <div className={isLast ? '' : 'border-b'} style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="p-4 flex items-center gap-3">
        {/* Toggle switch */}
        <button
          onClick={onToggle}
          className="relative w-9 h-5 rounded-full flex-shrink-0 transition-colors"
          style={{ backgroundColor: enabled ? 'var(--accent)' : 'var(--bg-tertiary)' }}
        >
          <motion.div
            className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow"
            animate={{ x: enabled ? 18 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>

        {/* Title + chevron */}
        <button
          onClick={() => enabled && onToggleOpen()}
          disabled={!enabled}
          className="flex-1 flex items-center justify-between text-start disabled:cursor-not-allowed"
        >
          <div className="flex items-center gap-2">
            <span style={{ color: enabled ? 'var(--accent)' : 'var(--text-tertiary)' }}>{icon}</span>
            <div>
              <p className="text-sm font-semibold" style={{ color: enabled ? 'var(--text-primary)' : 'var(--text-tertiary)' }}>
                {titleHe}
              </p>
              <p className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>{titleEn}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {priceAddon !== null && (
              <span
                className="text-xs font-mono-nums font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' }}
              >
                +₪{priceAddon}
              </span>
            )}
            {enabled && (open ? <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} /> : <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />)}
          </div>
        </button>
      </div>

      {/* Collapsible content */}
      <AnimatePresence initial={false}>
        {enabled && open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MultiColorEditor() {
  const { partColors, setPartColor } = usePersonalizeStore();

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
        בחרו צבע שונה לכל חלק במודל. הדפסה רב-צבעונית — דורשת מדפסת מיוחדת.
      </p>
      <div className="space-y-2">
        {MODEL_PARTS.map((part) => {
          const selectedColor = partColors[part.key];
          return (
            <div key={part.key} className="flex items-center gap-3">
              <span className="text-lg flex-shrink-0">{part.emoji}</span>
              <span className="text-xs font-medium flex-1 min-w-0" style={{ color: 'var(--text-primary)' }}>
                {part.labelHe}
              </span>
              <div className="flex gap-1 flex-wrap justify-end">
                {COLORS.slice(0, 6).map((c) => {
                  const isSelected = selectedColor === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setPartColor(part.key, c.id)}
                      className="w-5 h-5 rounded-full border transition-all"
                      style={{
                        backgroundColor: c.hex,
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                        boxShadow: isSelected ? '0 0 0 2px var(--bg-secondary), 0 0 0 3px var(--accent)' : 'none',
                        transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="text-[10px] w-full mb-1" style={{ color: 'var(--text-tertiary)' }}>צבעים נוספים:</p>
        {COLORS.slice(6).map((c) => (
          <div
            key={c.id}
            className="w-5 h-5 rounded-full border opacity-50"
            style={{ backgroundColor: c.hex, borderColor: 'var(--border-subtle)' }}
            title={c.name}
          />
        ))}
      </div>
    </div>
  );
}

function EngravingEditor() {
  const {
    engravingText,
    engravingFont,
    engravingPosition,
    engravingStyle,
    setEngravingText,
    setEngravingFont,
    setEngravingPosition,
    setEngravingStyle,
  } = usePersonalizeStore();

  const fontMeta = ENGRAVING_FONTS.find((f) => f.key === engravingFont)!;

  return (
    <div className="space-y-4">
      {/* Text input */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          הטקסט שלכם
        </label>
        <div className="relative">
          <input
            type="text"
            value={engravingText}
            maxLength={30}
            onChange={(e) => setEngravingText(e.target.value)}
            placeholder="לדוגמה: שם, תאריך, מסר"
            className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none"
            style={{
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          />
          <span
            className="absolute bottom-1.5 left-2 text-[10px] font-mono-nums"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {engravingText.length}/30
          </span>
        </div>

        {/* Live preview */}
        {engravingText.trim() && (
          <div
            className="mt-2 rounded-xl p-4 text-center border-2 border-dashed"
            style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent-subtle)' }}
          >
            <p className="text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>תצוגה מקדימה · Preview</p>
            <p
              className="text-xl font-bold"
              style={{
                fontFamily: fontMeta.cssFamily,
                color: 'var(--accent)',
                textShadow: engravingStyle === 'embossed' ? '1px 1px 0 rgba(0,0,0,0.2)' : 'none',
                opacity: engravingStyle === 'engraved' ? 0.7 : 1,
              }}
            >
              {engravingText}
            </p>
          </div>
        )}
      </div>

      {/* Font picker */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          סגנון פונט
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {ENGRAVING_FONTS.map((font) => {
            const isActive = engravingFont === font.key;
            return (
              <button
                key={font.key}
                onClick={() => setEngravingFont(font.key)}
                className="py-2 rounded-xl border text-center transition-all"
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                }}
              >
                <div
                  className="text-base font-bold"
                  style={{
                    fontFamily: font.cssFamily,
                    color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {font.preview}
                </div>
                <div className="text-[9px]" style={{ color: 'var(--text-tertiary)' }}>{font.labelHe}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Position picker */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          מיקום
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {ENGRAVING_POSITIONS.map((pos) => {
            const isActive = engravingPosition === pos.key;
            return (
              <button
                key={pos.key}
                onClick={() => setEngravingPosition(pos.key)}
                className="py-2 rounded-xl border text-center transition-all"
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <div className="text-base">{pos.emoji}</div>
                <div className="text-[9px] font-semibold">{pos.labelHe}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Style picker */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          סוג חריטה
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { key: 'embossed', labelHe: 'בולט', desc: 'מורם החוצה' },
            { key: 'engraved', labelHe: 'חרוט', desc: 'שקוע פנימה' },
          ].map((s) => {
            const isActive = engravingStyle === s.key;
            return (
              <button
                key={s.key}
                onClick={() => setEngravingStyle(s.key as 'embossed' | 'engraved')}
                className="py-2.5 rounded-xl border text-center transition-all"
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                }}
              >
                <div
                  className="text-sm font-bold"
                  style={{ color: isActive ? 'var(--accent)' : 'var(--text-primary)' }}
                >
                  {s.labelHe}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>{s.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LogoEditor() {
  const { logoDataUrl, logoFileName, logoPosition, setLogo, setLogoPosition } = usePersonalizeStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogo(e.target?.result as string, file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      {/* Upload area or preview */}
      {!logoDataUrl ? (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-xl border-2 border-dashed p-6 text-center transition-all hover:bg-[var(--bg-tertiary)]"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <Upload className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--text-tertiary)' }} />
          <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            העלו לוגו / תמונה
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
            PNG, JPG, SVG · עד 5MB
          </p>
        </button>
      ) : (
        <div
          className="rounded-xl p-3 border flex items-center gap-3"
          style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent-subtle)' }}
        >
          <div
            className="w-14 h-14 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoDataUrl} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <Check className="w-3 h-3" style={{ color: 'var(--success)' }} />
              <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {logoFileName ?? 'logo.png'}
              </span>
            </div>
            <button
              onClick={() => inputRef.current?.click()}
              className="text-[10px] underline mt-0.5"
              style={{ color: 'var(--text-tertiary)' }}
            >
              שנה תמונה
            </button>
          </div>
          <button
            onClick={() => setLogo(null, null)}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/50"
          >
            <X className="w-4 h-4" style={{ color: 'var(--error)' }} />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {/* Position */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          מיקום הלוגו
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {ENGRAVING_POSITIONS.map((pos) => {
            const isActive = logoPosition === pos.key;
            return (
              <button
                key={pos.key}
                onClick={() => setLogoPosition(pos.key)}
                className="py-2 rounded-xl border text-center transition-all"
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--bg-primary)',
                }}
              >
                <div className="text-base">{pos.emoji}</div>
                <div className="text-[9px] font-semibold" style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}>
                  {pos.labelHe}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl p-3 text-[10px] leading-relaxed" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}>
        💡 לוגו ייחקק על המודל בצבע שונה מהבסיס. עובד הכי טוב עם דמויות פשוטות וניגודיות גבוהה.
      </div>
    </div>
  );
}
