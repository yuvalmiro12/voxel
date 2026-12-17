import 'server-only';

/**
 * Server-side Convex access for Route Handlers and the lib/api.ts seam.
 *
 * Uses `makeFunctionReference` (string-keyed) instead of the generated
 * `convex/_generated/api`, so this file — and everything that imports it —
 * compiles BEFORE `npx convex dev` has generated any types. Function names are
 * "<file>:<export>", e.g. "orders:create".
 *
 * When a Clerk session exists, its "convex" JWT is attached so Convex functions
 * see the user via `ctx.auth.getUserIdentity()`.
 */
import { fetchMutation, fetchQuery } from 'convex/nextjs';
import { makeFunctionReference } from 'convex/server';
import { auth } from '@clerk/nextjs/server';
import { env } from '@/lib/env';

export const isConvexEnabled = env.convex.enabled;

async function nextjsOptions(): Promise<{ url?: string; token?: string }> {
  const options: { url?: string; token?: string } = { url: env.convex.url };
  if (env.clerk.enabled) {
    try {
      const session = await auth();
      const token = await session.getToken({ template: 'convex' });
      if (token) options.token = token;
    } catch {
      // No active session (e.g. anonymous request) — call Convex unauthenticated.
    }
  }
  return options;
}

export async function convexMutation<T = unknown>(
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const ref = makeFunctionReference<'mutation'>(name);
  return fetchMutation(ref, args, await nextjsOptions()) as Promise<T>;
}

export async function convexQuery<T = unknown>(
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const ref = makeFunctionReference<'query'>(name);
  return fetchQuery(ref, args, await nextjsOptions()) as Promise<T>;
}
