/**
 * Download delivery records (which file a user is entitled to, and for how long).
 */
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { profileIdForIdentity } from './users';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const create = mutation({
  args: {
    modelId: v.id('models'),
    orderId: v.optional(v.id('orders')),
    subscriptionId: v.optional(v.id('subscriptions')),
    format: v.union(
      v.literal('GLB'),
      v.literal('STL'),
      v.literal('OBJ'),
      v.literal('FBX'),
      v.literal('USDZ'),
    ),
    commercialLicense: v.optional(v.boolean()),
    downloadUrl: v.string(),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = (await profileIdForIdentity(ctx)) ?? undefined;
    const { expiresAt, ...rest } = args;
    return await ctx.db.insert('downloads', {
      ...rest,
      userId,
      expiresAt: expiresAt ?? Date.now() + SEVEN_DAYS_MS,
      downloadedCount: 0,
    });
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) return [];
    return await ctx.db
      .query('downloads')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
  },
});
