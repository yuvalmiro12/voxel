/**
 * Clerk proxy (Next.js 16's renamed "middleware") — protects authenticated
 * routes (currently /account).
 *
 * Guarded: when Clerk is not enabled/configured (the default mock mode), this is
 * a pass-through so `npm run dev` works with no keys. clerkMiddleware() is only
 * constructed when enabled, since it requires a publishable key at request time.
 */
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest, type NextFetchEvent } from 'next/server';
import { env } from '@/lib/env';

const isProtectedRoute = createRouteMatcher(['/account(.*)']);

const clerk = env.clerk.enabled
  ? clerkMiddleware(async (auth, req) => {
      if (isProtectedRoute(req)) await auth.protect();
    })
  : null;

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!clerk) return NextResponse.next();
  return clerk(req, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
