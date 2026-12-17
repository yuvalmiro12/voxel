'use client';
import { useState } from 'react';
import { X, Download, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { MockModel } from '@/lib/mock/models';
import { PrintOptions } from '@/lib/store/studio';
import { PriceBreakdown } from '@/lib/mock/pricing';
import { downloadFile, getDownloadFilename } from '@/lib/utils/download';
import { toast } from '@/lib/store/toast';
import { useLibraryStore } from '@/lib/store/library';
import { useEditingStore } from '@/lib/store/editing';

interface Props {
  price: PriceBreakdown;
  model: MockModel;
  options: PrintOptions;
  onClose: () => void;
}

export function DownloadModal({ price, model, options, onClose }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'שדה חובה';
    if (!form.email.includes('@')) e.email = 'אימייל לא תקין';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await api.createDownloadOrder({
        modelId: model.id,
        format: options.downloadFormat,
        commercialUse: options.commercialUse,
        customer: form,
      });

      // Save to order history
      useLibraryStore.getState().addOrder({
        type: 'download_once',
        modelId: model.id,
        modelName: model.name,
        modelUrl: model.url,
        price: price.total,
        status: 'paid',
        customerName: form.name,
        customerEmail: form.email,
      });

      // Trigger a real file download
      const editing = useEditingStore.getState();
      const filename = getDownloadFilename(model.name, options.downloadFormat, {
        style: editing.style,
      });

      try {
        await downloadFile(model.url, filename);
        toast.success('הקובץ ירד בהצלחה!', `${filename} נשמר במחשב שלכם`);
      } catch {
        toast.warning('הקובץ נפתח בכרטיסייה חדשה', 'אם הוא לא ירד אוטומטית, לחצו Save As');
      }

      router.push(`/order/${result.orderId}?type=download&format=${options.downloadFormat}`);
    } catch {
      setErrors({ form: 'שגיאה. נסו שוב' });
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
        className="w-full max-w-md rounded-3xl overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)' }}
      >
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)', color: 'white' }}
            >
              <Download className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              הורדת מודל
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[var(--bg-tertiary)]"
          >
            <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div
            className="rounded-xl p-4 space-y-2 text-sm"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>מודל</span>
              <span style={{ color: 'var(--text-primary)' }}>{model.name}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>פורמט</span>
              <span className="font-mono-nums" style={{ color: 'var(--text-primary)' }}>.{options.downloadFormat.toLowerCase()}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>רישיון</span>
              <span style={{ color: 'var(--text-primary)' }}>{options.commercialUse ? 'מסחרי' : 'אישי'}</span>
            </div>
            <div
              className="flex justify-between pt-2 mt-2 border-t font-bold"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span style={{ color: 'var(--text-primary)' }}>סה״כ</span>
              <span className="font-mono-nums text-lg" style={{ color: 'var(--accent)' }}>₪{price.total}</span>
            </div>
          </div>

          <a
            href="/pricing"
            className="flex items-center gap-2 p-3 rounded-xl border text-xs transition-colors hover:bg-[var(--bg-tertiary)]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <Sparkles className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent)' }} />
            <span style={{ color: 'var(--text-secondary)' }}>
              <strong>טיפ:</strong> במנוי Pro מקבלים 25 הורדות ב-₪69 בלבד — שווה ב-4+ הורדות בחודש
            </span>
          </a>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="שם · Name" value={form.name} error={errors.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
            <Field label="אימייל · Email" type="email" value={form.email} error={errors.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
            {errors.form && <p className="text-sm" style={{ color: 'var(--error)' }}>{errors.form}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-base font-semibold text-white transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>מעבד...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>שלמו והורידו · ₪{price.total}</span>
                </>
              )}
            </button>
            <p className="text-xs text-center" style={{ color: 'var(--text-tertiary)' }}>
              הקובץ יישלח למייל ויהיה זמין מיידית
            </p>
          </form>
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
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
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
