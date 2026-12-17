import { create } from 'zustand';
import { ModelStyle, DetailLevel, ModelPose } from '@/lib/mock/styles';

export interface EditState {
  style: ModelStyle;
  detail: DetailLevel;
  pose: ModelPose;
  magicBrushPrompt: string;
  // Dirty flag: true when user has changed something but not yet regenerated
  isDirty: boolean;
  // Count of regenerations done for this image
  regenCount: number;
}

interface EditStore extends EditState {
  setStyle: (style: ModelStyle) => void;
  setDetail: (detail: DetailLevel) => void;
  setPose: (pose: ModelPose) => void;
  setMagicBrushPrompt: (prompt: string) => void;
  markClean: () => void;
  incrementRegen: () => void;
  resetEdits: () => void;
}

const defaults: EditState = {
  style: 'realistic',
  detail: 'standard',
  pose: 'default',
  magicBrushPrompt: '',
  isDirty: false,
  regenCount: 0,
};

export const useEditingStore = create<EditStore>((set) => ({
  ...defaults,

  setStyle: (style) => set((s) => ({ style, isDirty: s.style !== style || s.isDirty })),
  setDetail: (detail) => set((s) => ({ detail, isDirty: s.detail !== detail || s.isDirty })),
  setPose: (pose) => set((s) => ({ pose, isDirty: s.pose !== pose || s.isDirty })),
  setMagicBrushPrompt: (magicBrushPrompt) =>
    set({ magicBrushPrompt, isDirty: magicBrushPrompt.trim().length > 0 }),

  markClean: () => set({ isDirty: false }),
  incrementRegen: () => set((s) => ({ regenCount: s.regenCount + 1 })),
  resetEdits: () => set({ ...defaults, regenCount: 0 }),
}));
