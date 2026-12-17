'use client';
import { useState, useEffect, useRef } from 'react';
import { Package, Clock, Weight, Ruler, Download, Sparkles, Printer } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStudioStore } from '@/lib/store/studio';
import { useSubscriptionStore, getRemainingDownloads } from '@/lib/store/subscription';
import { useEditingStore } from '@/lib/store/editing';
import { usePersonalizeStore, calculatePersonalizeAddon } from '@/lib/store/personalize';
import { api } from '@/lib/api';
import { MaterialKey } from '@/lib/mock/materials';
import { PriceBreakdown } from '@/lib/mock/pricing';
import { getStyle, getDetail } from '@/lib/mock/styles';
import { analyzePrintability } from '@/lib/utils/printability';
import { OrderModal } from './OrderModal';
import { DownloadModal } from './DownloadModal';

export function PriceCard() {
  const router = useRouter();
  const { model, options } = useStudioStore();
  const tier = useSubscriptionStore((s) => s.tier);
  const downloadsUsed = useSubscriptionStore((s) => s.downloadsUsed);
  const consumeDownload = useSubscriptionStore((s) => s.consumeDownload);
  const editStyle = useEditingStore((s) => s.style);
  const editDetail = useEditingStore((s) => s.detail);
  const styleMul = getStyle(editStyle).priceMultiplier;
  const detailMul = getDetail(editDetail).priceMultiplier;
  const personalize = usePersonalizeStore();
  const personalizeAddon = calculatePersonalizeAddon(personalize);

  const printability = analyzePrintability({
    style: editStyle,
    detail: editDetail,
    size_scale: options.size_scale,
    material: options.material,
    personalize,
  });

  const [price, setPrice] = useState<PriceBreakdown | null>(null);
  const [displayPrice, setDisplayPrice] = useState(0);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const prevPriceRef = useRef(0);

  const remaining = getRemainingDownloads(tier, downloadsUsed);
  const hasCredits = remaining === -1 || remaining > 0;
  const isPrintMode = options.deliveryMode === 'print_ship';
  const isDownloadMode = options.deliveryMode === 'download_once';
  const isSubMode = options.deliveryMode === 'subscription';

  const isConfigured = isPrintMode
    ? options.material !== null && options.color !== null
    : isDownloadMode
    ? true
    : tier !== 'free' && hasCredits;

  useEffect(() => {
    if (!model) {
      setPrice(null);
      return;
    }
    if (isPrintMode && !options.material) {
      setPrice(null);
      return;
    }

    const p = api.calculatePrice({
      volume_cm3: model.volume_cm3,
      size_scale: options.size_scale,
      material: options.material as MaterialKey,
      infill_percentage: options.infill,
      print_time_hours: model.print_time_hours,
      deliveryMode: options.deliveryMode,
      downloadFormat: options.downloadFormat,
      commercialUse: options.commercialUse,
      subscriptionTier: tier,
      hasCreditsAvailable: hasCredits,
      styleMultiplier: styleMul,
      detailMultiplier: detailMul,
    });

    let finalPrice = p;
    if (options.deliveryMode === 'print_ship' && p.total > 0 && personalizeAddon > 0) {
      finalPrice = { ...p, total: p.total + personalizeAddon };
    }
    setPrice(finalPrice);

    const start = prevPriceRef.current;
    const end = finalPrice.total;
    const duration = 400;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayPrice(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    prevPriceRef.current = end;
  }, [model, options, tier, hasCredits, isPrintMode, styleMul, detailMul, personalizeAddon]);

  const handleAction = async () => {
    if (isPrintMode) {
      setShowOrder(true);
    } else if (isDownloadMode) {
      setShowDownload(true);
    } else if (isSubMode) {
      if (tier === 'free' || !hasCredits) {
        router.push('/pricing');
      } else {
        setClaiming(true);
        const ok = consumeDownload();
        if (ok && model) {
          await api.claimSubscriptionDownload({ modelId: model.id, format: options.downloadFormat });
          router.push('/account?claimed=1');
        }
        setClaiming(false);
      }
    }
  };

  const ctaLabel = () => {
    if (claiming) return 'מוריד...';
    if (isPrintMode) {
      if (!isConfigured) return 'בחרו חומר וצבע · Choose options';
      return `הזמינו הדפסה · ₪${displayPrice}`;
    }
    if (isDownloadMode) {
      return `הורידו עכשיו · ₪${displayPrice}`;
    }
    if (tier === 'free') return 'הירשמו למנוי · Subscribe';
    if (!hasCredits) return 'נגמרו הקרדיטים · Out of credits';
    return `הורידו עם המנוי · Use 1 credit`;
  };

  const ModeIcon = isPrintMode ? Printer : isDownloadMode ? Download : Sparkles;

  return (
    <>
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      >
        {/* Price header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {/* Printability badge */}
          <div
            className="mb-3 p-2 rounded-lg text-xs flex items-center gap-2"
            style={{
              backgroundColor:
                printability.level === 'ready'
                  ? 'rgba(22,163,74,0.1)'
                  : printability.level === 'caution'
                  ? 'rgba(217,119,6,0.1)'
                  : 'rgba(220,38,38,0.1)',
              color:
                printability.level === 'ready'
                  ? 'var(--success)'
                  : printability.level === 'caution'
                  ? '#D97706'
                  : 'var(--error)',
            }}
          >
            <span>{printability.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[11px]">{printability.label}</p>
              {printability.warnings[0] && (
                <p className="text-[10px] opacity-80 truncate">{printability.warnings[0]}</p>
              )}
            </div>
            <span className="font-mono-nums font-bold text-[11px]">{printability.score}/100</span>
          </div>

          <div className="flex items-baseline justify-between mb-1">
            <span className="text-sm font-medium flex items-center gap-1.5" style={{ color: 'var(--text-tertiary)' }}>
              <ModeIcon className="w-3.5 h-3.5" />
              {isPrintMode ? 'סה״כ הדפסה' : isDownloadMode ? 'סה״כ הורדה' : 'מנוי'}
            </span>
            {price && isPrintMode && (
              <button
                className="text-xs underline underline-offset-2"
                style={{ color: 'var(--text-tertiary)' }}
                onClick={() => setShowBreakdown(!showBreakdown)}
              >
                {showBreakdown ? 'הסתר' : 'פירוט'}
              </button>
            )}
          </div>
          <div
            className="text-5xl font-bold font-mono-nums"
            style={{ color: price ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
          >
            {isSubMode ? (
              <span className="flex items-baseline gap-2">
                <span style={{ color: 'var(--success)' }}>חינם</span>
                <span className="text-xs font-normal" style={{ color: 'var(--text-tertiary)' }}>
                  עם המנוי
                </span>
              </span>
            ) : price ? (
              `₪${displayPrice}`
            ) : (
              '—'
            )}
          </div>

          {showBreakdown && price && isPrintMode && (
            <div className="mt-3 space-y-1.5 text-sm">
              <Line label="חומר · Material" value={price.breakdown.material} />
              <Line label="הדפסה · Printing" value={price.breakdown.printing} />
              <Line label="הכנה · Setup" value={price.breakdown.setup} />
              {personalizeAddon > 0 && <Line label="התאמה אישית · Personalization" value={personalizeAddon} />}
              <div
                className="flex justify-between pt-1 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>משלוח · Shipping</span>
                <span className="font-medium text-green-600">חינם</span>
              </div>
            </div>
          )}

          {isDownloadMode && price && options.commercialUse && (
            <div className="mt-3 space-y-1.5 text-sm">
              <Line label="מודל · Model" value={19} />
              <Line label="רישיון מסחרי · Commercial" value={10} />
            </div>
          )}

          {isSubMode && tier !== 'free' && (
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
              {remaining === -1 ? 'הורדות ללא הגבלה' : `${remaining} הורדות נותרו החודש`}
            </p>
          )}
          {isSubMode && tier === 'free' && (
            <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
              הירשמו ל-Pro או Studio כדי להוריד מודלים בקרדיטים חודשיים
            </p>
          )}
        </div>

        {price && isPrintMode && price.volume_cm3 != null && (
          <div className="px-5 py-4 grid grid-cols-3 gap-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <Spec icon={<Ruler className="w-3.5 h-3.5" />} label="נפח" value={`${price.volume_cm3}cm³`} />
            <Spec icon={<Weight className="w-3.5 h-3.5" />} label="משקל" value={`${price.weight_g}g`} />
            <Spec icon={<Clock className="w-3.5 h-3.5" />} label="הדפסה" value={`${price.print_time}שע`} />
          </div>
        )}

        <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
          {isPrintMode ? (
            <>
              <Package className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent)' }} />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                יגיע תוך 3-5 ימי עסקים · Arrives in 3-5 days
              </p>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent)' }} />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                הורדה מיידית · Instant download · קובץ .{options.downloadFormat.toLowerCase()}
              </p>
            </>
          )}
        </div>

        <div className="p-5">
          <button
            onClick={handleAction}
            disabled={!isConfigured || claiming}
            className="w-full py-4 rounded-xl text-base font-semibold text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--accent)',
              boxShadow: isConfigured ? '0 4px 16px rgba(255,107,53,0.3)' : 'none',
            }}
          >
            {ctaLabel()}
          </button>
        </div>
      </div>

      {showOrder && price && model && (
        <OrderModal
          mode="print_ship"
          price={price}
          model={model}
          options={options}
          onClose={() => setShowOrder(false)}
        />
      )}
      {showDownload && price && model && (
        <DownloadModal
          price={price}
          model={model}
          options={options}
          onClose={() => setShowDownload(false)}
        />
      )}
    </>
  );
}

function Line({ label, value }: { label: string; value?: number }) {
  return (
    <div className="flex justify-between">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="font-mono-nums" style={{ color: 'var(--text-primary)' }}>₪{value ?? 0}</span>
    </div>
  );
}

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="flex justify-center mb-1" style={{ color: 'var(--text-tertiary)' }}>{icon}</div>
      <div className="text-xs font-mono-nums font-semibold" style={{ color: 'var(--text-primary)' }}>{value}</div>
      <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{label}</div>
    </div>
  );
}
