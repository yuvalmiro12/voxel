import { create } from 'zustand';
import { MockModel } from '@/lib/mock/models';
import { MaterialKey } from '@/lib/mock/materials';
import type { DownloadFormat, DeliveryMode as PlansDeliveryMode } from '@/lib/mock/plans';

export type StudioState =
  | 'idle'
  | 'uploading'
  | 'generating'
  | 'ready'
  | 'error';

export type DeliveryMode = PlansDeliveryMode;

export interface PrintOptions {
  size_scale: number;
  sizePreset: 'small' | 'medium' | 'large' | 'custom';
  material: MaterialKey | null;
  color: string | null;
  infill: number;
  deliveryMode: DeliveryMode;
  downloadFormat: DownloadFormat;
  commercialUse: boolean;
}

interface StudioStore {
  state: StudioState;
  imageFile: File | null;
  imagePreviewUrl: string | null;
  model: MockModel | null;
  options: PrintOptions;
  generationStep: number;
  error: string | null;
  /** Bounding-box proportions of the loaded mesh (mesh units) */
  realDims: { x: number; y: number; z: number } | null;
  /** Is the mesh 2-manifold (printable without repair)? null until analyzed */
  watertight: boolean | null;

  setImage: (file: File, previewUrl: string) => void;
  setGenerating: () => void;
  setRegenerating: () => void;
  setGenerationStep: (step: number) => void;
  setModel: (model: MockModel) => void;
  loadFromLibrary: (model: MockModel, thumbnailUrl: string) => void;
  setMeshAnalysis: (a: {
    volumeCm3At10cm: number;
    dims: { x: number; y: number; z: number };
    watertight: boolean;
  }) => void;
  setError: (error: string) => void;
  updateOptions: (opts: Partial<PrintOptions>) => void;
  reset: () => void;
}

const defaultOptions: PrintOptions = {
  size_scale: 1.0,
  sizePreset: 'medium',
  material: null,
  color: null,
  infill: 30,
  deliveryMode: 'print_ship',
  downloadFormat: 'GLB',
  commercialUse: false,
};

export const useStudioStore = create<StudioStore>((set) => ({
  state: 'idle',
  imageFile: null,
  imagePreviewUrl: null,
  model: null,
  options: defaultOptions,
  generationStep: 0,
  error: null,
  realDims: null,
  watertight: null,

  setImage: (file, previewUrl) =>
    set({ imageFile: file, imagePreviewUrl: previewUrl, state: 'uploading', error: null }),

  setGenerating: () => set({ state: 'generating', generationStep: 0 }),

  setRegenerating: () => set({ state: 'generating', generationStep: 0 }),

  setGenerationStep: (step) => set({ generationStep: step }),

  setModel: (model) =>
    set({ model, state: 'ready', generationStep: 4 }),

  loadFromLibrary: (model, thumbnailUrl) =>
    set({ model, state: 'ready', generationStep: 4, imagePreviewUrl: thumbnailUrl, imageFile: null, error: null, realDims: null, watertight: null }),

  // Overwrites the mock volume/weight/time placeholders with numbers computed
  // from the actual mesh. volumeCm3At10cm = physical volume when the model is
  // printed 10cm tall (the pricing convention: size_scale 1.0 ↔ 10cm height).
  setMeshAnalysis: ({ volumeCm3At10cm, dims, watertight }) =>
    set((s) => {
      const grams = volumeCm3At10cm * 1.24 * 0.3; // PLA density × 30% infill
      return {
        realDims: dims,
        watertight,
        model: s.model
          ? {
              ...s.model,
              volume_cm3: Math.round(volumeCm3At10cm * 10) / 10,
              weight_g: Math.round(grams),
              print_time_hours: Math.max(0.5, Math.round((grams / 15) * 10) / 10), // ~15g/hour
            }
          : s.model,
      };
    }),

  setError: (error) => set({ error, state: 'error' }),

  updateOptions: (opts) =>
    set((s) => ({ options: { ...s.options, ...opts } })),

  reset: () =>
    set({
      state: 'idle',
      imageFile: null,
      imagePreviewUrl: null,
      model: null,
      options: defaultOptions,
      generationStep: 0,
      error: null,
      realDims: null,
      watertight: null,
    }),
}));
