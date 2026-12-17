import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Tier, PLANS } from '@/lib/mock/plans';

interface SubscriptionState {
  tier: Tier;
  downloadsUsed: number;
  renewsAt: string | null;
  subscribedAt: string | null;

  subscribe: (tier: Tier) => void;
  consumeDownload: () => boolean;
  cancel: () => void;
  reset: () => void;
}

function nextMonthIso(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      tier: 'free',
      downloadsUsed: 0,
      renewsAt: null,
      subscribedAt: null,

      subscribe: (tier) => {
        set({
          tier,
          downloadsUsed: 0,
          subscribedAt: new Date().toISOString(),
          renewsAt: tier === 'free' ? null : nextMonthIso(),
        });
      },

      consumeDownload: () => {
        const { tier, downloadsUsed } = get();
        const plan = PLANS[tier];
        if (plan.downloads === -1) {
          set({ downloadsUsed: downloadsUsed + 1 });
          return true;
        }
        if (downloadsUsed >= plan.downloads) return false;
        set({ downloadsUsed: downloadsUsed + 1 });
        return true;
      },

      cancel: () => {
        set({ tier: 'free', renewsAt: null, subscribedAt: null });
      },

      reset: () => {
        set({ tier: 'free', downloadsUsed: 0, renewsAt: null, subscribedAt: null });
      },
    }),
    { name: 'pixel2plastic-subscription' }
  )
);

export function getRemainingDownloads(tier: Tier, used: number): number {
  const plan = PLANS[tier];
  if (plan.downloads === -1) return -1; // unlimited
  return Math.max(0, plan.downloads - used);
}
