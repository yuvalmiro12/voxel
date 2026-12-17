'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Check, Sparkles, Crown, Rocket } from 'lucide-react';
import { PLANS, Tier } from '@/lib/mock/plans';
import { useSubscriptionStore } from '@/lib/store/subscription';
import { useRouter } from 'next/navigation';

interface PricingTiersProps {
  compact?: boolean;
  showAnnualToggle?: boolean;
}

const TIER_ICONS: Record<Tier, React.ElementType> = {
  free: Sparkles,
  pro: Crown,
  studio: Rocket,
};

export function PricingTiers({ compact = false, showAnnualToggle = false }: PricingTiersProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px 0px' });
  const router = useRouter();
  const currentTier = useSubscriptionStore((s) => s.tier);
  const subscribe = useSubscriptionStore((s) => s.subscribe);

  const tiers: Tier[] = ['free', 'pro', 'studio'];

  const handleSelect = (tier: Tier) => {
    if (tier === 'free') {
      router.push('/studio');
      return;
    }
    subscribe(tier);
    router.push('/account');
  };

  return (
    <motion.div
      ref={ref}
      className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-6xl mx-auto"
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.1 } },
      }}
    >
      {tiers.map((tierKey) => {
        const plan = PLANS[tierKey];
        const Icon = TIER_ICONS[tierKey];
        const isCurrent = currentTier === tierKey;
        const features = compact ? plan.features.slice(0, 4) : plan.features;

        return (
          <motion.div
            key={tierKey}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
            }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="relative"
          >
            <div
              className="rounded-3xl p-7 h-full flex flex-col border transition-all duration-300"
              style={{
                backgroundColor: plan.highlighted ? 'var(--bg-secondary)' : 'var(--bg-secondary)',
                borderColor: plan.highlighted ? 'var(--accent)' : 'var(--border-subtle)',
                borderWidth: plan.highlighted ? '2px' : '1px',
                boxShadow: plan.highlighted ? '0 12px 40px rgba(255, 107, 53, 0.15)' : 'var(--shadow-sm)',
              }}
            >
              {plan.badgeHe && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {plan.badgeHe} · {plan.badge}
                </div>
              )}

              <div className="flex items-center gap-3 mb-1">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: plan.highlighted ? 'var(--accent)' : 'var(--bg-tertiary)',
                    color: plan.highlighted ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  {(() => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const I = Icon as any;
                    return <I className="w-5 h-5" />;
                  })()}
                </div>
                <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {plan.nameHe} · {plan.name}
                </h3>
              </div>
              <p className="text-sm mb-6" style={{ color: 'var(--text-tertiary)' }}>
                {plan.taglineHe}
              </p>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold font-mono-nums" style={{ color: 'var(--text-primary)' }}>
                    ₪{plan.priceMonth}
                  </span>
                  {plan.priceMonth > 0 && (
                    <span className="text-base" style={{ color: 'var(--text-tertiary)' }}>
                      /חודש
                    </span>
                  )}
                </div>
                {plan.priceMonth > 0 && (
                  <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                    או ₪{plan.priceYear}/שנה — חודשיים חינם
                  </p>
                )}
              </div>

              <ul className="space-y-2.5 mb-7 flex-1">
                {features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{
                        backgroundColor: plan.highlighted ? 'var(--accent-subtle)' : 'var(--bg-tertiary)',
                        color: plan.highlighted ? 'var(--accent)' : 'var(--text-secondary)',
                      }}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>{feat.he}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelect(tierKey)}
                disabled={isCurrent}
                className="w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-default"
                style={{
                  backgroundColor: isCurrent
                    ? 'var(--bg-tertiary)'
                    : plan.highlighted
                    ? 'var(--accent)'
                    : 'var(--text-primary)',
                  color: isCurrent ? 'var(--text-secondary)' : plan.highlighted ? 'white' : 'var(--bg-primary)',
                }}
              >
                {isCurrent
                  ? '✓ המסלול הנוכחי'
                  : tierKey === 'free'
                  ? 'התחילו בחינם'
                  : `הירשמו ל-${plan.nameHe}`}
              </button>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
