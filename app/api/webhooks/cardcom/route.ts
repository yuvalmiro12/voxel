import { NextRequest, NextResponse } from 'next/server';
import { cardcom } from '@/lib/integrations/cardcom';
import { convex } from '@/lib/integrations/convex';
import { logger } from '@/lib/logger';
import type { Tier } from '@/lib/mock/plans';

/**
 * Cardcom LowProfile webhook. Cardcom posts here after a transaction; we never
 * trust the payload — we re-fetch the authoritative result via GetLpResult, then
 * apply it to Convex (order paid, or subscription upgraded).
 *
 * ReturnValue routing:
 *   "sub|<tier>|<clerkUserId>"  → subscription upgrade
 *   "<confirmationNumber>"      → order marked paid
 */
async function parseBody(req: NextRequest): Promise<Record<string, string>> {
  const raw = await req.text();
  try {
    return JSON.parse(raw);
  } catch {
    return Object.fromEntries(new URLSearchParams(raw));
  }
}

export async function POST(req: NextRequest) {
  if (!cardcom.enabled) {
    return NextResponse.json({ received: true, mock: true });
  }
  try {
    const body = await parseBody(req);
    const lowProfileId = String(body.LowProfileId ?? body.lowprofilecode ?? body.LowProfileCode ?? '');
    if (!lowProfileId) {
      return NextResponse.json({ error: 'missing LowProfileId' }, { status: 400 });
    }

    // Authoritative verification.
    const result = await cardcom.getResult(lowProfileId);
    if (!result.success) {
      logger.warn('Cardcom webhook: non-success result', { lowProfileId, code: result.responseCode });
      return NextResponse.json({ received: true, paid: false });
    }

    const returnValue = result.returnValue ?? '';
    if (returnValue.startsWith('sub|')) {
      const [, tier, clerkUserId] = returnValue.split('|');
      if (convex.enabled && clerkUserId) {
        await convex.upsertSubscription({
          clerkUserId,
          tier: tier as Tier,
          cardcomToken: result.token,
          cardcomTokenExpiry: result.tokenExpiry,
        });
      }
    } else if (returnValue) {
      if (convex.enabled) {
        await convex.applyPaymentResult({
          confirmationNumber: returnValue,
          status: 'paid',
          cardcomTransactionId: result.transactionId,
        });
      }
    }

    return NextResponse.json({ received: true, paid: true });
  } catch (err) {
    logger.error('Cardcom webhook failed', { err: String(err) });
    return NextResponse.json({ error: 'webhook failed' }, { status: 400 });
  }
}
