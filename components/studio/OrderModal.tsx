'use client';
import { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { MockModel } from '@/lib/mock/models';
import { PrintOptions } from '@/lib/store/studio';
import { PriceBreakdown } from '@/lib/mock/pricing';
import { MaterialKey } from '@/lib/mock/materials';
import { useLibraryStore } from '@/lib/store/library';
import { usePersonalizeStore } from '@/lib/store/personalize';
import { toast } from '@/lib/store/toast';

interface Props {
  mode?: 'print_ship';
  price: PriceBreakdown;
  model: MockModel;
  options: PrintOptions;
  onClose: () => void;
}

export function OrderModal({ price, model, options, onClose }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', note: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'שדה חובה · Required';
    if (!form.email.includes('@')) e.email = 'אימייל לא תקין · Invalid email';
    if (!form.phone.trim()) e.phone = 'שדה חובה · Required';
    if (!form.address.trim()) e.address = 'שדה חובה · Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await api.createOrder({
        cartItem: {
          model,
          options: {
            material: options.material as MaterialKey,
            color: options.color,
            size_scale: options.size_scale,
            infill: options.infill,
          },
          price: price.total,
          imagePreviewUrl: '',
        },
        customer: form,
      });

      // When a payment gateway is live, hand off to its hosted checkout.
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }

      // Save to local library
      const personalize = usePersonalizeStore.getState();
      const savedOrder = useLibraryStore.getState().addOrder({
        type: 'print_ship',
        modelId: model.id,
        modelName: model.name,
        modelUrl: model.url,
        thumbnailUrl: undefined,
        price: price.total,
        status: 'paid',
        customerName: form.name,
        customerEmail: form.email,
        customerAddress: form.address,
        printOptions: {
          material: options.material ?? undefined,
          color: options.color ?? undefined,
          size_scale: options.size_scale,
          infill: options.infill,
        },
        personalize:
          personalize.engravingEnabled || personalize.multiColorEnabled || personalize.logoEnabled
            ? {
                engravingText: personalize.engravingEnabled
                  ? personalize.engravingText
                  : undefined,
                engravingFont: personalize.engravingEnabled
                  ? personalize.engravingFont
                  : undefined,
                engravingPosition: personalize.engravingEnabled
                  ? personalize.engravingPosition
                  : undefined,
                multiColorParts: personalize.multiColorEnabled
                  ? personalize.partColors
                  : undefined,
                logoUrl: personalize.logoEnabled
                  ? (personalize.logoDataUrl ?? undefined)
                  : undefined,
              }
            : undefined,
      });

      toast.success(
        `ההזמנה התקבלה! #${savedOrder.confirmationNumber}`,
        `נשלח אישור לאימייל ${form.email}`
      );

      router.push(`/order/${result.orderId}?confirmation=${result.confirmationNumber}`);
    } catch {
      setErrors({ form: 'שגיאה בהגשת ההזמנה - Order submission failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-2xl rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-secondary)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 z-10" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            פרטי ההזמנה · Order Details
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[var(--bg-tertiary)] transition-colors">
            <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        <div className="p-6 grid md:grid-cols-2 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="שם מלא · Full name"
              value={form.name}
              error={errors.name}
              onChange={(v) => setForm(f => ({ ...f, name: v }))}
              placeholder="ישראל ישראלי"
            />
            <Field
              label="אימייל · Email"
              type="email"
              value={form.email}
              error={errors.email}
              onChange={(v) => setForm(f => ({ ...f, email: v }))}
              placeholder="israel@example.com"
            />
            <Field
              label="טלפון · Phone"
              type="tel"
              value={form.phone}
              error={errors.phone}
              onChange={(v) => setForm(f => ({ ...f, phone: v }))}
              placeholder="050-1234567"
            />
            <Field
              label="כתובת מלאה · Full address"
              value={form.address}
              error={errors.address}
              onChange={(v) => setForm(f => ({ ...f, address: v }))}
              placeholder="רחוב הרצל 1, תל אביב"
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                הערות · Notes (optional)
              </label>
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => setForm(f => ({ ...f, note: e.target.value }))}
                placeholder="רצונות מיוחדים, גימורים נוספים..."
                className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-colors resize-none"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {errors.form && (
              <p className="text-sm" style={{ color: 'var(--error)' }}>{errors.form}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl text-base font-semibold text-white transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>מבצע הזמנה... Placing order...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>בצעו הזמנה · Place Order — ₪{price.total}</span>
                </>
              )}
            </button>
          </form>

          {/* Summary */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>
              סיכום הזמנה · Order Summary
            </h3>
            <div
              className="rounded-2xl p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>מודל · Model</span>
                <span style={{ color: 'var(--text-primary)' }}>{model.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>חומר · Material</span>
                <span style={{ color: 'var(--text-primary)' }}>{options.material?.replace('_', '+')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>גודל · Size</span>
                <span style={{ color: 'var(--text-primary)' }}>{Math.round(options.size_scale * 10)}cm</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>נפח · Volume</span>
                <span className="font-mono-nums" style={{ color: 'var(--text-primary)' }}>{price.volume_cm3}cm³</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>משקל · Weight</span>
                <span className="font-mono-nums" style={{ color: 'var(--text-primary)' }}>{price.weight_g}g</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-primary)' }}>סה״כ · Total</span>
                <span className="font-mono-nums text-lg" style={{ color: 'var(--accent)' }}>₪{price.total}</span>
              </div>
            </div>
            <div
              className="rounded-xl p-3 text-xs"
              style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
            >
              משלוח חינם לכל הארץ · Free shipping nationwide
              <br />
              יגיע תוך 3-5 ימי עסקים · 3-5 business days
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  error,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-colors"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: error ? 'var(--error)' : 'var(--border-default)',
          color: 'var(--text-primary)',
        }}
      />
      {error && <p className="text-xs" style={{ color: 'var(--error)' }}>{error}</p>}
    </div>
  );
}
