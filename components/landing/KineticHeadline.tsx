'use client';
import { motion } from 'framer-motion';

interface Props {
  lines: { text: string; accent?: boolean }[];
}

export function KineticHeadline({ lines }: Props) {
  return (
    <h1
      className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95]"
      style={{ color: 'var(--text-primary)', letterSpacing: '-0.04em' }}
    >
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block overflow-hidden pb-1" style={{ color: line.accent ? 'var(--accent)' : undefined }}>
          {line.text.split(' ').map((word, wIdx) => (
            <motion.span
              key={`${lineIdx}-${wIdx}`}
              className="inline-block me-3 last:me-0"
              initial={{ y: '100%', opacity: 0, rotateX: -45 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              transition={{
                duration: 0.7,
                delay: lineIdx * 0.15 + wIdx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ transformOrigin: 'bottom' }}
            >
              {word}
            </motion.span>
          ))}
        </span>
      ))}
    </h1>
  );
}
