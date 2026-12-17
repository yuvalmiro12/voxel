import 'server-only';

/**
 * Convex integration — domain-level helpers over the typed server caller.
 * SERVER ONLY (imports lib/convex/server.ts). Imported by Route Handlers, never
 * by lib/api.ts (which is also bundled to the client).
 *
 * Replaces the former Supabase integration. Function names are "<file>:<export>".
 */
import { convexMutation, convexQuery, isConvexEnabled } from '@/lib/convex/server';

export interface PersistModelInput {
  sourceImageUrl: string;
  glbUrl: string;
  name: string;
  thumbnailUrl?: string;
  style?: string;
  detail?: string;
  pose?: string;
  magicBrushPrompt?: string;
  tripoTaskId?: string;
  volumeCm3?: number;
  weightG?: number;
  printTimeHours?: number;
}

export interface CreateOrderInput {
  modelId: string;
  deliveryMode: 'print_ship' | 'download_once' | 'subscription';
  material?: string;
  color?: string;
  sizeScale?: number;
  infill?: number;
  optionsSnapshot?: unknown;
  personalizeSnapshot?: unknown;
  subtotalCents: number;
  shippingCents?: number;
  totalCents: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  notes?: string;
  cardcomLowProfileId?: string;
}

export const convex = {
  enabled: isConvexEnabled,

  /** Persist a generated model. Returns the new model id. */
  persistModel(input: PersistModelInput): Promise<string> {
    return convexMutation<string>('models:create', { ...input });
  },

  /** Create an order. Returns { orderId, confirmationNumber }. */
  createOrder(input: CreateOrderInput): Promise<{ orderId: string; confirmationNumber: string }> {
    return convexMutation('orders:create', { ...input });
  },

  getOrderByConfirmation(confirmationNumber: string): Promise<unknown> {
    return convexQuery('orders:getByConfirmation', { confirmationNumber });
  },

  /** Apply a verified payment result from the Cardcom webhook (guarded by secret). */
  applyPaymentResult(input: {
    confirmationNumber: string;
    status: 'paid' | 'cancelled' | 'refunded';
    cardcomTransactionId?: string;
  }): Promise<string> {
    return convexMutation<string>('orders:applyPaymentResult', {
      ...input,
      secret: process.env.WEBHOOK_SECRET ?? '',
    });
  },

  /** Upgrade/renew a subscription after a verified Cardcom payment (guarded by secret). */
  upsertSubscription(input: {
    clerkUserId: string;
    tier: 'free' | 'pro' | 'studio';
    cardcomToken?: string;
    cardcomTokenExpiry?: string;
  }): Promise<string> {
    return convexMutation<string>('subscriptions:upsertFromPayment', {
      ...input,
      secret: process.env.WEBHOOK_SECRET ?? '',
    });
  },
};
