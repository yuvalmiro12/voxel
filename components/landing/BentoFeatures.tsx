'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Cpu, Palette, Sparkles, MapPin, Box, Award } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { COLORS } from '@/lib/mock/materials';
import Link from 'next/link';

export function BentoFeatures() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px 0px' });

  return (
    <section
      className="py-24 lg:py-32 px-6"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-14 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-4">למה pixel2plastic · Why us</Badge>
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight mb-3"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            הכל במקום אחד
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            Everything you need from photo to physical object
          </p>
        </motion.div>

        <motion.div
          ref={ref}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[180px]"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          {/* Large card 1 (col-span 2, row-span 2): AI Generation */}
          <BentoCard span="md:col-span-2 md:row-span-2">
            <div className="flex flex-col h-full justify-between">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent)', color: 'white' }}
              >
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  AI Powered
                </p>
                <h3 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                  10 שניות מתמונה למודל
                </h3>
                <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
                  המנוע שלנו מנתח את התמונה, מזהה את האובייקט ובונה רשת תלת-מימדית מפורטת — תוך פחות מ-10 שניות.
                </p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  Our AI analyzes your photo and builds a detailed 3D mesh in under 10 seconds.
                </p>
              </div>
            </div>
          </BentoCard>

          {/* Wide card: 4 Materials */}
          <BentoCard span="md:col-span-2">
            <div className="flex items-start justify-between h-full">
              <div className="flex-1">
                <Box className="w-7 h-7 mb-2" style={{ color: 'var(--accent)' }} />
                <h3 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>4 חומרים</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  PLA · PLA+ · PETG · Resin
                </p>
              </div>
              <div className="flex gap-2">
                {['PLA', 'PLA+', 'PETG', 'Resin'].map((m, i) => (
                  <div
                    key={m}
                    className="px-2 py-1 rounded-lg text-xs font-bold"
                    style={{
                      backgroundColor: i === 1 ? 'var(--accent)' : 'var(--bg-tertiary)',
                      color: i === 1 ? 'white' : 'var(--text-secondary)',
                    }}
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </BentoCard>

          {/* Small card: 10 seconds */}
          <BentoCard>
            <div className="flex flex-col h-full justify-between">
              <Sparkles className="w-7 h-7" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="text-4xl font-bold font-mono-nums" style={{ color: 'var(--text-primary)' }}>10s</div>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>זמן יצירה</p>
              </div>
            </div>
          </BentoCard>

          {/* Small card: Made in Israel */}
          <BentoCard>
            <div className="flex flex-col h-full justify-between">
              <MapPin className="w-7 h-7" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="text-2xl">🇮🇱</div>
                <p className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>תוצרת ישראל</p>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Made in Israel</p>
              </div>
            </div>
          </BentoCard>

          {/* Wide card: 12 colors */}
          <BentoCard span="md:col-span-2">
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-6 h-6" style={{ color: 'var(--accent)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  12 צבעים זמינים
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map((c) => (
                  <motion.div
                    key={c.id}
                    className="w-7 h-7 rounded-full border"
                    style={{ backgroundColor: c.hex, borderColor: 'var(--border-subtle)' }}
                    whileHover={{ scale: 1.2, zIndex: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                ))}
              </div>
            </div>
          </BentoCard>

          {/* Wide card: Pricing teaser */}
          <BentoCard span="md:col-span-2" highlight>
            <Link href="/pricing" className="block h-full">
              <div className="flex items-center justify-between h-full">
                <div className="flex-1">
                  <Award className="w-7 h-7 mb-2" />
                  <h3 className="text-2xl font-bold mb-1">3 מסלולים, מ-₪0</h3>
                  <p className="text-sm opacity-90">חינם · Pro ₪69 · Studio ₪149</p>
                </div>
                <div className="text-3xl">→</div>
              </div>
            </Link>
          </BentoCard>
        </motion.div>
      </div>
    </section>
  );
}

function BentoCard({
  children,
  span,
  highlight,
}: {
  children: React.ReactNode;
  span?: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      className={`${span ?? ''} rounded-3xl p-6 border transition-all`}
      style={{
        backgroundColor: highlight ? 'var(--accent)' : 'var(--bg-primary)',
        borderColor: highlight ? 'var(--accent)' : 'var(--border-subtle)',
        color: highlight ? 'white' : 'inherit',
      }}
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.96 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
      }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}
