'use client';
import { Camera, Cpu, Package } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { fadeUp, slideInLeft, slideInRight } from '@/lib/animations';

const steps = [
  {
    number: '01',
    icon: Camera,
    titleHe: 'העלו תמונה',
    titleEn: 'Upload a photo',
    descHe: 'צלמו או העלו תמונה של כל חפץ. רקע נקי מניב תוצאות הכי טובות.',
    descEn: 'Take or upload a photo of any object. A clean background gives the best results.',
    accent: false,
  },
  {
    number: '02',
    icon: Cpu,
    titleHe: 'AI יוצר מודל 3D',
    titleEn: 'AI creates a 3D model',
    descHe: 'הבינה המלאכותית שלנו מנתחת את התמונה ובונה מודל תלת-מימדי מפורט תוך שניות.',
    descEn: 'Our AI analyzes the image and builds a detailed 3D model in seconds.',
    accent: true,
  },
  {
    number: '03',
    icon: Package,
    titleHe: 'אנחנו מדפיסים ושולחים',
    titleEn: 'We print & ship',
    descHe: 'בחרו חומר, גודל וצבע. נדפיס עבורכם ונשלח לביתכם תוך 3-5 ימי עסקים.',
    descEn: 'Choose material, size, and color. Printed and shipped in 3-5 business days.',
    accent: false,
  },
];

export function HowItWorksSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px 0px' });

  return (
    <section className="py-32" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <motion.div
          ref={headerRef}
          className="text-center mb-20"
          initial="hidden"
          animate={headerInView ? 'visible' : 'hidden'}
          variants={fadeUp}
        >
          <Badge className="mb-4">איך זה עובד · How it works</Badge>
          <h2
            className="text-4xl md:text-5xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
          >
            שלושה שלבים פשוטים
          </h2>
          <p className="text-lg mt-3" style={{ color: 'var(--text-secondary)' }}>
            Three simple steps
          </p>
        </motion.div>

        {/* Steps */}
        <div className="space-y-0">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isEven = idx % 2 === 1;
            return (
              <StepRow key={step.number} step={step} isEven={isEven} idx={idx} isLast={idx === steps.length - 1} Icon={Icon} />
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StepRow({ step, isEven, idx, isLast, Icon }: {
  step: typeof steps[0];
  isEven: boolean;
  idx: number;
  isLast: boolean;
  Icon: React.ElementType;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px 0px' });

  return (
    <div
      ref={ref}
      className={`flex flex-col md:flex-row items-center gap-12 py-16 ${!isLast ? 'border-b' : ''}`}
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      {/* Number + Icon */}
      <motion.div
        className={`flex-shrink-0 ${isEven ? 'md:order-2' : ''}`}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={isEven ? slideInRight : slideInLeft}
      >
        <div className="relative">
          <span
            className="text-[8rem] font-bold leading-none select-none"
            style={{ color: step.accent ? 'var(--accent)' : 'var(--border-default)', opacity: step.accent ? 1 : 0.5 }}
          >
            {step.number}
          </span>
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: step.accent ? 'var(--accent)' : 'var(--bg-tertiary)',
              color: step.accent ? 'white' : 'var(--text-secondary)',
            }}
          >
            {(() => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const I = Icon as any;
              return <I className="w-7 h-7" />;
            })()}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        className={`flex-1 ${isEven ? 'md:order-1 md:text-right' : ''}`}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={isEven ? slideInLeft : slideInRight}
      >
        <h3 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {step.titleHe}
        </h3>
        <p className="text-base font-medium mb-4" style={{ color: 'var(--accent)' }}>
          {step.titleEn}
        </p>
        <p className="text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {step.descHe}
        </p>
        <p className="text-base mt-1" style={{ color: 'var(--text-tertiary)' }}>
          {step.descEn}
        </p>
      </motion.div>
    </div>
  );
}
