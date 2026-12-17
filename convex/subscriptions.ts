/**
 * Subscriptions. One row per user (created as `free` by getOrCreateProfile).
 * `upsertFromPayment` is driven by the Cardcom webhook after a successful
 * subscription charge; it is guarded by the shared WEBHOOK_SECRET.
 */
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { profileIdForIdentity } from './users';

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

const tier = v.union(v.literal('free'), v.literal('pro'), v.literal('studio'));

/** Download allowance per tier (-1 = unlimited). Mirrors lib/mock/plans.ts. */
const DOWNLOAD_LIMITS: Record<'free' | 'pro' | 'studio', number> = {
  free: 1,
  pro: 25,
  studio: -1,
};

export const getMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) return null;
    return await ctx.db
      .query('subscriptions')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
  },
});

/** Consume one download from the allowance. Returns false if none remain. */
export const consumeDownload = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) throw new Error('Not authenticated');
    const sub = await ctx.db
      .query('subscriptions')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
    if (!sub) throw new Error('No subscription');

    const unlimited = sub.downloadsLimit === -1;
    if (!unlimited && sub.downloadsUsed >= sub.downloadsLimit) return false;
    await ctx.db.patch(sub._id, { downloadsUsed: sub.downloadsUsed + 1 });
    return true;
  },
});

export const cancel = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) throw new Error('Not authenticated');
    const sub = await ctx.db
      .query('subscriptions')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
    if (!sub) throw new Error('No subscription');
    await ctx.db.patch(sub._id, { status: 'cancelled', cancelledAt: Date.now() });
    return { ok: true };
  },
});

/**
 * Upgrade/renew a subscription after a verified Cardcom payment.
 * Keyed by confirmation/customer email since the webhook has no user identity.
 */
export const upsertFromPayment = mutation({
  args: {
    secret: v.string(),
    clerkUserId: v.string(),
    tier,
    cardcomToken: v.optional(v.string()),
    cardcomTokenExpiry: v.optional(v.string()),
  },
  handler: async (ctx, { secret, clerkUserId, tier: newTier, cardcomToken, cardcomTokenExpiry }) => {
    if (!process.env.WEBHOOK_SECRET || secret !== process.env.WEBHOOK_SECRET) {
      throw new Error('Invalid webhook secret');
    }
    const profile = await ctx.db
      .query('profiles')
      .withIndex('by_clerkUserId', (q) => q.eq('clerkUserId', clerkUserId))
      .unique();
    if (!profile) throw new Error(`Profile not found: ${clerkUserId}`);

    const now = Date.now();
    const sub = await ctx.db
      .query('subscriptions')
      .withIndex('by_user', (q) => q.eq('userId', profile._id))
      .unique();

    const fields = {
      tier: newTier,
      status: 'active' as const,
      cardcomToken,
      cardcomTokenExpiry,
      downloadsLimit: DOWNLOAD_LIMITS[newTier],
      currentPeriodStart: now,
      currentPeriodEnd: now + MONTH_MS,
      cancelledAt: undefined,
    };

    if (sub) {
      await ctx.db.patch(sub._id, fields);
      return sub._id;
    }
    return await ctx.db.insert('subscriptions', {
      userId: profile._id,
      downloadsUsed: 0,
      ...fields,
    });
  },
});
