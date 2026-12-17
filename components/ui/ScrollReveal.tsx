'use client';
import { motion, useInView, Variants } from 'framer-motion';
import { useRef } from 'react';
import { fadeUp, staggerContainer, staggerItem } from '@/lib/animations';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  variants?: Variants;
  delay?: number;
  stagger?: boolean;
}

export function ScrollReveal({ children, className, variants, delay = 0, stagger = false }: RevealProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px 0px' });
  const v = stagger ? staggerContainer : (variants ?? fadeUp);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={v}
      className={className}
      custom={delay}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}
