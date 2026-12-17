'use client';
import { Lock } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { useSubscriptionStore } from '@/lib/store/subscription';
import { ALL_FORMATS, PLANS, canExportFormat, DownloadFormat } from '@/lib/mock/plans';

const FORMAT_DESC: Record<DownloadFormat, { he: string; size: string }> = {
  GLB: { he: 'ברירת מחדל לאינטרנט', size: '~2 MB' },
  STL: { he: 'הדפסה ביתית', size: '~5 MB' },
  OBJ: { he: 'תוכנות תלת-מימד', size: '~8 MB' },
  FBX: { he: 'אנימציה', size: '~10 MB' },
  USDZ: { he: 'AR / iPhone', size: '~4 MB' },
};

interface Props {
  context?: 'download_once' | 'subscription';
}

export function DownloadFormatPicker({ context = 'download_once' }: Props) {
  const downloadFormat = useStudioStore((s) => s.options.downloadFormat);
  const commercialUse = useStudioStore((s) => s.options.commercialUse);
  const updateOptions = useStudioStore((s) => s.updateOptions);
  const tier = useSubscriptionStore((s) => s.tier);

  return (
    <div
      className="rounded-2xl border p-5 space-y-5"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
    >
      <div>
        <h3 className="font-bold text-base mb-1" style={{ color: 'var(--text-primary)' }}>
          פורמט הורדה · Format
        </h3>
        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
          {context === 'download_once' ? 'הורדה חד-פעמית — בחרו פורמט אחד' : `הקבצים זמינים במנוי ${PLANS[tier].nameHe}`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {ALL_FORMATS.map((format) => {
          const accessible = context === 'subscription' ? canExportFormat(tier, format) : true;
          const isSelected = downloadFormat === format;
          const desc = FORMAT_DESC[format];

          return (
            <button
              key={format}
              disabled={!accessible}
              onClick={() => accessible && updateOptions({ downloadFormat: format })}
              className="w-full flex items-center gap-3 p-3 rounded-xl border text-start transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                backgroundColor: isSelected ? 'var(--accent-subtle)' : 'var(--bg-primary)',
              }}
            >
              <div
                className="w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                style={{
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border-default)',
                  backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                }}
              >
                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    .{format.toLowerCase()}
                  </span>
                  {!accessible && (
                    <Lock className="w-3 h-3" style={{ color: 'var(--text-tertiary)' }} />
                  )}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  {desc.he} · {desc.size}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {context === 'download_once' && (
        <label
          className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all"
          style={{
            borderColor: commercialUse ? 'var(--accent)' : 'var(--border-subtle)',
            backgroundColor: commercialUse ? 'var(--accent-subtle)' : 'var(--bg-primary)',
          }}
        >
          <input
            type="checkbox"
            checked={commercialUse}
            onChange={(e) => updateOptions({ commercialUse: e.target.checked })}
            className="mt-0.5 w-4 h-4 accent-[var(--accent)]"
          />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                רישיון מסחרי · Commercial license
              </span>
              <span className="text-sm font-mono-nums font-bold" style={{ color: 'var(--accent)' }}>
                +₪10
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
              שימוש במוצרים, מכירה, פרסום
            </p>
          </div>
        </label>
      )}
    </div>
  );
}
