'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function CTABand() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px 0px' });

  return (
    <section
      ref={ref}
      className="py-24 lg:py-32 px-6 relative overflow-hidden"
      style={{ backgroundColor: 'var(--accent)' }}
    >
      {/* Decorative circles */}
      <motion.div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      <div className="relative max-w-4xl mx-auto text-center">
        <motion.h2
          className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-white"
          style={{ letterSpacing: '-0.03em' }}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          מוכנים ליצור משהו?
        </motion.h2>
        <motion.p
          className="text-xl md:text-2xl text-white/90 mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          העלו תמונה. נראה מה ה-AI יוצר. בחינם, בלי שאלות.
        </motion.p>
        <motion.p
          className="text-base text-white/70 mb-10"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          Upload a photo. See what AI creates. Free, no questions asked.
        </motion.p>
        <motion.div
          className="flex flex-col sm:flex-row gap-3 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <Link
            href="/studio"
            className="inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full text-base font-bold bg-white transition-all hover:scale-[1.03] active:scale-[0.97]"
            style={{ color: 'var(--accent)' }}
          >
            התחילו עכשיו
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center px-9 py-4 rounded-full text-base font-semibold text-white border-2 border-white/30 transition-all hover:bg-white/10"
          >
            ראו מסלולים
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
