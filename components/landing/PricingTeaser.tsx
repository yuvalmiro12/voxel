'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { PricingTiers } from '@/components/pricing/PricingTiers';

export function PricingTeaser() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px 0px' });

  return (
    <section
      ref={ref}
      className="py-24 lg:py-32 px-6"
      style={{ backgroundColor: 'var(--bg-tertiary)' }}
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-14 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <Badge variant="accent" className="mb-4">תמחור · Pricing</Badge>
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight mb-3"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            פשוט. ברור. הוגן.
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            ללא מחירים נסתרים. בטלו בכל עת. התחילו בחינם.
          </p>
        </motion.div>

        <PricingTiers compact />

        <div className="text-center mt-10">
          <Link
            href="/pricing"
            className="text-sm font-semibold underline underline-offset-4"
            style={{ color: 'var(--accent)' }}
          >
            השוואה מלאה ושאלות נפוצות →
          </Link>
        </div>
      </div>
    </section>
  );
}
