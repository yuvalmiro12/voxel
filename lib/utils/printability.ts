import type { ModelStyle, DetailLevel } from '@/lib/mock/styles';
import type { PersonalizeState } from '@/lib/store/personalize';

export type PrintabilityLevel = 'ready' | 'caution' | 'warning';

export interface PrintabilityCheck {
  level: PrintabilityLevel;
  score: number; // 0-100
  warnings: string[];
  recommendations: string[];
  emoji: string;
  label: string;
}

export function analyzePrintability(input: {
  style: ModelStyle;
  detail: DetailLevel;
  size_scale: number;
  material: string | null;
  personalize: PersonalizeState;
}): PrintabilityCheck {
  const warnings: string[] = [];
  const recommendations: string[] = [];
  let score = 100;

  // Detail vs material
  if (input.detail === 'high' && input.material !== 'RESIN') {
    warnings.push('פירוט גבוה דורש מדפסת רזין לתוצאה הטובה ביותר');
    recommendations.push('שקלו לבחור Resin material');
    score -= 15;
  }

  // Style warnings
  if (input.style === 'voronoi') {
    warnings.push('סטייל Voronoi עם wireframe — מבנה שביר, צריך תמיכות');
    score -= 20;
  }

  // Size warnings
  if (
    input.size_scale < 0.6 &&
    input.personalize.engravingEnabled &&
    input.personalize.engravingText.length > 15
  ) {
    warnings.push('טקסט ארוך על מודל קטן — עלול לא להיקרא');
    recommendations.push('הקטינו את הטקסט או הגדילו את המודל');
    score -= 25;
  }

  if (input.size_scale > 2 && input.material !== 'PLA') {
    recommendations.push('מודלים גדולים זולים יותר ב-PLA');
  }

  // Multi-color warnings
  if (input.personalize.multiColorEnabled && Object.keys(input.personalize.partColors).length > 4) {
    warnings.push('יותר מ-4 צבעים דורש מדפסת AMS / החלפת פילמנט ידנית');
    score -= 10;
  }

  // Engraving warnings
  if (input.personalize.engravingEnabled && !input.personalize.engravingText.trim()) {
    recommendations.push('חריטה מופעלת אבל ללא טקסט');
  }

  // Determine level
  let level: PrintabilityLevel;
  let emoji: string;
  let label: string;
  if (score >= 85) {
    level = 'ready';
    emoji = '✅';
    label = 'מוכן להדפסה';
  } else if (score >= 60) {
    level = 'caution';
    emoji = '⚠️';
    label = 'דורש תשומת לב';
  } else {
    level = 'warning';
    emoji = '🚨';
    label = 'יש בעיות פוטנציאליות';
  }

  return { level, score, warnings, recommendations, emoji, label };
}
