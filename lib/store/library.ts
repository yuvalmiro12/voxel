import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface SavedModel {
  id: string;
  modelUrl: string;
  name: string;
  thumbnailUrl: string; // The original photo
  createdAt: number;
  // Snapshot of edit state when created
  style?: string;
  detail?: string;
  pose?: string;
  // Metadata
  volume_cm3?: number;
  weight_g?: number;
  print_time_hours?: number;
}

export interface SavedOrder {
  id: string;
  confirmationNumber: string;
  type: 'print_ship' | 'download_once' | 'subscription_claim';
  modelId: string;
  modelName: string;
  modelUrl: string;
  thumbnailUrl?: string;
  price: number;
  status: 'pending' | 'paid' | 'in_production' | 'shipped' | 'delivered';
  // Customer info (for print orders)
  customerName?: string;
  customerEmail?: string;
  customerAddress?: string;
  // Print options snapshot
  printOptions?: {
    material?: string;
    color?: string;
    size_scale?: number;
    infill?: number;
  };
  personalize?: {
    engravingText?: string;
    engravingFont?: string;
    engravingPosition?: string;
    multiColorParts?: Record<string, string>;
    logoUrl?: string;
  };
  createdAt: number;
}

interface LibraryStore {
  models: SavedModel[];
  orders: SavedOrder[];
  addModel: (model: Omit<SavedModel, 'id' | 'createdAt'>) => string;
  addOrder: (order: Omit<SavedOrder, 'id' | 'createdAt' | 'confirmationNumber'>) => SavedOrder;
  updateOrderStatus: (id: string, status: SavedOrder['status']) => void;
  removeModel: (id: string) => void;
  removeOrder: (id: string) => void;
  clearAll: () => void;
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set) => ({
      models: [],
      orders: [],

      addModel: (model) => {
        const id = `model-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((s) => ({
          models: [{ ...model, id, createdAt: Date.now() }, ...s.models].slice(0, 50),
        }));
        return id;
      },

      addOrder: (order) => {
        const id = `order-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const confirmationNumber = `PXL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const fullOrder: SavedOrder = {
          ...order,
          id,
          confirmationNumber,
          createdAt: Date.now(),
        };
        set((s) => ({ orders: [fullOrder, ...s.orders].slice(0, 100) }));
        return fullOrder;
      },

      updateOrderStatus: (id, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),

      removeModel: (id) => set((s) => ({ models: s.models.filter((m) => m.id !== id) })),
      removeOrder: (id) => set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),
      clearAll: () => set({ models: [], orders: [] }),
    }),
    {
      name: 'pixel2plastic-library',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : (undefined as never)
      ),
    }
  )
);
