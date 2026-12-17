/**
 * pixel2plastic Convex schema.
 *
 * Ported from the original Postgres plan in supabase/migrations/0001_init.sql.
 * Convex adds `_id` and `_creationTime` to every document automatically, so the
 * SQL `id`/`created_at` columns are dropped; `updatedAt` is kept where the app
 * mutates rows over time (orders, profiles).
 *
 * Auth: users are identified by their Clerk subject (`clerkUserId`). A `profiles`
 * row is the canonical internal user; other tables reference it by `_id`.
 */
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const tier = v.union(v.literal('free'), v.literal('pro'), v.literal('studio'));
const downloadFormat = v.union(
  v.literal('GLB'),
  v.literal('STL'),
  v.literal('OBJ'),
  v.literal('FBX'),
  v.literal('USDZ'),
);
const deliveryMode = v.union(
  v.literal('print_ship'),
  v.literal('download_once'),
  v.literal('subscription'),
);

export default defineSchema({
  profiles: defineTable({
    clerkUserId: v.string(),
    email: v.string(),
    fullName: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    updatedAt: v.optional(v.number()),
  }).index('by_clerkUserId', ['clerkUserId']),

  subscriptions: defineTable({
    userId: v.id('profiles'),
    tier,
    status: v.union(v.literal('active'), v.literal('cancelled'), v.literal('past_due')),
    // Cardcom recurring-billing token (replaces stripe_subscription_id)
    cardcomToken: v.optional(v.string()),
    cardcomTokenExpiry: v.optional(v.string()),
    downloadsUsed: v.number(),
    downloadsLimit: v.number(), // -1 = unlimited
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
    cancelledAt: v.optional(v.number()),
  }).index('by_user', ['userId']),

  models: defineTable({
    userId: v.optional(v.id('profiles')), // null for anonymous generations
    sourceImageUrl: v.string(),
    sourceImageStorageId: v.optional(v.id('_storage')),
    glbUrl: v.string(),
    glbStorageId: v.optional(v.id('_storage')),
    thumbnailUrl: v.optional(v.string()),
    name: v.string(),
    // Generation params
    style: v.optional(v.string()),
    detail: v.optional(v.string()),
    pose: v.optional(v.string()),
    magicBrushPrompt: v.optional(v.string()),
    // Tripo metadata
    tripoTaskId: v.optional(v.string()),
    volumeCm3: v.optional(v.number()),
    weightG: v.optional(v.number()),
    printTimeHours: v.optional(v.number()),
    // Versions
    parentModelId: v.optional(v.id('models')),
    regenCount: v.optional(v.number()),
  })
    .index('by_user', ['userId'])
    .index('by_tripoTaskId', ['tripoTaskId']),

  orders: defineTable({
    userId: v.optional(v.id('profiles')),
    modelId: v.id('models'),
    confirmationNumber: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('paid'),
      v.literal('in_production'),
      v.literal('shipped'),
      v.literal('delivered'),
      v.literal('cancelled'),
      v.literal('refunded'),
    ),
    deliveryMode,
    // Print options
    material: v.optional(v.string()),
    color: v.optional(v.string()),
    sizeScale: v.optional(v.number()),
    infill: v.optional(v.number()),
    // Snapshots of edit/personalize state
    optionsSnapshot: v.optional(v.any()),
    personalizeSnapshot: v.optional(v.any()),
    // Pricing (stored in agorot/cents)
    subtotalCents: v.number(),
    shippingCents: v.optional(v.number()),
    totalCents: v.number(),
    currency: v.optional(v.string()),
    // Customer
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.optional(v.string()),
    shippingAddress: v.optional(v.any()),
    notes: v.optional(v.string()),
    // Payment (Cardcom)
    cardcomLowProfileId: v.optional(v.string()),
    cardcomTransactionId: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    // Fulfillment
    printerAssigned: v.optional(v.string()),
    shippingCarrier: v.optional(v.string()),
    trackingNumber: v.optional(v.string()),
    shippedAt: v.optional(v.number()),
    deliveredAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  })
    .index('by_user', ['userId'])
    .index('by_status', ['status'])
    .index('by_confirmation', ['confirmationNumber']),

  downloads: defineTable({
    userId: v.optional(v.id('profiles')),
    modelId: v.id('models'),
    orderId: v.optional(v.id('orders')),
    subscriptionId: v.optional(v.id('subscriptions')),
    format: downloadFormat,
    commercialLicense: v.optional(v.boolean()),
    downloadUrl: v.string(),
    expiresAt: v.number(),
    downloadedCount: v.optional(v.number()),
    lastDownloadedAt: v.optional(v.number()),
  })
    .index('by_user', ['userId'])
    .index('by_model', ['modelId']),

  engravingAssets: defineTable({
    userId: v.optional(v.id('profiles')),
    orderId: v.optional(v.id('orders')),
    fileUrl: v.string(),
    fileStorageId: v.optional(v.id('_storage')),
    fileName: v.optional(v.string()),
    fileType: v.optional(v.string()),
  }).index('by_order', ['orderId']),
});
