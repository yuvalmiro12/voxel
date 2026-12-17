import { COLORS } from './materials';

export type EngravingFont = 'modern' | 'classic' | 'bold' | 'handwriting';
export type EngravingPosition = 'front' | 'back' | 'bottom' | 'top';
export type EngravingStyle = 'embossed' | 'engraved';

export interface ModelPart {
  key: string;
  labelHe: string;
  labelEn: string;
  emoji: string;
}

export const MODEL_PARTS: ModelPart[] = [
  { key: 'head', labelHe: 'ראש', labelEn: 'Head', emoji: '🧠' },
  { key: 'body', labelHe: 'גוף', labelEn: 'Body', emoji: '👤' },
  { key: 'limbs', labelHe: 'ידיים ורגליים', labelEn: 'Limbs', emoji: '🦾' },
  { key: 'accessories', labelHe: 'אביזרים', labelEn: 'Accessories', emoji: '👑' },
  { key: 'base', labelHe: 'בסיס', labelEn: 'Base', emoji: '🟫' },
];

export const ENGRAVING_FONTS: { key: EngravingFont; labelHe: string; labelEn: string; preview: string; cssFamily: string }[] = [
  { key: 'modern', labelHe: 'מודרני', labelEn: 'Modern', preview: 'Aa', cssFamily: 'Inter, sans-serif' },
  { key: 'classic', labelHe: 'קלאסי', labelEn: 'Classic', preview: 'Aa', cssFamily: 'Georgia, serif' },
  { key: 'bold', labelHe: 'מודגש', labelEn: 'Bold', preview: 'Aa', cssFamily: 'Inter Black, sans-serif' },
  { key: 'handwriting', labelHe: 'כתב יד', labelEn: 'Handwriting', preview: 'Aa', cssFamily: 'Brush Script MT, cursive' },
];

export const ENGRAVING_POSITIONS: { key: EngravingPosition; labelHe: string; labelEn: string; emoji: string }[] = [
  { key: 'front', labelHe: 'קדמי', labelEn: 'Front', emoji: '⬆️' },
  { key: 'back', labelHe: 'אחורי', labelEn: 'Back', emoji: '⬇️' },
  { key: 'bottom', labelHe: 'תחתון', labelEn: 'Bottom', emoji: '⬛' },
  { key: 'top', labelHe: 'עליון', labelEn: 'Top', emoji: '⬜' },
];

export const PERSONALIZE_PRICES = {
  multiColor: 40,
  engraving: 15,
  logo: 25,
};

export { COLORS };
