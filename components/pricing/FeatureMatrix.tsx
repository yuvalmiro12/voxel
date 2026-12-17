'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Check, X } from 'lucide-react';
import { PLANS, Tier } from '@/lib/mock/plans';

const FEATURE_ROWS: { he: string; en: string; values: Record<Tier, string | boolean> }[] = [
  { he: 'הורדות לחודש', en: 'Downloads / month', values: { free: '1', pro: '25', studio: 'ללא הגבלה' } },
  { he: 'GLB', en: 'GLB', values: { free: true, pro: true, studio: true } },
  { he: 'STL', en: 'STL', values: { free: false, pro: true, studio: true } },
  { he: 'OBJ', en: 'OBJ', values: { free: false, pro: true, studio: true } },
  { he: 'FBX', en: 'FBX', values: { free: false, pro: false, studio: true } },
  { he: 'USDZ (AR)', en: 'USDZ (AR)', values: { free: false, pro: false, studio: true } },
  { he: 'שימוש מסחרי', en: 'Commercial use', values: { free: false, pro: false, studio: true } },
  { he: 'תור עדיפות', en: 'Priority queue', values: { free: false, pro: true, studio: true } },
  { he: 'גישת API', en: 'API access', values: { free: false, pro: false, studio: true } },
  { he: 'תמיכה', en: 'Support', values: { free: 'קהילה', pro: 'מייל', studio: 'VIP' } },
];

export function FeatureMatrix() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px 0px' });

  return (
    <motion.div
      ref={ref}
      className="max-w-5xl mx-auto rounded-3xl overflow-hidden border"
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <th className="text-start p-5 text-sm font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                תכונה · Feature
              </th>
              {(['free', 'pro', 'studio'] as Tier[]).map((tier) => (
                <th
                  key={tier}
                  className="p-5 text-center text-sm font-bold"
                  style={{
                    color: PLANS[tier].highlighted ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {PLANS[tier].nameHe}
                  <div className="text-xs font-normal mt-1" style={{ color: 'var(--text-tertiary)' }}>
                    {PLANS[tier].name}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FEATURE_ROWS.map((row, i) => (
              <tr
                key={i}
                className="border-b last:border-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <td className="p-4 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {row.he}
                  <span className="text-xs mx-2" style={{ color: 'var(--text-tertiary)' }}>· {row.en}</span>
                </td>
                {(['free', 'pro', 'studio'] as Tier[]).map((tier) => {
                  const val = row.values[tier];
                  return (
                    <td
                      key={tier}
                      className="p-4 text-center text-sm"
                      style={{
                        backgroundColor: PLANS[tier].highlighted ? 'var(--accent-subtle)' : 'transparent',
                      }}
                    >
                      {typeof val === 'boolean' ? (
                        val ? (
                          <Check className="w-5 h-5 mx-auto" style={{ color: 'var(--success)' }} strokeWidth={3} />
                        ) : (
                          <X className="w-4 h-4 mx-auto" style={{ color: 'var(--text-tertiary)' }} />
                        )
                      ) : (
                        <span style={{ color: 'var(--text-primary)' }}>{val}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
