/**
 * Resend email wrapper.
 *
 * When env.resend.enabled is false (default), send() is a no-op that logs.
 * The real path runs server-side only (RESEND_API_KEY is server-only).
 *
 * Docs: https://resend.com/docs
 */
import { Resend } from 'resend';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const email = {
  enabled: env.resend.enabled && !!env.resend.apiKey,

  async send(input: SendEmailInput): Promise<{ ok: boolean; messageId?: string }> {
    if (!this.enabled) {
      logger.info('Email mock: would send', { to: input.to, subject: input.subject });
      return { ok: true, messageId: `mock_${Date.now()}` };
    }

    const resend = new Resend(env.resend.apiKey!);
    const result = await resend.emails.send({
      from: env.resend.fromEmail!,
      to: input.to,
      subject: input.subject,
      html: input.html,
      ...(input.text ? { text: input.text } : {}),
    });
    if (result.error) {
      logger.error('Resend send failed', { err: result.error.message });
      return { ok: false };
    }
    return { ok: true, messageId: result.data?.id };
  },

  // ===== Email templates =====

  async sendOrderConfirmation(input: {
    to: string;
    orderId: string;
    customerName: string;
    items: { name: string; quantity: number; price: number }[];
    total: number;
  }) {
    const itemsHtml = input.items
      .map((i) => `<li>${i.name} × ${i.quantity} — ₪${i.price}</li>`)
      .join('');
    return this.send({
      to: input.to,
      subject: `אישור הזמנה #${input.orderId} · pixel2plastic`,
      html: `
        <h1>שלום ${input.customerName}, ההזמנה התקבלה! 🎉</h1>
        <p>מספר הזמנה: <strong>#${input.orderId}</strong></p>
        <ul>${itemsHtml}</ul>
        <p>סה״כ: <strong>₪${input.total}</strong></p>
        <p>נשלח אליכם עדכון נוסף כשההדפסה תהיה מוכנה.</p>
      `,
    });
  },

  async sendDownloadLink(input: {
    to: string;
    customerName: string;
    downloadUrl: string;
    format: string;
    expiresAt: Date;
  }) {
    return this.send({
      to: input.to,
      subject: `המודל שלכם מוכן להורדה · pixel2plastic`,
      html: `
        <h1>שלום ${input.customerName}, המודל שלכם מוכן! 🎁</h1>
        <p>הקישור פעיל עד ${input.expiresAt.toLocaleDateString('he-IL')}.</p>
        <p><a href="${input.downloadUrl}" style="background:#FF6B35;color:white;padding:12px 24px;border-radius:999px;text-decoration:none;display:inline-block">הורידו עכשיו (${input.format})</a></p>
      `,
    });
  },
};
