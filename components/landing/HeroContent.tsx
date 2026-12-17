'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { staggerContainer, staggerItem, fadeUp } from '@/lib/animations';

export function HeroContent() {
  return (
    <motion.div
      className="relative z-10 max-w-5xl mx-auto px-6 text-center"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {/* Badge */}
      <motion.div variants={staggerItem} className="flex justify-center mb-8">
        <Badge variant="accent" className="gap-1.5">
          <Sparkles className="w-3 h-3" />
          <span>Powered by AI · מופעל על ידי AI</span>
        </Badge>
      </motion.div>

      {/* Main headline */}
      <motion.h1
        variants={staggerItem}
        className="text-6xl md:text-8xl font-bold tracking-tight leading-[1.05] mb-6"
        style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
      >
        <span className="block">הפכו תמונה</span>
        <span className="block" style={{ color: 'var(--accent)' }}>לחפץ אמיתי</span>
        <span
          className="block text-4xl md:text-5xl mt-2 font-normal"
          style={{ color: 'var(--text-secondary)', letterSpacing: '-0.02em' }}
        >
          Turn any image into a real object
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        variants={staggerItem}
        className="text-xl md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="block mb-1">העלו תמונה. ה-AI שלנו יוצר מודל תלת-מימדי. אנחנו מדפיסים ושולחים הביתה.</span>
        <span className="block text-base" style={{ color: 'var(--text-tertiary)' }}>
          Upload a photo · AI creates a 3D model · We print &amp; ship to your door
        </span>
      </motion.p>

      {/* CTAs */}
      <motion.div
        variants={staggerItem}
        className="flex flex-col sm:flex-row items-center justify-center gap-4"
      >
        <Link
          href="/studio"
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-base font-semibold text-white transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-[0.97]"
          style={{ backgroundColor: 'var(--accent)', boxShadow: '0 4px 20px rgba(255, 107, 53, 0.3)' }}
        >
          התחילו ליצור · Start Creating
          <ArrowLeft className="w-4 h-4 rtl:block ltr:hidden" />
          <ArrowRight className="w-4 h-4 ltr:block rtl:hidden" />
        </Link>
        <a
          href="#gallery"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-medium transition-all duration-200 hover:bg-[var(--bg-tertiary)] border"
          style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-default)' }}
        >
          ראו דוגמאות · See Examples
        </a>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        variants={fadeUp}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-6 h-10 rounded-full border-2 flex items-start justify-center pt-2" style={{ borderColor: 'var(--border-default)' }}>
          <div className="w-1 h-2.5 rounded-full animate-bounce" style={{ backgroundColor: 'var(--text-tertiary)' }} />
        </div>
      </motion.div>
    </motion.div>
  );
}
