import Link from 'next/link';
import { CheckCircle, Package, Printer, Truck, Home, ArrowLeft } from 'lucide-react';

interface Props {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ confirmation?: string }>;
}

export default async function OrderConfirmationPage({ params, searchParams }: Props) {
  const { orderId } = await params;
  const { confirmation } = await searchParams;

  // Suppress unused variable warning — orderId is part of the route
  void orderId;

  const timeline = [
    { icon: CheckCircle, label: 'התקבלה · Received', done: true },
    { icon: Printer, label: 'בהדפסה · Printing', done: false },
    { icon: Truck, label: 'בדרך · Shipping', done: false },
    { icon: Home, label: 'נמסרה · Delivered', done: false },
  ];

  return (
    <main
      className="min-h-screen flex items-center justify-center px-6 py-12"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div className="max-w-lg w-full text-center">
        {/* Checkmark */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8"
          style={{ backgroundColor: 'rgba(22, 163, 74, 0.1)' }}
        >
          <CheckCircle className="w-12 h-12" style={{ color: 'var(--success)' }} />
        </div>

        <h1 className="text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          ההזמנה אושרה!
        </h1>
        <p className="text-lg mb-2" style={{ color: 'var(--text-secondary)' }}>
          Order confirmed!
        </p>
        <p className="text-base mb-8" style={{ color: 'var(--text-secondary)' }}>
          תודה על ההזמנה. נשלח לכם עדכון במייל בקרוב.
          <br />
          <span style={{ color: 'var(--text-tertiary)' }}>Thank you! We&apos;ll send an email update soon.</span>
        </p>

        {/* Order number */}
        <div
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl mb-10"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
        >
          <span className="text-sm" style={{ color: 'var(--text-tertiary)' }}>מספר הזמנה · Order #</span>
          <span className="font-mono-nums font-bold text-lg" style={{ color: 'var(--accent)' }}>
            {confirmation ?? `PXL-2024-${Math.floor(1000 + Math.random() * 9000)}`}
          </span>
        </div>

        {/* Timeline */}
        <div
          className="rounded-2xl p-6 mb-8 text-start"
          style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
        >
          <h2 className="font-semibold mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            מעקב הזמנה · Order Timeline
          </h2>
          <div className="space-y-3">
            {timeline.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: step.done ? 'var(--success)' : 'var(--bg-tertiary)',
                      color: step.done ? 'white' : 'var(--text-tertiary)',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className="text-sm font-medium"
                    style={{ color: step.done ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
                  >
                    {step.label}
                  </span>
                  {idx === 0 && (
                    <span
                      className="ms-auto text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: 'rgba(22,163,74,0.1)', color: 'var(--success)' }}
                    >
                      ✓ עכשיו · Now
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/studio"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.02]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            צרו חפץ נוסף · Create another
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium border transition-all hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-default)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            חזרה לעמוד הבית · Home
          </Link>
        </div>
      </div>
    </main>
  );
}
