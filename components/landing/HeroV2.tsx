'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { KineticHeadline } from './KineticHeadline';
import { Hero3DStage } from './Hero3DStage';
import { Badge } from '@/components/ui/Badge';

export function HeroV2() {
  return (
    <section className="relative overflow-hidden pt-24 pb-12 lg:pt-32 lg:pb-20" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mesh gradient background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          background: `
            radial-gradient(ellipse 70% 50% at 20% 30%, rgba(255, 107, 53, 0.08) 0%, transparent 70%),
            radial-gradient(ellipse 60% 50% at 80% 70%, rgba(255, 159, 64, 0.06) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 50% 100%, rgba(255, 107, 53, 0.05) 0%, transparent 70%)
          `,
        }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.015] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-8 items-center">
        {/* Left: Text */}
        <div>
          <motion.div
            className="mb-6 flex flex-wrap items-center gap-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="accent" className="gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span>AI · Made in Israel</span>
            </Badge>
            <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
              +10,000 חפצים נוצרו ⭐ 4.9/5
            </span>
          </motion.div>

          <KineticHeadline
            lines={[
              { text: 'הפכו תמונה' },
              { text: 'לחפץ אמיתי', accent: true },
            ]}
          />

          <motion.p
            className="text-xl lg:text-2xl mt-7 max-w-xl leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            העלו תמונה. ה-AI שלנו יוצר מודל תלת-מימדי תוך 10 שניות. הורידו, הדפיסו או הזמינו אצלנו.
          </motion.p>

          <motion.p
            className="text-base mt-2 max-w-xl"
            style={{ color: 'var(--text-tertiary)' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            Upload a photo · AI 3D model in 10 sec · Download or order printing
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col sm:flex-row gap-3 sm:items-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
          >
            <Link
              href="/studio"
              className="group inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-base font-bold text-white transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]"
              style={{ backgroundColor: 'var(--accent)', boxShadow: '0 8px 30px rgba(255, 107, 53, 0.35)' }}
            >
              התחילו ליצור — בחינם
              <motion.span
                className="inline-block"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-base font-medium transition-all hover:bg-[var(--bg-tertiary)] border"
              style={{ color: 'var(--text-primary)', borderColor: 'var(--border-default)' }}
            >
              ראו מסלולים
            </Link>
          </motion.div>

          {/* Tiny stat row */}
          <motion.div
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.1 }}
          >
            {[
              { value: '10s', label: 'יצירה' },
              { value: '12', label: 'צבעים' },
              { value: '5', label: 'חומרים' },
              { value: '3-5d', label: 'משלוח' },
            ].map((s) => (
              <div key={s.label} className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold font-mono-nums" style={{ color: 'var(--text-primary)' }}>
                  {s.value}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  {s.label}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: 3D stage */}
        <div className="relative">
          <Hero3DStage />
        </div>
      </div>
    </section>
  );
}
