export type Tier = 'free' | 'pro' | 'studio';

export type DownloadFormat = 'GLB' | 'STL' | 'OBJ' | 'FBX' | 'USDZ';

export type DeliveryMode = 'print_ship' | 'download_once' | 'subscription';

export interface Plan {
  tier: Tier;
  name: string;
  nameHe: string;
  priceMonth: number;
  priceYear: number;
  downloads: number; // -1 = unlimited
  formats: DownloadFormat[];
  commercial: boolean;
  badge: string | null;
  badgeHe: string | null;
  tagline: string;
  taglineHe: string;
  features: { en: string; he: string }[];
  highlighted?: boolean;
}

export const PLANS: Record<Tier, Plan> = {
  free: {
    tier: 'free',
    name: 'Free',
    nameHe: 'חינם',
    priceMonth: 0,
    priceYear: 0,
    downloads: 1,
    formats: ['GLB'],
    commercial: false,
    badge: null,
    badgeHe: null,
    tagline: 'Try it out',
    taglineHe: 'נסו בחינם',
    features: [
      { en: '1 download per month', he: 'הורדה אחת בחודש' },
      { en: 'GLB format only', he: 'פורמט GLB בלבד' },
      { en: 'Personal use only', he: 'שימוש אישי בלבד' },
      { en: 'Standard quality', he: 'איכות סטנדרטית' },
      { en: 'Watermarked preview', he: 'תצוגה מקדימה עם סימן מים' },
    ],
  },
  pro: {
    tier: 'pro',
    name: 'Pro',
    nameHe: 'מקצועי',
    priceMonth: 69,
    priceYear: 690,
    downloads: 25,
    formats: ['GLB', 'STL', 'OBJ'],
    commercial: false,
    badge: 'Most Popular',
    badgeHe: 'הכי פופולרי',
    tagline: 'For makers & hobbyists',
    taglineHe: 'ליצרנים והובאיסטים',
    highlighted: true,
    features: [
      { en: '25 downloads per month', he: '25 הורדות בחודש' },
      { en: 'GLB, STL & OBJ formats', he: '3 פורמטים: GLB, STL, OBJ' },
      { en: 'High quality models', he: 'איכות גבוהה' },
      { en: 'Priority generation queue', he: 'תור עדיפות ליצירה' },
      { en: 'Email support', he: 'תמיכה במייל' },
      { en: 'No watermark', he: 'ללא סימן מים' },
    ],
  },
  studio: {
    tier: 'studio',
    name: 'Studio',
    nameHe: 'סטודיו',
    priceMonth: 149,
    priceYear: 1490,
    downloads: -1,
    formats: ['GLB', 'STL', 'OBJ', 'FBX', 'USDZ'],
    commercial: true,
    badge: 'For business',
    badgeHe: 'לעסקים',
    tagline: 'For studios & teams',
    taglineHe: 'לסטודיואים וצוותים',
    features: [
      { en: 'Unlimited downloads', he: 'ללא הגבלת הורדות' },
      { en: 'All 5 formats incl. FBX & USDZ', he: '5 פורמטים כולל FBX ו-USDZ' },
      { en: 'Commercial license', he: 'רישיון מסחרי מלא' },
      { en: 'API access', he: 'גישת API' },
      { en: 'VIP support', he: 'תמיכת VIP' },
      { en: 'AR-ready USDZ exports', he: 'USDZ ל-AR' },
    ],
  },
};

export const ALL_FORMATS: DownloadFormat[] = ['GLB', 'STL', 'OBJ', 'FBX', 'USDZ'];

export function getPlan(tier: Tier): Plan {
  return PLANS[tier];
}

export function canExportFormat(tier: Tier, format: DownloadFormat): boolean {
  return PLANS[tier].formats.includes(format);
}
