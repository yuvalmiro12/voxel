import { FloatingObjects } from './FloatingObjects';
import { HeroContent } from './HeroContent';

// NOTE: This is the legacy hero. The active hero used on the homepage is HeroV2.
// Kept for backward compatibility if referenced elsewhere.

export function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255, 107, 53, 0.06) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <HeroContent />
      <FloatingObjects />
    </section>
  );
}
