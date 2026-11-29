import type { PricedProduct, PriceOption, Tier } from '../data/pricing';
import { GST_RATE } from '../data/pricing';

/** Last tier whose minimum is reached (falls back to the first tier). */
export function tierFor(tiers: Tier[], measure: number): { tier: Tier; index: number } {
  let index = 0;
  tiers.forEach((t, i) => {
    if (measure >= t[0]) index = i;
  });
  return { tier: tiers[index], index };
}

export interface Quote {
  /** sq ft per piece (1 for 'pcs'). */
  areaPerPiece: number;
  /** Value used to pick the tier: pieces, or total sq ft. */
  measure: number;
  /** Base rate (per pc or per sq ft) from the tier. */
  baseRate: number;
  /** Extras per pc or per sq ft. */
  addonRate: number;
  /** Final price for one piece. */
  pricePerPiece: number;
  subtotal: number;
  gst: number;
  total: number;
  /** Next cheaper tier, if any. */
  next?: { min: number; rate: number; pieces: number };
}

export function calculate(
  product: PricedProduct,
  option: PriceOption,
  addonIds: string[],
  qty: number,
  size: { w: number; h: number },
): Quote {
  const unit = option.unit ?? product.unit;
  const areaPerPiece = unit === 'sqft' ? Math.max(0, size.w) * Math.max(0, size.h) : 1;
  const measure = unit === 'sqft' ? areaPerPiece * qty : qty;
  const { tier, index } = tierFor(option.tiers, measure);
  const addonRate = (product.addons ?? [])
    .filter((a) => addonIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const baseRate = tier[1];
  const pricePerPiece = (baseRate + addonRate) * areaPerPiece;
  const subtotal = round2(pricePerPiece * qty);
  const gst = round2((subtotal * GST_RATE) / 100);

  const nextTier = option.tiers[index + 1];
  const next = nextTier
    ? {
        min: nextTier[0],
        rate: nextTier[1],
        // pieces needed to reach the next tier
        pieces: unit === 'sqft' && areaPerPiece > 0 ? Math.ceil(nextTier[0] / areaPerPiece) : nextTier[0],
      }
    : undefined;

  return { areaPerPiece, measure, baseRate, addonRate, pricePerPiece, subtotal, gst, total: round2(subtotal + gst), next };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹ formatting — shows paise only for small amounts. */
export function formatINR(n: number): string {
  if (n < 100 && !Number.isInteger(n)) return inr2.format(n);
  return inr0.format(Math.round(n));
}
