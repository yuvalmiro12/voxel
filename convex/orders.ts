/**
 * Print / download orders.
 *
 * `create` is called (with the user's Clerk token, if signed in) from the server
 * seam in lib/api.ts. `applyPaymentResult` is called by the Cardcom webhook route
 * and is guarded by a shared WEBHOOK_SECRET since it carries no user identity.
 */
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { profileIdForIdentity } from './users';

function makeConfirmationNumber(): string {
  const year = new Date().getFullYear();
  const n = Math.floor(1000 + Math.random() * 9000);
  return `PXL-${year}-${n}`;
}

export const create = mutation({
  args: {
    modelId: v.id('models'),
    deliveryMode: v.union(
      v.literal('print_ship'),
      v.literal('download_once'),
      v.literal('subscription'),
    ),
    material: v.optional(v.string()),
    color: v.optional(v.string()),
    sizeScale: v.optional(v.number()),
    infill: v.optional(v.number()),
    optionsSnapshot: v.optional(v.any()),
    personalizeSnapshot: v.optional(v.any()),
    subtotalCents: v.number(),
    shippingCents: v.optional(v.number()),
    totalCents: v.number(),
    currency: v.optional(v.string()),
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.optional(v.string()),
    shippingAddress: v.optional(v.any()),
    notes: v.optional(v.string()),
    cardcomLowProfileId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = (await profileIdForIdentity(ctx)) ?? undefined;
    const confirmationNumber = makeConfirmationNumber();
    const orderId = await ctx.db.insert('orders', {
      ...args,
      userId,
      confirmationNumber,
      status: 'pending',
      currency: args.currency ?? 'ILS',
      updatedAt: Date.now(),
    });
    return { orderId, confirmationNumber };
  },
});

export const getByConfirmation = query({
  args: { confirmationNumber: v.string() },
  handler: async (ctx, { confirmationNumber }) =>
    ctx.db
      .query('orders')
      .withIndex('by_confirmation', (q) => q.eq('confirmationNumber', confirmationNumber))
      .unique(),
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) return [];
    return await ctx.db
      .query('orders')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
  },
});

/**
 * Apply a verified payment result from the Cardcom webhook.
 * `secret` must match the WEBHOOK_SECRET configured in the Convex deployment.
 */
export const applyPaymentResult = mutation({
  args: {
    secret: v.string(),
    confirmationNumber: v.string(),
    status: v.union(
      v.literal('paid'),
      v.literal('cancelled'),
      v.literal('refunded'),
    ),
    cardcomTransactionId: v.optional(v.string()),
  },
  handler: async (ctx, { secret, confirmationNumber, status, cardcomTransactionId }) => {
    if (!process.env.WEBHOOK_SECRET || secret !== process.env.WEBHOOK_SECRET) {
      throw new Error('Invalid webhook secret');
    }
    const order = await ctx.db
      .query('orders')
      .withIndex('by_confirmation', (q) => q.eq('confirmationNumber', confirmationNumber))
      .unique();
    if (!order) throw new Error(`Order not found: ${confirmationNumber}`);

    await ctx.db.patch(order._id, {
      status,
      cardcomTransactionId: cardcomTransactionId ?? order.cardcomTransactionId,
      paidAt: status === 'paid' ? Date.now() : order.paidAt,
      updatedAt: Date.now(),
    });
    return order._id;
  },
});
