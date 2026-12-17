'use client';
import { motion } from 'framer-motion';
import { Printer, Download, Sparkles } from 'lucide-react';
import { useStudioStore } from '@/lib/store/studio';
import { useSubscriptionStore, getRemainingDownloads } from '@/lib/store/subscription';
import { DeliveryMode } from '@/lib/mock/plans';

const MODES: { key: DeliveryMode; icon: React.ElementType; labelHe: string; labelEn: string; subHe: string }[] = [
  { key: 'print_ship', icon: Printer, labelHe: 'הדפס ושלח', labelEn: 'Print & Ship', subHe: 'מ-₪89' },
  { key: 'download_once', icon: Download, labelHe: 'הורד פעם אחת', labelEn: 'Download Once', subHe: '₪19' },
  { key: 'subscription', icon: Sparkles, labelHe: 'מנוי', labelEn: 'Subscription', subHe: 'מקרדיט' },
];

export function DeliveryModeSelector() {
  const deliveryMode = useStudioStore((s) => s.options.deliveryMode);
  const updateOptions = useStudioStore((s) => s.updateOptions);
  const tier = useSubscriptionStore((s) => s.tier);
  const downloadsUsed = useSubscriptionStore((s) => s.downloadsUsed);
  const remaining = getRemainingDownloads(tier, downloadsUsed);
  const isSubscriber = tier !== 'free';

  return (
    <div
      className="rounded-2xl border p-3"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
    >
      <p className="text-xs font-semibold mb-2 px-2" style={{ color: 'var(--text-tertiary)' }}>
        איך תרצו לקבל? · Delivery method
      </p>
      <div className="grid grid-cols-3 gap-1.5 relative">
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = deliveryMode === mode.key;
          const isSubMode = mode.key === 'subscription';
          const showBadge = isSubMode && isSubscriber;

          return (
            <button
              key={mode.key}
              onClick={() => updateOptions({ deliveryMode: mode.key })}
              className="relative flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl text-center transition-all duration-200"
              style={{
                backgroundColor: isActive ? 'var(--accent)' : 'var(--bg-primary)',
                color: isActive ? 'white' : 'var(--text-secondary)',
                border: '1px solid',
                borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="delivery-pill"
                  className="absolute inset-0 rounded-xl"
                  style={{ backgroundColor: 'var(--accent)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <div className="relative z-10 flex flex-col items-center gap-0.5">
                {(() => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const I = Icon as any;
                  return <I className="w-4 h-4" />;
                })()}
                <span className="text-xs font-semibold leading-tight">{mode.labelHe}</span>
                <span className="text-[10px] opacity-80 leading-tight">
                  {showBadge ? (remaining === -1 ? 'ללא הגבלה' : `${remaining} נשארו`) : mode.subHe}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
