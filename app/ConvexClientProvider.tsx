'use client';

/**
 * Wraps the app in Clerk + Convex providers — but ONLY when both are enabled and
 * configured. In mock mode (the default) it renders children untouched, so the
 * app boots with zero keys and no provider overhead.
 *
 * Pattern per https://docs.convex.dev/auth/clerk — ConvexProviderWithClerk must
 * live in a Client Component and receives Clerk's useAuth.
 */
import type { ReactNode } from 'react';
import { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { ClerkProvider, useAuth } from '@clerk/nextjs';
import { env } from '@/lib/env';

const enabled = env.convex.enabled && env.clerk.enabled;

// Create the client once, outside the component, so the WebSocket isn't recreated on re-render.
const convex = enabled && env.convex.url ? new ConvexReactClient(env.convex.url) : null;

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  if (!enabled || !convex) return <>{children}</>;

  return (
    <ClerkProvider publishableKey={env.clerk.publishableKey}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
