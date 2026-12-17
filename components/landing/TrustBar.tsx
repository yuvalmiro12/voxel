'use client';
import { Shield, RefreshCw, MapPin, Truck } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { staggerContainer, staggerItem } from '@/lib/animations';

const trustItems = [
  { icon: MapPin, textHe: 'מיוצר בישראל', textEn: 'Made in Israel' },
  { icon: Shield, textHe: '100% אחריות איכות', textEn: 'Quality Guarantee' },
  { icon: RefreshCw, textHe: 'תיקונים חינם', textEn: 'Free Revisions' },
  { icon: Truck, textHe: 'משלוח לכל הארץ', textEn: 'Nationwide Shipping' },
];

export function TrustBar() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px 0px' });

  return (
    <div
      className="border-y py-5"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          ref={ref}
          className="flex flex-wrap items-center justify-center gap-8 md:gap-12"
          variants={staggerContainer}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          {trustItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div key={idx} className="flex items-center gap-2.5" variants={staggerItem}>
                <Icon className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <span className="text-sm font-semibold block leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {item.textHe}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {item.textEn}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
