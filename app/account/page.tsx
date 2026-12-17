'use client';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useSubscriptionStore, getRemainingDownloads } from '@/lib/store/subscription';
import { PLANS } from '@/lib/mock/plans';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { Calendar, Download, CreditCard, Crown, Sparkles, Rocket, AlertCircle, CheckCircle, Package, Hash } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useLibraryStore } from '@/lib/store/library';

const TIER_ICONS = { free: Sparkles, pro: Crown, studio: Rocket };

function AccountContent() {
  const params = useSearchParams();
  const claimed = params.get('claimed') === '1';
  const tier = useSubscriptionStore((s) => s.tier);
  const downloadsUsed = useSubscriptionStore((s) => s.downloadsUsed);
  const renewsAt = useSubscriptionStore((s) => s.renewsAt);
  const cancel = useSubscriptionStore((s) => s.cancel);
  const reset = useSubscriptionStore((s) => s.reset);
  const orders = useLibraryStore((s) => s.orders);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const plan = PLANS[tier];
  const remaining = getRemainingDownloads(tier, downloadsUsed);
  const Icon = TIER_ICONS[tier];
  const renewsDate = renewsAt ? new Date(renewsAt).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

  return (
    <main className="min-h-screen pt-24 pb-24" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="max-w-3xl mx-auto px-6">
        <div className="mb-10">
          <Badge>החשבון שלי · Account</Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mt-3" style={{ color: 'var(--text-primary)' }}>
            ניהול מנוי
          </h1>
        </div>

        {claimed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center gap-3 p-4 rounded-2xl"
            style={{ backgroundColor: 'rgba(22,163,74,0.08)', color: 'var(--success)' }}
          >
            <CheckCircle className="w-5 h-5" />
            <p className="text-sm font-medium">ההורדה בוצעה בהצלחה. הקובץ נשלח למייל שלכם.</p>
          </motion.div>
        )}

        <div
          className="rounded-3xl p-7 border mb-6"
          style={{
            borderColor: tier !== 'free' ? 'var(--accent)' : 'var(--border-subtle)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: tier !== 'free' ? 'var(--accent)' : 'var(--bg-tertiary)',
                  color: tier !== 'free' ? 'white' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
                  מסלול נוכחי · Current plan
                </p>
                <h2 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {plan.nameHe} · {plan.name}
                </h2>
              </div>
            </div>
            <div className="text-end">
              <div className="text-2xl font-bold font-mono-nums" style={{ color: 'var(--accent)' }}>
                ₪{plan.priceMonth}
              </div>
              {plan.priceMonth > 0 && (
                <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>לחודש</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <Stat
              icon={<Download className="w-4 h-4" />}
              label="הורדות חודש זה"
              value={`${downloadsUsed}${plan.downloads === -1 ? '' : ` / ${plan.downloads}`}`}
            />
            <Stat
              icon={<Calendar className="w-4 h-4" />}
              label="חידוש"
              value={renewsDate || '—'}
            />
            <Stat
              icon={<CreditCard className="w-4 h-4" />}
              label="נותרו"
              value={remaining === -1 ? '∞' : String(remaining)}
            />
          </div>

          {plan.downloads !== -1 && plan.downloads > 0 && (
            <div className="mb-6">
              <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-tertiary)' }}>
                <span>שימוש</span>
                <span className="font-mono-nums">{Math.round((downloadsUsed / plan.downloads) * 100)}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((downloadsUsed / plan.downloads) * 100, 100)}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>
          )}

          {remaining === 0 && (
            <div
              className="flex items-center gap-3 p-3 rounded-xl mb-4"
              style={{ backgroundColor: 'rgba(217,119,6,0.08)', color: 'var(--warning)' }}
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">נגמרו הקרדיטים החודש. שדרגו או חכו לחידוש.</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {tier === 'free' ? (
              <Link
                href="/pricing"
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.02]"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                שדרגו את המסלול
              </Link>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className="px-5 py-2.5 rounded-full text-sm font-medium border transition-all hover:bg-[var(--bg-tertiary)]"
                  style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                >
                  שינוי מסלול
                </Link>
                <button
                  onClick={() => {
                    if (confirm('האם אתם בטוחים שאתם רוצים לבטל את המנוי?')) cancel();
                  }}
                  className="px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:bg-[var(--bg-tertiary)]"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  בטלו מנוי
                </button>
              </>
            )}
          </div>
        </div>

        <div
          className="rounded-2xl p-6 border"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
        >
          <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            מה כלול במסלול
          </h3>
          <ul className="space-y-2">
            {plan.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>{feat.he}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Order history */}
        {mounted && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              היסטוריית הזמנות · Order History
            </h2>
            {orders.length === 0 ? (
              <div
                className="rounded-2xl border p-8 text-center"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <Package
                  className="w-10 h-10 mx-auto mb-3"
                  style={{ color: 'var(--text-tertiary)' }}
                />
                <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
                  עוד לא ביצעתם הזמנות
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border p-4 flex items-center gap-4"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-secondary)',
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor:
                          order.type === 'print_ship'
                            ? 'var(--accent-subtle)'
                            : 'var(--bg-tertiary)',
                        color:
                          order.type === 'print_ship'
                            ? 'var(--accent)'
                            : 'var(--text-secondary)',
                      }}
                    >
                      {order.type === 'print_ship' ? (
                        <Package className="w-5 h-5" />
                      ) : (
                        <Download className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className="font-semibold text-sm"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {order.modelName}
                        </p>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-mono-nums font-bold flex items-center gap-1"
                          style={{
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-tertiary)',
                          }}
                        >
                          <Hash className="w-2.5 h-2.5" />
                          {order.confirmationNumber}
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-3 text-xs mt-1 flex-wrap"
                        style={{ color: 'var(--text-tertiary)' }}
                      >
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(order.createdAt).toLocaleDateString('he-IL')}
                        </span>
                        <span>·</span>
                        <span>
                          {order.type === 'print_ship' ? 'הדפסה ומשלוח' : 'הורדה'}
                        </span>
                        {order.personalize?.engravingText && (
                          <>
                            <span>·</span>
                            <span>✍️ {order.personalize.engravingText}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-lg font-bold font-mono-nums"
                        style={{ color: 'var(--accent)' }}
                      >
                        ₪{order.price}
                      </p>
                      <p
                        className="text-[10px] capitalize"
                        style={{ color: 'var(--text-tertiary)' }}
                      >
                        {order.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              if (confirm('איפוס מצב מנוי (dev only)?')) reset();
            }}
            className="text-xs underline underline-offset-2"
            style={{ color: 'var(--text-tertiary)' }}
          >
            איפוס מצב (Dev)
          </button>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl p-3 text-center" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
      <div className="flex justify-center mb-1" style={{ color: 'var(--text-tertiary)' }}>{icon}</div>
      <div className="text-xs font-mono-nums font-bold" style={{ color: 'var(--text-primary)' }}>{value}</div>
      <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{label}</div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <Header />
      <Suspense fallback={null}>
        <AccountContent />
      </Suspense>
      <Footer />
    </>
  );
}
