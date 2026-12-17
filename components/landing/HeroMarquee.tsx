'use client';
import { motion } from 'framer-motion';

const ITEMS = [
  'AI-Generated',
  'Made in Israel',
  '10-Second Models',
  '12 Colors',
  '5 Materials',
  'Commercial License',
  '3-5 Day Shipping',
  '100% Quality Guarantee',
  'Free Revisions',
];

export function HeroMarquee() {
  // Duplicate the items for seamless infinite scroll
  const items = [...ITEMS, ...ITEMS];

  return (
    <div
      className="border-y py-5 overflow-hidden relative"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      {/* Fade edges */}
      <div
        className="absolute inset-y-0 left-0 w-24 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to right, var(--bg-secondary), transparent)' }}
      />
      <div
        className="absolute inset-y-0 right-0 w-24 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to left, var(--bg-secondary), transparent)' }}
      />

      <motion.div
        className="flex gap-12 whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-12 flex-shrink-0">
            <span
              className="text-lg md:text-xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {item}
            </span>
            <span className="text-2xl" style={{ color: 'var(--accent)' }}>✦</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
