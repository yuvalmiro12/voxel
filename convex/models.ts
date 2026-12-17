/**
 * Generated 3D models. A model may be anonymous (no userId) or owned by the
 * signed-in user. The studio persists each successful generation here.
 */
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { profileIdForIdentity } from './users';

export const create = mutation({
  args: {
    sourceImageUrl: v.string(),
    sourceImageStorageId: v.optional(v.id('_storage')),
    glbUrl: v.string(),
    glbStorageId: v.optional(v.id('_storage')),
    thumbnailUrl: v.optional(v.string()),
    name: v.string(),
    style: v.optional(v.string()),
    detail: v.optional(v.string()),
    pose: v.optional(v.string()),
    magicBrushPrompt: v.optional(v.string()),
    tripoTaskId: v.optional(v.string()),
    volumeCm3: v.optional(v.number()),
    weightG: v.optional(v.number()),
    printTimeHours: v.optional(v.number()),
    parentModelId: v.optional(v.id('models')),
  },
  handler: async (ctx, args) => {
    const userId = (await profileIdForIdentity(ctx)) ?? undefined;
    return await ctx.db.insert('models', { ...args, userId, regenCount: 0 });
  },
});

export const getById = query({
  args: { id: v.id('models') },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await profileIdForIdentity(ctx);
    if (!userId) return [];
    return await ctx.db
      .query('models')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
  },
});
