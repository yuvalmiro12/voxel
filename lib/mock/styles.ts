export type ModelStyle = 'realistic' | 'lego' | 'voxel' | 'voronoi' | 'cartoon' | 'sculpture';
export type DetailLevel = 'low' | 'standard' | 'high';
export type ModelPose = 'default' | 'standing' | 'sitting' | 'action';

export interface StyleOption {
  key: ModelStyle;
  labelHe: string;
  labelEn: string;
  emoji: string;
  description: string;
  // priceMultiplier so we can adjust the print price for premium styles
  priceMultiplier: number;
}

export const STYLES: StyleOption[] = [
  { key: 'realistic', labelHe: 'ריאליסטי', labelEn: 'Realistic', emoji: '🎯', description: 'ברירת מחדל', priceMultiplier: 1.0 },
  { key: 'lego', labelHe: 'לגו', labelEn: 'Lego', emoji: '🧱', description: 'בלוקים מרובעים', priceMultiplier: 1.15 },
  { key: 'voxel', labelHe: 'וקסל', labelEn: 'Voxel', emoji: '🟦', description: 'פיקסלי תלת-מימדי', priceMultiplier: 1.1 },
  { key: 'voronoi', labelHe: 'רשת', labelEn: 'Voronoi', emoji: '🕸️', description: 'דפוס אמנותי', priceMultiplier: 1.25 },
  { key: 'cartoon', labelHe: 'קומיקס', labelEn: 'Cartoon', emoji: '🎭', description: 'סטייל מצויר', priceMultiplier: 1.1 },
  { key: 'sculpture', labelHe: 'פסל', labelEn: 'Sculpture', emoji: '🗿', description: 'אבן/שיש', priceMultiplier: 1.2 },
];

export const DETAIL_LEVELS: { key: DetailLevel; labelHe: string; labelEn: string; faces: string; priceMultiplier: number }[] = [
  { key: 'low', labelHe: 'נמוך', labelEn: 'Low-poly', faces: '~5K פאות', priceMultiplier: 0.85 },
  { key: 'standard', labelHe: 'רגיל', labelEn: 'Standard', faces: '~50K פאות', priceMultiplier: 1.0 },
  { key: 'high', labelHe: 'גבוה', labelEn: 'High detail', faces: '500K פאות', priceMultiplier: 1.35 },
];

export const POSES: { key: ModelPose; labelHe: string; labelEn: string; emoji: string }[] = [
  { key: 'default', labelHe: 'מקור', labelEn: 'Original', emoji: '🎁' },
  { key: 'standing', labelHe: 'עומד', labelEn: 'Standing', emoji: '🧍' },
  { key: 'sitting', labelHe: 'יושב', labelEn: 'Sitting', emoji: '🪑' },
  { key: 'action', labelHe: 'פעולה', labelEn: 'Action', emoji: '🏃' },
];

export function getStyle(key: ModelStyle): StyleOption {
  return STYLES.find((s) => s.key === key) ?? STYLES[0];
}

export function getDetail(key: DetailLevel) {
  return DETAIL_LEVELS.find((d) => d.key === key) ?? DETAIL_LEVELS[1];
}
