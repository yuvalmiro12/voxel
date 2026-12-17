/**
 * User profiles, keyed off the Clerk identity.
 *
 * `getOrCreateProfile` replaces the SQL `handle_new_user` trigger: on first call
 * it creates the profile AND a default `free` subscription.
 */
import { query, mutation } from './_generated/server';
import type { QueryCtx, MutationCtx } from './_generated/server';
import type { Id } from './_generated/dataModel';

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

/** Resolve the current Clerk user's profile id, or null if not signed in / no profile yet. */
export async function profileIdForIdentity(ctx: QueryCtx | MutationCtx): Promise<Id<'profiles'> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const profile = await ctx.db
    .query('profiles')
    .withIndex('by_clerkUserId', (q) => q.eq('clerkUserId', identity.subject))
    .unique();
  return profile?._id ?? null;
}

/** The signed-in user's profile (or null). Read-only. */
export const currentProfile = query({
  args: {},
  handler: async (ctx) => {
    const id = await profileIdForIdentity(ctx);
    return id ? await ctx.db.get(id) : null;
  },
});

/** Idempotently create the profile + free subscription for the signed-in Clerk user. */
export const getOrCreateProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const existing = await ctx.db
      .query('profiles')
      .withIndex('by_clerkUserId', (q) => q.eq('clerkUserId', identity.subject))
      .unique();
    if (existing) return existing._id;

    const profileId = await ctx.db.insert('profiles', {
      clerkUserId: identity.subject,
      email: identity.email ?? '',
      fullName: identity.name,
      updatedAt: Date.now(),
    });

    const now = Date.now();
    await ctx.db.insert('subscriptions', {
      userId: profileId,
      tier: 'free',
      status: 'active',
      downloadsUsed: 0,
      downloadsLimit: 1,
      currentPeriodStart: now,
      currentPeriodEnd: now + MONTH_MS,
    });

    return profileId;
  },
});
