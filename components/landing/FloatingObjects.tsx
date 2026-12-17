'use client';
import { motion } from 'framer-motion';

const items = [
  { emoji: '🎨', top: '20%', left: '8%', size: '2.5rem', delay: 0, rotate: -15 },
  { emoji: '🖨️', top: '30%', right: '8%', size: '2.5rem', delay: 0.5, rotate: 10 },
  { emoji: '📐', top: '60%', left: '12%', size: '2rem', delay: 1, rotate: 20 },
  { emoji: '✨', top: '65%', right: '12%', size: '1.8rem', delay: 1.5, rotate: -5 },
  { emoji: '📸', top: '15%', right: '20%', size: '2rem', delay: 0.3, rotate: 8 },
  { emoji: '🔺', top: '75%', left: '25%', size: '1.6rem', delay: 0.8, rotate: -12 },
];

export function FloatingObjects() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {items.map((item, i) => (
        <motion.div
          key={i}
          className="absolute select-none"
          style={{
            top: item.top,
            left: 'left' in item ? item.left : 'auto',
            right: 'right' in item ? item.right : 'auto',
            fontSize: item.size,
            rotate: item.rotate,
            opacity: 0.15,
          }}
          animate={{
            y: [0, -12, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: item.delay,
          }}
        >
          {item.emoji}
        </motion.div>
      ))}
    </div>
  );
}
