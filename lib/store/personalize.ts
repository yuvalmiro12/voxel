import { create } from 'zustand';
import { EngravingFont, EngravingPosition, EngravingStyle } from '@/lib/mock/personalize';

export interface PersonalizeState {
  // Multi-color
  multiColorEnabled: boolean;
  partColors: Record<string, string>; // partKey -> colorId

  // Engraving
  engravingEnabled: boolean;
  engravingText: string;
  engravingFont: EngravingFont;
  engravingPosition: EngravingPosition;
  engravingStyle: EngravingStyle;

  // Logo
  logoEnabled: boolean;
  logoDataUrl: string | null;
  logoFileName: string | null;
  logoPosition: EngravingPosition;
}

interface PersonalizeStore extends PersonalizeState {
  toggleMultiColor: () => void;
  setPartColor: (partKey: string, colorId: string) => void;

  toggleEngraving: () => void;
  setEngravingText: (text: string) => void;
  setEngravingFont: (font: EngravingFont) => void;
  setEngravingPosition: (pos: EngravingPosition) => void;
  setEngravingStyle: (style: EngravingStyle) => void;

  toggleLogo: () => void;
  setLogo: (dataUrl: string | null, fileName: string | null) => void;
  setLogoPosition: (pos: EngravingPosition) => void;

  reset: () => void;
}

const defaults: PersonalizeState = {
  multiColorEnabled: false,
  partColors: {},
  engravingEnabled: false,
  engravingText: '',
  engravingFont: 'modern',
  engravingPosition: 'front',
  engravingStyle: 'embossed',
  logoEnabled: false,
  logoDataUrl: null,
  logoFileName: null,
  logoPosition: 'front',
};

export const usePersonalizeStore = create<PersonalizeStore>((set) => ({
  ...defaults,

  toggleMultiColor: () => set((s) => ({ multiColorEnabled: !s.multiColorEnabled })),
  setPartColor: (partKey, colorId) =>
    set((s) => ({ partColors: { ...s.partColors, [partKey]: colorId } })),

  toggleEngraving: () => set((s) => ({ engravingEnabled: !s.engravingEnabled })),
  setEngravingText: (text) => set({ engravingText: text.slice(0, 30) }),
  setEngravingFont: (font) => set({ engravingFont: font }),
  setEngravingPosition: (pos) => set({ engravingPosition: pos }),
  setEngravingStyle: (style) => set({ engravingStyle: style }),

  toggleLogo: () => set((s) => ({ logoEnabled: !s.logoEnabled })),
  setLogo: (dataUrl, fileName) => set({ logoDataUrl: dataUrl, logoFileName: fileName }),
  setLogoPosition: (pos) => set({ logoPosition: pos }),

  reset: () => set({ ...defaults }),
}));

// Helper: compute price addon based on current personalize state
export function calculatePersonalizeAddon(state: PersonalizeState): number {
  let addon = 0;
  if (state.multiColorEnabled && Object.keys(state.partColors).length > 0) addon += 40;
  if (state.engravingEnabled && state.engravingText.trim().length > 0) addon += 15;
  if (state.logoEnabled && state.logoDataUrl) addon += 25;
  return addon;
}
