export type MaterialKey = 'PLA' | 'PLA_PLUS' | 'PETG' | 'RESIN';

export interface Material {
  key: MaterialKey;
  labelKey: string;
  description: string;
  cost_per_gram: number;
  markup: number;
  badge?: string;
  features: string[];
}

export const MATERIALS: Record<MaterialKey, Material> = {
  PLA: {
    key: 'PLA',
    labelKey: 'materialPLA',
    description: 'Great for most objects. Biodegradable and easy to print.',
    cost_per_gram: 0.15,
    markup: 1.0,
    features: ['Most colors available', 'Biodegradable', 'Lightweight'],
  },
  PLA_PLUS: {
    key: 'PLA_PLUS',
    labelKey: 'materialPLAPlus',
    description: 'Stronger and more durable than standard PLA.',
    cost_per_gram: 0.22,
    markup: 1.2,
    badge: 'Popular',
    features: ['2x stronger', 'Better finish', 'Impact resistant'],
  },
  PETG: {
    key: 'PETG',
    labelKey: 'materialPETG',
    description: 'Heat and moisture resistant. Good for functional parts.',
    cost_per_gram: 0.30,
    markup: 1.3,
    features: ['Heat resistant', 'Moisture resistant', 'Food-safe available'],
  },
  RESIN: {
    key: 'RESIN',
    labelKey: 'materialResin',
    description: 'Highest detail. Perfect for small, intricate objects.',
    cost_per_gram: 0.80,
    markup: 1.5,
    badge: 'Premium',
    features: ['Highest detail', 'Smooth surface', 'Best for small objects'],
  },
};

export const COLORS = [
  { id: 'black', name: 'Black', hex: '#1A1A1A' },
  { id: 'white', name: 'White', hex: '#F5F5F5' },
  { id: 'gray', name: 'Gray', hex: '#9CA3AF' },
  { id: 'red', name: 'Red', hex: '#EF4444' },
  { id: 'blue', name: 'Blue', hex: '#3B82F6' },
  { id: 'yellow', name: 'Yellow', hex: '#EAB308' },
  { id: 'green', name: 'Green', hex: '#22C55E' },
  { id: 'orange', name: 'Orange', hex: '#FF6B35' },
  { id: 'pink', name: 'Pink', hex: '#EC4899' },
  { id: 'purple', name: 'Purple', hex: '#A855F7' },
  { id: 'wood', name: 'Wood', hex: '#92400E' },
  { id: 'marble', name: 'Marble', hex: '#E7E5E4' },
];

export const SIZE_PRESETS = [
  { key: 'small', scale: 0.5, label: 'Small', cm: '~5cm' },
  { key: 'medium', scale: 1.0, label: 'Medium', cm: '~10cm' },
  { key: 'large', scale: 1.8, label: 'Large', cm: '~18cm' },
];

export const INFILL_OPTIONS = [
  { value: 15, label: '15%', description: 'Light' },
  { value: 30, label: '30%', description: 'Standard' },
  { value: 50, label: '50%', description: 'Strong' },
  { value: 80, label: '80%', description: 'Solid' },
];
