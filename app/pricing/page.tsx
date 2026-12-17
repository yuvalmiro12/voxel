import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PricingTiers } from '@/components/pricing/PricingTiers';
import { FeatureMatrix } from '@/components/pricing/FeatureMatrix';
import { Badge } from '@/components/ui/Badge';

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-24 pb-24" style={{ backgroundColor: 'var(--bg-primary)' }}>
        {/* Hero */}
        <section className="px-6 mb-20 text-center">
          <div className="flex justify-center mb-5">
            <Badge variant="accent">מחירים · Pricing</Badge>
          </div>
          <h1
            className="text-5xl md:text-7xl font-bold tracking-tight mb-5"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
          >
            בחרו מסלול שמתאים לכם
          </h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            <span className="block">3 מסלולים. ללא התחייבות. בטלו בכל עת.</span>
            <span className="block text-base mt-1" style={{ color: 'var(--text-tertiary)' }}>
              3 plans · No commitment · Cancel anytime
            </span>
          </p>
        </section>

        {/* Tiers */}
        <section className="px-6 mb-20">
          <PricingTiers />
        </section>

        {/* Feature matrix */}
        <section className="px-6 mb-20">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              השוואה מלאה · Detailed comparison
            </h2>
          </div>
          <FeatureMatrix />
        </section>

        {/* Print disclaimer */}
        <section className="px-6 max-w-3xl mx-auto">
          <div
            className="rounded-2xl p-6 border text-center"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
              רוצים הדפסה פיזית? 🖨️
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              הדפסה ומשלוח הם שירות נפרד — לא דורש מנוי. תשלמו רק כשתזמינו, מ-₪89 לחפץ.
            </p>
            <a
              href="/studio"
              className="inline-flex items-center px-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              הזמינו הדפסה →
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
