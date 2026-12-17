'use client';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { MATERIALS, COLORS, SIZE_PRESETS, INFILL_OPTIONS, MaterialKey } from '@/lib/mock/materials';
import { cn } from '@/lib/utils';
import { DownloadFormatPicker } from './DownloadFormatPicker';

export function OptionsPanel() {
  const { options, updateOptions } = useStudioStore();
  const [infillOpen, setInfillOpen] = useState(false);

  if (options.deliveryMode === 'download_once') {
    return <DownloadFormatPicker context="download_once" />;
  }
  if (options.deliveryMode === 'subscription') {
    return <DownloadFormatPicker context="subscription" />;
  }

  return (
    <div
      className="rounded-2xl border p-5 space-y-6"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
    >
      <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
        אפשרויות הדפסה · Print Options
      </h3>

      {/* Size */}
      <SizeSelector
        selected={options.sizePreset}
        scale={options.size_scale}
        onSelect={(preset, scale) => updateOptions({ sizePreset: preset as 'small' | 'medium' | 'large' | 'custom', size_scale: scale })}
      />

      <Divider />

      {/* Material */}
      <MaterialSelector
        selected={options.material}
        onSelect={(mat) => updateOptions({ material: mat })}
      />

      <Divider />

      {/* Color */}
      <ColorSelector
        selected={options.color}
        onSelect={(color) => updateOptions({ color })}
      />

      {/* Infill (advanced, collapsible) */}
      <div>
        <button
          className="flex items-center gap-2 text-sm font-medium w-full"
          style={{ color: 'var(--text-tertiary)' }}
          onClick={() => setInfillOpen(!infillOpen)}
        >
          <span>מתקדם · Advanced</span>
          {infillOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {infillOpen && (
          <div className="mt-4">
            <InfillSelector
              selected={options.infill}
              onSelect={(infill) => updateOptions({ infill })}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Divider() {
  return <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }} />;
}

function SizeSelector({
  selected,
  scale,
  onSelect,
}: {
  selected: string;
  scale: number;
  onSelect: (preset: string, scale: number) => void;
}) {
  const dims = useStudioStore((s) => s.realDims);
  const heightCm = scale * 10;
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        גודל · Size
      </label>
      <div className="grid grid-cols-3 gap-2">
        {SIZE_PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => onSelect(p.key, p.scale)}
            className={cn(
              'py-3 rounded-xl text-sm font-medium border transition-all duration-200',
              selected === p.key ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-default)]'
            )}
            style={{
              backgroundColor: selected === p.key ? 'var(--accent-subtle)' : 'var(--bg-primary)',
              color: selected === p.key ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            <div className="font-semibold">{p.label}</div>
            <div className="text-xs opacity-70">{p.cm}</div>
          </button>
        ))}
      </div>
      {/* Custom size slider */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs" style={{ color: 'var(--text-tertiary)' }}>
          <span>מותאם אישית · Custom</span>
          <span className="font-mono-nums">{Math.round(scale * 10)}cm</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="2.5"
          step="0.1"
          value={scale}
          onChange={(e) => onSelect('custom', parseFloat(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: 'var(--accent)' }}
        />
      </div>
      {/* Real physical dimensions, from the actual mesh proportions */}
      {dims && dims.y > 0 && (
        <div
          className="rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2"
          style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)' }}
        >
          <span>📏</span>
          <span className="font-mono-nums">
            {((dims.x / dims.y) * heightCm).toFixed(1)} × {((dims.z / dims.y) * heightCm).toFixed(1)} × {heightCm.toFixed(1)} ס&quot;מ
          </span>
          <span style={{ color: 'var(--text-tertiary)' }}>רוחב × עומק × גובה</span>
        </div>
      )}
    </div>
  );
}

function MaterialSelector({
  selected,
  onSelect,
}: {
  selected: MaterialKey | null;
  onSelect: (mat: MaterialKey) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        חומר · Material
      </label>
      <div className="space-y-2">
        {(Object.values(MATERIALS) as Array<typeof MATERIALS[MaterialKey]>).map((mat) => (
          <button
            key={mat.key}
            onClick={() => onSelect(mat.key)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border text-start transition-all duration-200"
            style={{
              borderColor: selected === mat.key ? 'var(--accent)' : 'var(--border-subtle)',
              backgroundColor: selected === mat.key ? 'var(--accent-subtle)' : 'var(--bg-primary)',
            }}
          >
            {/* Selection indicator */}
            <div
              className="w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all"
              style={{
                borderColor: selected === mat.key ? 'var(--accent)' : 'var(--border-default)',
                backgroundColor: selected === mat.key ? 'var(--accent)' : 'transparent',
              }}
            >
              {selected === mat.key && (
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {mat.key.replace('_', '+')}
                </span>
                {mat.badge && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' }}
                  >
                    {mat.badge}
                  </span>
                )}
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                {mat.description}
              </p>
            </div>
            <span className="text-xs font-mono-nums flex-shrink-0" style={{ color: 'var(--text-tertiary)' }}>
              ₪{mat.cost_per_gram * 100}/100g
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ColorSelector({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (color: string) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        צבע · Color
      </label>
      <div className="flex flex-wrap gap-2">
        {COLORS.map((color) => (
          <button
            key={color.id}
            onClick={() => onSelect(color.id)}
            title={color.name}
            className="w-8 h-8 rounded-full transition-all duration-200 hover:scale-110"
            style={{
              backgroundColor: color.hex,
              boxShadow: selected === color.id
                ? `0 0 0 2px var(--bg-secondary), 0 0 0 4px var(--accent)`
                : '0 1px 3px rgba(0,0,0,0.2)',
            }}
          />
        ))}
      </div>
      {selected && (
        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
          נבחר: {COLORS.find(c => c.id === selected)?.name}
        </p>
      )}
    </div>
  );
}

function InfillSelector({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        צפיפות מילוי · Infill Density
      </label>
      <div className="grid grid-cols-4 gap-2">
        {INFILL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className="py-2.5 rounded-xl text-center border transition-all duration-200 text-xs font-medium"
            style={{
              borderColor: selected === opt.value ? 'var(--accent)' : 'var(--border-subtle)',
              backgroundColor: selected === opt.value ? 'var(--accent-subtle)' : 'var(--bg-primary)',
              color: selected === opt.value ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            <div className="font-bold">{opt.label}</div>
            <div className="opacity-70">{opt.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
