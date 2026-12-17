'use client';
import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Camera, Package, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { Badge } from '@/components/ui/Badge';

interface Sample {
  id: string;
  photoSrc: string;
  printedSrc: string;
  labelHe: string;
  labelEn: string;
}

const SAMPLES: Sample[] = [
  {
    id: 'horse',
    photoSrc: 'https://images.unsplash.com/photo-1553284965-fa61e9ad4795?w=900&h=900&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1771167148770-94c0348d7926?w=900&h=900&fit=crop',
    labelHe: 'מתמונה של סוס',
    labelEn: 'Photo of a horse',
  },
  {
    id: 'astronaut',
    photoSrc: 'https://images.unsplash.com/photo-1581822261290-991b38693d1b?w=900&h=900&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1620428268482-cf1851a36764?w=900&h=900&fit=crop',
    labelHe: 'מתמונה של אסטרונאוט',
    labelEn: 'Photo of an astronaut',
  },
];

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(50);
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: '-100px 0px' });

  const sample = SAMPLES[active];

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = (x / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  };

  return (
    <section
      ref={sectionRef}
      className="py-24 lg:py-32 px-6"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-12 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Badge className="mb-4">לפני ואחרי · Before & After</Badge>
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight mb-4"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            גררו כדי לראות את הקסם
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            Drag the handle to see photo → 3D-printed object
          </p>
        </motion.div>

        {/* Slider */}
        <motion.div
          className="relative max-w-3xl mx-auto"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div
            ref={containerRef}
            className="relative aspect-square rounded-3xl overflow-hidden select-none cursor-ew-resize"
            style={{
              boxShadow: 'var(--shadow-lg)',
              backgroundColor: 'var(--bg-tertiary)',
            }}
            onMouseMove={(e) => e.buttons === 1 && handleMove(e.clientX)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
          >
            {/* Right side: printed (full) */}
            <div className="absolute inset-0">
              <SafeImage
                src={sample.printedSrc}
                alt={`3D Printed - ${sample.labelEn}`}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                placeholderLabel={sample.labelHe}
              />
              <div
                className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
              >
                <Package className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">מודפס · 3D Printed</span>
              </div>
            </div>

            {/* Left side: photo (clipped) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `polygon(0 0, ${position}% 0, ${position}% 100%, 0 100%)` }}
            >
              <SafeImage
                src={sample.photoSrc}
                alt={`Original photo - ${sample.labelEn}`}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                placeholderLabel={sample.labelHe}
              />
              <div
                className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">תמונה · Photo</span>
              </div>
            </div>

            {/* Handle */}
            <div
              className="absolute top-0 bottom-0 w-1 cursor-ew-resize z-10"
              style={{
                left: `${position}%`,
                transform: 'translateX(-50%)',
                backgroundColor: 'white',
                boxShadow: '0 0 20px rgba(0,0,0,0.4)',
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                const move = (ev: MouseEvent) => handleMove(ev.clientX);
                const up = () => {
                  document.removeEventListener('mousemove', move);
                  document.removeEventListener('mouseup', up);
                };
                document.addEventListener('mousemove', move);
                document.addEventListener('mouseup', up);
              }}
            >
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'white', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}
              >
                <div className="flex gap-0.5">
                  <div className="w-0.5 h-4 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  <div className="w-0.5 h-4 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Caption */}
          <div className="mt-5 text-center">
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {sample.labelHe} · {sample.labelEn}
            </p>
          </div>

          {/* Sample selector */}
          <div className="mt-6 flex justify-center gap-2">
            {SAMPLES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActive(i)}
                className="px-4 py-2 rounded-full text-xs font-medium border transition-all"
                style={{
                  backgroundColor: active === i ? 'var(--accent)' : 'var(--bg-secondary)',
                  color: active === i ? 'white' : 'var(--text-secondary)',
                  borderColor: active === i ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                {s.labelHe}
              </button>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-8 text-center">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Sparkles className="w-4 h-4" />
              צרו את שלכם עכשיו →
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
