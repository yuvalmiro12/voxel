import { replicate } from './integrations/replicate';
import { env } from './env';
import { calculatePrice, PriceBreakdown } from './mock/pricing';
import { MaterialKey } from './mock/materials';
import { MockModel } from './mock/models';
import type { Tier, DownloadFormat, DeliveryMode } from './mock/plans';
import type { ModelStyle, DetailLevel, ModelPose } from './mock/styles';

/**
 * Client-facing API seam.
 *
 * When the relevant integration is enabled (NEXT_PUBLIC_* flags), each method
 * routes to a server Route Handler that does the real work (Tripo / Convex /
 * Cardcom / Resend). When everything is off (the default), it runs the original
 * client-side mock — so mock behaviour is unchanged. This file is bundled to the
 * client, so it must NOT import server-only modules.
 */
const routeGenerate = env.replicate.enabled || env.instantmesh.enabled || env.tripo.enabled || env.convex.enabled;
const routeOrders = env.convex.enabled || env.cardcom.enabled || env.resend.enabled;
const routeBilling = env.cardcom.enabled || env.convex.enabled;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${url} failed (${res.status})`);
  return res.json() as Promise<T>;
}

export const api = {
  /** Generate a 3D model from an uploaded image. */
  generate: async (imageFile: File): Promise<MockModel> => {
    if (routeGenerate) {
      const fd = new FormData();
      fd.append('image', imageFile);
      const res = await fetch('/api/generate', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('generation failed');
      const { model } = await res.json();
      return model as MockModel;
    }
    return replicate.generate({ imageFile });
  },

  /** Regenerate with edit params. */
  regenerateModel: async (params: {
    baseImageFile?: File | null;
    style: ModelStyle;
    detail: DetailLevel;
    pose: ModelPose;
    magicBrushPrompt?: string;
  }): Promise<MockModel> => {
    if (routeGenerate) {
      const fd = new FormData();
      if (params.baseImageFile) fd.append('image', params.baseImageFile);
      fd.append('style', params.style);
      fd.append('detail', params.detail);
      fd.append('pose', params.pose);
      if (params.magicBrushPrompt) fd.append('magicBrushPrompt', params.magicBrushPrompt);
      const res = await fetch('/api/generate', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('regeneration failed');
      const { model } = await res.json();
      return model as MockModel;
    }
    return replicate.regenerate({
      imageFile: params.baseImageFile ?? undefined,
      style: params.style,
      detail: params.detail,
      magicBrushPrompt: params.magicBrushPrompt,
    });
  },

  /** Calculate price for an order. Pure function — no API call. */
  calculatePrice: (params: {
    volume_cm3: number;
    size_scale: number;
    material: MaterialKey | null;
    infill_percentage: number;
    print_time_hours: number;
    deliveryMode?: DeliveryMode;
    downloadFormat?: DownloadFormat;
    commercialUse?: boolean;
    subscriptionTier?: Tier;
    hasCreditsAvailable?: boolean;
    styleMultiplier?: number;
    detailMultiplier?: number;
  }): PriceBreakdown => {
    return calculatePrice({
      ...params,
      deliveryMode: params.deliveryMode ?? 'print_ship',
    });
  },

  /** Create a print order. */
  createOrder: async (orderData: {
    cartItem: {
      model: MockModel;
      options: {
        material: MaterialKey;
        color: string | null;
        size_scale: number;
        infill: number;
      };
      price: number;
      imagePreviewUrl: string;
    };
    customer: { name: string; email: string; phone: string; address: string; note?: string };
  }): Promise<{ orderId: string; confirmationNumber: string; checkoutUrl?: string }> => {
    if (routeOrders) {
      return postJson('/api/orders', { kind: 'print', ...orderData });
    }

    // Mock: simulate processing and synthesize identifiers client-side.
    await wait(1500);
    return {
      orderId: `ord-${Date.now()}`,
      confirmationNumber: `PXL-2024-${Math.floor(1000 + Math.random() * 9000)}`,
    };
  },

  /** Create a download order (one-time purchase). */
  createDownloadOrder: async (input: {
    modelId: string;
    format: DownloadFormat;
    commercialUse: boolean;
    price?: number;
    customer: { name: string; email: string };
  }): Promise<{ orderId: string; downloadUrl: string; checkoutUrl?: string }> => {
    if (routeOrders) {
      return postJson('/api/orders', { kind: 'download', ...input });
    }

    await wait(1500);
    return {
      orderId: `dl-${Date.now()}`,
      downloadUrl: `/mock-downloads/${input.modelId}.${input.format.toLowerCase()}`,
    };
  },

  /** Subscribe to a tier. In production opens a Cardcom checkout. */
  subscribe: async (tier: Tier): Promise<{ subscriptionId: string; checkoutUrl?: string }> => {
    if (routeBilling) {
      return postJson('/api/subscribe', { tier });
    }
    await wait(1500);
    return { subscriptionId: `sub-${Date.now()}` };
  },

  cancelSubscription: async (): Promise<{ ok: boolean }> => {
    if (routeBilling) {
      const res = await fetch('/api/subscribe', { method: 'DELETE' });
      return res.json();
    }
    await wait(800);
    return { ok: true };
  },

  claimSubscriptionDownload: async (input: {
    modelId: string;
    format: DownloadFormat;
  }): Promise<{ orderId: string; downloadUrl: string }> => {
    if (routeOrders) {
      return postJson('/api/orders', { kind: 'claim', ...input });
    }
    await wait(1000);
    return {
      orderId: `dl-sub-${Date.now()}`,
      downloadUrl: `/mock-downloads/${input.modelId}.${input.format.toLowerCase()}`,
    };
  },
};
