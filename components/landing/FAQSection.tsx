'use client';
import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';

const faqItems = [
  {
    q: 'איזה סוגי תמונות מתאימים? · What types of photos work best?',
    a: "תמונות עם רקע נקי ואובייקט יחיד מניבות את התוצאות הטובות ביותר. מומלץ להשתמש בתאורה טובה וללא צללים חזקים. Photos with a clean background and a single object give the best results. Good lighting without harsh shadows is recommended.",
  },
  {
    q: 'כמה זמן לוקחת ההדפסה? · How long does printing take?',
    a: "יצירת המודל לוקחת כ-10 שניות. זמן ההדפסה תלוי בגודל ובחומר - בדרך כלל 2-8 שעות. אנחנו שולחים תוך 3-5 ימי עסקים. Model generation takes about 10 seconds. Print time is usually 2-8 hours. We ship within 3-5 business days.",
  },
  {
    q: 'אילו חומרים אתם מציעים? · What materials do you offer?',
    a: "אנחנו מציעים PLA סטנדרטי, PLA+ בעל חוזק גבוה, PETG עמיד לחום ולחות, ורזין להדפסות בדיוק גבוה. We offer standard PLA, high-strength PLA+, heat-resistant PETG, and high-precision Resin.",
  },
  {
    q: 'מה מדיניות ההחזרים? · What is your returns policy?',
    a: "אם לא מרוצים מהתוצאה, אנחנו מציעים הדפסה מחדש חינם פעם אחת. אם עדיין לא מרוצים - החזר כספי מלא. If you're not happy with the result, we offer one free reprint. If still not satisfied — full refund.",
  },
  {
    q: 'האם ניתן להגיע לאיסוף עצמי? · Can I pick up in person?',
    a: "כרגע אנחנו עובדים במשלוח בלבד לכל רחבי ישראל. בקרוב נפתח אפשרות לאיסוף עצמי. Currently we ship nationwide only. Pickup options coming soon.",
  },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-32" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <Badge className="mb-4">שאלות נפוצות · FAQ</Badge>
          <h2
            className="text-4xl md:text-5xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
          >
            כל מה שרציתם לדעת
          </h2>
          <p className="text-lg mt-2" style={{ color: 'var(--text-secondary)' }}>
            Everything you need to know
          </p>
        </div>

        <div className="space-y-2">
          {faqItems.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden border transition-all duration-200"
              style={{
                borderColor: open === idx ? 'var(--accent)' : 'var(--border-subtle)',
                backgroundColor: 'var(--bg-primary)',
              }}
            >
              <button
                className="w-full flex items-center justify-between p-6 text-start gap-4 hover:bg-[var(--bg-tertiary)] transition-colors duration-150"
                onClick={() => setOpen(open === idx ? null : idx)}
              >
                <span className="font-medium text-base" style={{ color: 'var(--text-primary)' }}>
                  {item.q}
                </span>
                <span
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: open === idx ? 'var(--accent)' : 'var(--bg-tertiary)',
                    color: open === idx ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  {open === idx ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div className="px-6 pb-6">
                      <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.a}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
