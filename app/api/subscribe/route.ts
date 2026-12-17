import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { cardcom } from '@/lib/integrations/cardcom';
import { convex } from '@/lib/integrations/convex';
import { convexMutation } from '@/lib/convex/server';
import { PLANS, type Tier } from '@/lib/mock/plans';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

/**
 * Start a subscription: opens a Cardcom checkout that charges the monthly price
 * AND creates a recurring-billing token. The Clerk user id is encoded in the
 * ReturnValue ("sub|<tier>|<clerkUserId>") so the webhook can upgrade the right
 * profile after the charge is verified.
 */
export async function POST(req: NextRequest) {
  try {
    const { tier } = (await req.json()) as { tier: Tier };
    const plan = PLANS[tier];
    if (!plan || tier === 'free') {
      return NextResponse.json({ error: 'invalid tier' }, { status: 400 });
    }

    let clerkUserId = '';
    if (env.clerk.enabled) {
      const { userId } = await auth();
      if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
      clerkUserId = userId;
    }

    let checkoutUrl: string | undefined;
    if (cardcom.enabled) {
      const checkout = await cardcom.createCheckout({
        amount: plan.priceMonth,
        returnValue: `sub|${tier}|${clerkUserId}`,
        productName: `pixel2plastic ${plan.name}`,
        createToken: true,
        successUrl: `${env.appUrl}/account?subscribed=1`,
        failedUrl: `${env.appUrl}/pricing`,
        webhookUrl: `${env.appUrl}/api/webhooks/cardcom`,
      });
      checkoutUrl = checkout.url;
    }

    return NextResponse.json({ subscriptionId: `sub-${Date.now()}`, checkoutUrl });
  } catch (err) {
    logger.error('subscribe route failed', { err: String(err) });
    return NextResponse.json({ error: 'subscribe failed' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    if (convex.enabled) await convexMutation('subscriptions:cancel', {});
    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.error('cancel subscription failed', { err: String(err) });
    return NextResponse.json({ error: 'cancel failed' }, { status: 500 });
  }
}
