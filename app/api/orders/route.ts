import { NextRequest, NextResponse } from 'next/server';
import { convex } from '@/lib/integrations/convex';
import { cardcom } from '@/lib/integrations/cardcom';
import { email } from '@/lib/integrations/email';
import { convexMutation } from '@/lib/convex/server';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

/**
 * Order creation. Handles three `kind`s from the lib/api.ts client seam:
 *   - print:    persist model + order (Convex) → Cardcom checkout → confirmation email
 *   - download: one-time purchase → Cardcom checkout → download-link email
 *   - claim:    spend a subscription download → download-link email
 *
 * Each external step is independently gated; with all flags off this route is
 * not even reached (lib/api.ts runs the mock locally).
 */
function fallbackConfirmation(): string {
  return `PXL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function handlePrint(body: {
  cartItem: {
    model: { id: string; url: string; name: string; volume_cm3?: number; weight_g?: number; print_time_hours?: number; convexModelId?: string };
    options: { material?: string; color?: string; size_scale?: number; infill?: number };
    price: number;
    imagePreviewUrl?: string;
  };
  customer: { name: string; email: string; phone?: string; address?: string; note?: string };
}) {
  const { cartItem, customer } = body;
  const totalCents = Math.round(cartItem.price * 100);

  let orderId = `ord-${Date.now()}`;
  let confirmationNumber = fallbackConfirmation();

  if (convex.enabled) {
    let modelId = cartItem.model.convexModelId;
    if (!modelId) {
      modelId = await convex.persistModel({
        sourceImageUrl: cartItem.imagePreviewUrl ?? '',
        glbUrl: cartItem.model.url,
        name: cartItem.model.name,
        volumeCm3: cartItem.model.volume_cm3,
        weightG: cartItem.model.weight_g,
        printTimeHours: cartItem.model.print_time_hours,
      });
    }
    const created = await convex.createOrder({
      modelId,
      deliveryMode: 'print_ship',
      material: cartItem.options.material,
      color: cartItem.options.color ?? undefined,
      sizeScale: cartItem.options.size_scale,
      infill: cartItem.options.infill,
      optionsSnapshot: cartItem.options,
      subtotalCents: totalCents,
      totalCents,
      currency: 'ILS',
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      shippingAddress: customer.address ? { address: customer.address } : undefined,
      notes: customer.note,
    });
    orderId = created.orderId;
    confirmationNumber = created.confirmationNumber;
  }

  let checkoutUrl: string | undefined;
  if (cardcom.enabled) {
    const checkout = await cardcom.createCheckout({
      amount: cartItem.price,
      returnValue: confirmationNumber,
      productName: cartItem.model.name,
      successUrl: `${env.appUrl}/order/${orderId}?confirmation=${confirmationNumber}`,
      failedUrl: `${env.appUrl}/studio`,
      webhookUrl: `${env.appUrl}/api/webhooks/cardcom`,
    });
    checkoutUrl = checkout.url;
  }

  if (email.enabled) {
    await email.sendOrderConfirmation({
      to: customer.email,
      orderId: confirmationNumber,
      customerName: customer.name,
      items: [{ name: cartItem.model.name, quantity: 1, price: cartItem.price }],
      total: cartItem.price,
    });
  }

  return { orderId, confirmationNumber, checkoutUrl };
}

async function handleDownload(body: {
  modelId: string;
  format: string;
  commercialUse?: boolean;
  price?: number;
  customer: { name: string; email: string };
}) {
  const orderId = `dl-${Date.now()}`;
  const downloadUrl = `/downloads/${body.modelId}.${body.format.toLowerCase()}`;

  let checkoutUrl: string | undefined;
  if (cardcom.enabled && body.price) {
    const checkout = await cardcom.createCheckout({
      amount: body.price,
      returnValue: orderId,
      productName: `Download ${body.format}`,
      successUrl: `${env.appUrl}/studio?download=${body.modelId}`,
      failedUrl: `${env.appUrl}/studio`,
      webhookUrl: `${env.appUrl}/api/webhooks/cardcom`,
    });
    checkoutUrl = checkout.url;
  }

  if (email.enabled) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await email.sendDownloadLink({
      to: body.customer.email,
      customerName: body.customer.name,
      downloadUrl: `${env.appUrl}${downloadUrl}`,
      format: body.format,
      expiresAt,
    });
  }

  return { orderId, downloadUrl, checkoutUrl };
}

async function handleClaim(body: { modelId: string; format: string }) {
  if (convex.enabled) {
    const ok = await convexMutation<boolean>('subscriptions:consumeDownload', {});
    if (!ok) {
      return { error: 'download limit reached' as const, status: 403 };
    }
  }
  return {
    orderId: `dl-sub-${Date.now()}`,
    downloadUrl: `/downloads/${body.modelId}.${body.format.toLowerCase()}`,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const kind = body.kind ?? 'print';

    if (kind === 'download') return NextResponse.json(await handleDownload(body));
    if (kind === 'claim') {
      const result = await handleClaim(body);
      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: result.status });
      }
      return NextResponse.json(result);
    }
    return NextResponse.json(await handlePrint(body));
  } catch (err) {
    logger.error('order route failed', { err: String(err) });
    return NextResponse.json({ error: 'order creation failed' }, { status: 500 });
  }
}
