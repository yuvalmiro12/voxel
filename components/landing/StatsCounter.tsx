'use client';
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/Badge';

const STATS = [
  { value: 10000, suffix: '+', labelHe: 'מודלים נוצרו', labelEn: 'Models generated' },
  { value: 3.5, suffix: ' ימים', labelHe: 'משלוח ממוצע', labelEn: 'Avg shipping', decimals: 1 },
  { value: 98, suffix: '%', labelHe: 'שביעות רצון', labelEn: 'Satisfaction' },
  { value: 12, suffix: '+', labelHe: 'צבעים זמינים', labelEn: 'Colors available' },
];

export function StatsCounter() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px 0px' });

  return (
    <section
      ref={ref}
      className="py-24 lg:py-32 px-6 relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-50"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255, 107, 53, 0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-14 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-4">המספרים שלנו · By the numbers</Badge>
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            מהיר. מדויק. אמין.
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {STATS.map((stat, i) => (
            <StatItem key={i} stat={stat} inView={inView} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatItem({
  stat,
  inView,
  delay,
}: {
  stat: { value: number; suffix: string; labelHe: string; labelEn: string; decimals?: number };
  inView: boolean;
  delay: number;
}) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) =>
    stat.decimals ? v.toFixed(stat.decimals) : Math.round(v).toLocaleString('en-US')
  );

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, stat.value, { duration: 1.8, delay, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, mv, stat.value, delay]);

  return (
    <motion.div
      className="text-center p-6 rounded-3xl border"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-subtle)',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
    >
      <div className="flex items-baseline justify-center gap-1">
        <motion.span
          className="text-5xl md:text-6xl font-bold font-mono-nums tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {rounded}
        </motion.span>
        <span
          className="text-2xl md:text-3xl font-bold"
          style={{ color: 'var(--accent)' }}
        >
          {stat.suffix}
        </span>
      </div>
      <p className="mt-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
        {stat.labelHe}
      </p>
      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
        {stat.labelEn}
      </p>
    </motion.div>
  );
}
