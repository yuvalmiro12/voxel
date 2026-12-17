import { MATERIALS, MaterialKey } from './materials';
import type { DeliveryMode, DownloadFormat, Tier } from './plans';

interface PriceInput {
  volume_cm3: number;
  size_scale: number;
  material: MaterialKey | null;
  infill_percentage: number;
  print_time_hours: number;
  deliveryMode: DeliveryMode;
  downloadFormat?: DownloadFormat;
  commercialUse?: boolean;
  subscriptionTier?: Tier;
  hasCreditsAvailable?: boolean;
  styleMultiplier?: number;
  detailMultiplier?: number;
}

export interface PriceBreakdown {
  total: number;
  deliveryMode: DeliveryMode;
  breakdown: {
    material?: number;
    printing?: number;
    setup?: number;
    license?: number;
    model?: number;
  };
  weight_g?: number;
  print_time?: number;
  volume_cm3?: number;
  creditsUsed?: number;
  outOfCredits?: boolean;
}

const DOWNLOAD_BASE = 19;
const COMMERCIAL_UPCHARGE = 10;

export function calculatePrice(input: PriceInput): PriceBreakdown {
  switch (input.deliveryMode) {
    case 'print_ship':
      return calculatePrintPrice(input);
    case 'download_once':
      return calculateDownloadPrice(input);
    case 'subscription':
      return calculateSubscriptionPrice(input);
  }
}

function calculatePrintPrice(input: PriceInput): PriceBreakdown {
  if (!input.material) {
    return { total: 0, deliveryMode: 'print_ship', breakdown: {} };
  }
  const mat = MATERIALS[input.material];
  const scaled_volume = input.volume_cm3 * Math.pow(input.size_scale, 3);
  const filament_grams = scaled_volume * 1.24 * (input.infill_percentage / 100);
  const material_cost = filament_grams * mat.cost_per_gram;
  const machine_cost = input.print_time_hours * input.size_scale * 8;
  const setup_fee = 15;
  const profit_margin = 1.8;
  const styleMul = input.styleMultiplier ?? 1;
  const detailMul = input.detailMultiplier ?? 1;
  const total = (material_cost + machine_cost + setup_fee) * profit_margin * mat.markup * styleMul * detailMul;

  return {
    total: Math.round(total),
    deliveryMode: 'print_ship',
    breakdown: {
      material: Math.round(material_cost),
      printing: Math.round(machine_cost),
      setup: setup_fee,
    },
    weight_g: Math.round(filament_grams),
    print_time: Math.round((input.print_time_hours * input.size_scale) * 10) / 10,
    volume_cm3: Math.round(scaled_volume * 10) / 10,
  };
}

function calculateDownloadPrice(input: PriceInput): PriceBreakdown {
  const license = input.commercialUse ? COMMERCIAL_UPCHARGE : 0;
  return {
    total: DOWNLOAD_BASE + license,
    deliveryMode: 'download_once',
    breakdown: {
      model: DOWNLOAD_BASE,
      license,
    },
  };
}

function calculateSubscriptionPrice(input: PriceInput): PriceBreakdown {
  const outOfCredits = !input.hasCreditsAvailable;
  return {
    total: 0,
    deliveryMode: 'subscription',
    breakdown: {},
    creditsUsed: outOfCredits ? 0 : 1,
    outOfCredits,
  };
}
