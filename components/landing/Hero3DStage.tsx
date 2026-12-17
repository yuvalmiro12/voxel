'use client';
import { motion } from 'framer-motion';
import { Sparkles, Clock, Truck } from 'lucide-react';
import { HeroModel3D } from './HeroModel3D';

export function Hero3DStage() {
  return (
    <div className="relative w-full aspect-square">
      {/* Glow background */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255, 107, 53, 0.18) 0%, transparent 60%)',
        }}
      />

      {/* The R3F viewer */}
      <motion.div
        className="relative w-full h-full"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <HeroModel3D modelIndex={0} variant="realistic" />
      </motion.div>

      {/* Floating stat badges */}
      <FloatingBadge
        text="10 שניות יצירה"
        sub="AI Generation"
        icon={<Sparkles className="w-3.5 h-3.5" />}
        position={{ top: '15%', right: '-5%' }}
        delay={1.2}
      />
      <FloatingBadge
        text="₪89+"
        sub="לחפץ פיזי"
        icon={<Truck className="w-3.5 h-3.5" />}
        position={{ bottom: '20%', left: '-8%' }}
        delay={1.5}
      />
      <FloatingBadge
        text="3-5 ימים"
        sub="משלוח חינם"
        icon={<Clock className="w-3.5 h-3.5" />}
        position={{ bottom: '5%', right: '5%' }}
        delay={1.8}
      />
    </div>
  );
}

interface FBProps {
  text: string;
  sub: string;
  icon: React.ReactNode;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  delay: number;
}

function FloatingBadge({ text, sub, icon, position, delay }: FBProps) {
  return (
    <motion.div
      className="absolute z-10 backdrop-blur-md rounded-2xl px-3.5 py-2.5 border shadow-lg"
      style={{
        ...position,
        backgroundColor: 'color-mix(in srgb, var(--bg-secondary) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
      }}
      initial={{ opacity: 0, scale: 0.7, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        <div className="flex items-center gap-1.5">
          <span style={{ color: 'var(--accent)' }}>{icon}</span>
          <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{text}</span>
        </div>
        <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{sub}</p>
      </motion.div>
    </motion.div>
  );
}
