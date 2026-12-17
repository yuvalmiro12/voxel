import { create } from 'zustand';
import { MockModel } from '@/lib/mock/models';
import { PrintOptions } from './studio';

export interface CartItem {
  id: string;
  model: MockModel;
  options: PrintOptions;
  price: number;
  imagePreviewUrl: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => string;
  removeItem: (id: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  addItem: (item) => {
    const id = `item-${Date.now()}`;
    set((s) => ({ items: [...s.items, { ...item, id }] }));
    return id;
  },
  removeItem: (id) =>
    set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),
}));
