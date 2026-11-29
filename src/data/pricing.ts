import type { Subcategory } from './categories';
import type { Product } from './products';

/**
 * ─────────────────────────────────────────────────────────────
 *  PRICE LIST — used by the instant price calculator.
 *
 *  ⚠ These are SAMPLE prices in ₹. Replace them with your own.
 *
 *  How tiers work: each tier is [minimum quantity, price per unit].
 *  The calculator picks the last tier whose minimum is reached.
 *    e.g. [[50, 220], [100, 200], [500, 175]]
 *         → 50–99 pcs: ₹220 · 100–499 pcs: ₹200 · 500+ pcs: ₹175
 *
 *  unit 'pcs'  → price is per piece, tiers by number of pieces.
 *  unit 'sqft' → price is per square foot; the customer enters
 *                width × height (ft); tiers by total sq ft.
 * ─────────────────────────────────────────────────────────────
 */

export type Tier = [minQty: number, price: number];

export interface PriceOption {
  id: string;
  label: string;
  tiers: Tier[];
  /**
   * "Any other item" option: no fixed price. The customer describes what they
   * need and (optionally) a budget per piece; the request goes to WhatsApp.
   */
  custom?: boolean;
  /** Overrides the product unit for this option (items priced in the admin). */
  unit?: 'pcs' | 'sqft';
  /** Minimum pieces for this option (items priced in the admin). */
  minQty?: number;
  /** GST % for this option (items priced in the admin). */
  gstRate?: number;
}

export interface PriceAddon {
  id: string;
  label: string;
  /** Added per piece (or per sq ft for 'sqft' products). */
  price: number;
}

export interface PricedProduct {
  unit: 'pcs' | 'sqft';
  /** Minimum number of pieces. */
  minQty: number;
  /** Quick-select quantity buttons. */
  quickQty: number[];
  options: PriceOption[];
  addons?: PriceAddon[];
  /** Default size in feet for 'sqft' products. */
  defaultSize?: { w: number; h: number };
  /** Size presets in feet for 'sqft' products. */
  sizePresets?: { w: number; h: number }[];
}

/** Default GST % — used when an item has no GST set in the admin. */
export const DEFAULT_GST = 18;
/** GST for built-in prices / items without a GST: 5% for t-shirts, 18% for everything else. */
export const defaultGstFor = (category: string | undefined) => (category === 'tshirts' ? 5 : DEFAULT_GST);

export const pricing: Partial<Record<Subcategory, PricedProduct>> = {
  // ───────────── BAGS ─────────────
  'tote-bags': {
    unit: 'pcs', minQty: 100, quickQty: [100, 250, 500, 1000, 5000],
    options: [
      { id: 'nonwoven', label: 'Non-woven 80 GSM', tiers: [[100, 28], [500, 22], [1000, 18], [5000, 14]] },
      { id: 'cotton', label: 'Cotton 140 GSM', tiers: [[100, 75], [500, 62], [1000, 55], [5000, 48]] },
      { id: 'canvas', label: 'Canvas 340 GSM (10 oz)', tiers: [[100, 160], [500, 135], [1000, 120], [5000, 105]] },
      { id: 'jute', label: 'Jute with cotton handles', tiers: [[100, 140], [500, 120], [1000, 108], [5000, 95]] },
    ],
    addons: [
      { id: 'both', label: 'Print on both sides', price: 10 },
      { id: 'zip', label: 'Zip closure', price: 15 },
      { id: 'tag', label: 'Custom label / tag', price: 6 },
    ],
  },
  'laptop-bags': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: 'std', label: '15.6" backpack · 600D polyester', tiers: [[50, 650], [200, 560], [500, 500], [1000, 460]] },
      { id: 'premium', label: 'Premium · 900D with USB port', tiers: [[50, 1100], [200, 950], [500, 880], [1000, 820]] },
      { id: 'tote', label: 'Office laptop tote', tiers: [[50, 720], [200, 640], [500, 590], [1000, 550]] },
    ],
    addons: [
      { id: 'emb', label: 'Embroidered logo', price: 40 },
      { id: 'box', label: 'Individual gift box', price: 60 },
    ],
  },
  backpacks: {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: 'school', label: 'School / college backpack', tiers: [[50, 380], [200, 320], [500, 290], [1000, 260]] },
      { id: 'canvas', label: 'Canvas flap rucksack', tiers: [[50, 850], [200, 760], [500, 700], [1000, 650]] },
      { id: 'pu', label: 'Leather-look (PU) backpack', tiers: [[50, 1200], [200, 1080], [500, 990]] },
    ],
    addons: [
      { id: 'emb', label: 'Embroidered logo', price: 35 },
      { id: 'patch', label: 'Rubber / leather patch', price: 45 },
    ],
  },
  'travel-bags': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500],
    options: [
      { id: 'duffle', label: 'Gym / duffle bag', tiers: [[50, 550], [200, 470], [500, 420]] },
      { id: 'trek', label: 'Trekking rucksack 45L', tiers: [[50, 1800], [200, 1600], [500, 1450]] },
    ],
    addons: [
      { id: 'rain', label: 'Rain cover', price: 120 },
      { id: 'reflect', label: 'Reflective tape', price: 25 },
    ],
  },
  handbags: {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 200, 500],
    options: [
      { id: 'handbag', label: 'PU handbag', tiers: [[50, 650], [200, 560], [500, 500]] },
      { id: 'sling', label: 'Sling / clutch bag', tiers: [[50, 420], [200, 360], [500, 320]] },
    ],
    addons: [
      { id: 'tag', label: 'Engraved metal logo tag', price: 45 },
      { id: 'box', label: 'Gift box', price: 60 },
    ],
  },

  // ───────────── T-SHIRTS ─────────────
  'printed-tees': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: '160', label: '160 GSM cotton', tiers: [[50, 180], [100, 160], [250, 145], [500, 135], [1000, 125]] },
      { id: '180', label: '180 GSM combed cotton', tiers: [[50, 220], [100, 199], [250, 182], [500, 170], [1000, 160]] },
      { id: '220', label: '220 GSM heavyweight', tiers: [[50, 300], [100, 275], [250, 255], [500, 240], [1000, 228]] },
    ],
    addons: [
      { id: 'back', label: 'Back print', price: 35 },
      { id: 'sleeve', label: 'Sleeve print', price: 20 },
      { id: 'pack', label: 'Polybag + size sticker', price: 5 },
    ],
  },
  'round-neck': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 500, 1000, 5000],
    options: [
      { id: '140', label: '140 GSM poly-cotton', tiers: [[50, 120], [100, 105], [500, 92], [1000, 85], [5000, 78]] },
      { id: '160', label: '160 GSM cotton', tiers: [[50, 160], [100, 145], [500, 130], [1000, 120], [5000, 112]] },
      { id: '180', label: '180 GSM combed cotton', tiers: [[50, 200], [100, 182], [500, 165], [1000, 155], [5000, 145]] },
    ],
    addons: [
      { id: 'front', label: 'Front logo print', price: 25 },
      { id: 'back', label: 'Back print', price: 30 },
      { id: 'names', label: 'Names & numbers', price: 30 },
    ],
  },
  polo: {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: '200', label: '200 GSM cotton pique', tiers: [[50, 320], [100, 290], [250, 270], [500, 255], [1000, 240]] },
      { id: '220', label: '220 GSM cotton pique', tiers: [[50, 360], [100, 330], [250, 310], [500, 295], [1000, 280]] },
      { id: '240', label: '240 GSM premium pique', tiers: [[50, 420], [100, 385], [250, 360], [500, 345], [1000, 330]] },
    ],
    addons: [
      { id: 'emb', label: 'Chest logo embroidery', price: 40 },
      { id: 'sleeve', label: 'Sleeve print', price: 20 },
      { id: 'tipping', label: 'Tipped collar & cuffs', price: 25 },
    ],
  },
  hoodies: {
    unit: 'pcs', minQty: 30, quickQty: [30, 50, 100, 250, 500],
    options: [
      { id: '280', label: '280 GSM fleece', tiers: [[30, 550], [100, 490], [250, 450], [500, 420]] },
      { id: '320', label: '320 GSM brushed fleece', tiers: [[30, 650], [100, 590], [250, 550], [500, 515]] },
      { id: '360', label: '360 GSM heavy fleece', tiers: [[30, 780], [100, 710], [250, 665], [500, 625]] },
      { id: 'sweat', label: 'Crew-neck sweatshirt 300 GSM', tiers: [[30, 520], [100, 470], [250, 435], [500, 405]] },
    ],
    addons: [
      { id: 'back', label: 'Large back print', price: 60 },
      { id: 'emb', label: 'Embroidery', price: 70 },
      { id: 'puff', label: 'Puff print', price: 45 },
    ],
  },
  'corporate-tees': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: 'dri', label: 'Dri-fit 160 GSM', tiers: [[50, 210], [100, 190], [250, 175], [500, 165], [1000, 155]] },
      { id: 'cotton', label: '180 GSM cotton', tiers: [[50, 230], [100, 210], [250, 195], [500, 185], [1000, 175]] },
      { id: 'lycra', label: '200 GSM cotton-lycra', tiers: [[50, 280], [100, 255], [250, 238], [500, 225], [1000, 215]] },
    ],
    addons: [
      { id: 'emb', label: 'Embroidered logo', price: 40 },
      { id: 'back', label: 'Back print', price: 30 },
      { id: 'label', label: 'Woven neck label', price: 12 },
    ],
  },

  // ───────────── FLEX & SIGNAGE (per sq ft) ─────────────
  'flex-printing': {
    unit: 'sqft', minQty: 1, quickQty: [1, 2, 5, 10, 25],
    defaultSize: { w: 8, h: 4 },
    sizePresets: [{ w: 6, h: 3 }, { w: 8, h: 4 }, { w: 10, h: 5 }, { w: 12, h: 6 }],
    options: [
      { id: 'normal', label: 'Normal flex 280 GSM', tiers: [[1, 12], [100, 10], [500, 9], [2000, 8]] },
      { id: 'star', label: 'Star flex 340 GSM', tiers: [[1, 18], [100, 15], [500, 13], [2000, 12]] },
      { id: 'backlit', label: 'Backlit flex 510 GSM', tiers: [[1, 35], [100, 30], [500, 27], [2000, 25]] },
      { id: 'vinyl', label: 'Vinyl on sunboard', tiers: [[1, 65], [100, 58], [500, 52]] },
    ],
    addons: [
      { id: 'lam', label: 'Lamination', price: 8 },
      { id: 'frame', label: 'MS / wooden frame', price: 30 },
    ],
  },
  banners: {
    unit: 'sqft', minQty: 1, quickQty: [1, 2, 5, 10, 25],
    defaultSize: { w: 6, h: 3 },
    sizePresets: [{ w: 3, h: 2 }, { w: 6, h: 3 }, { w: 10, h: 4 }, { w: 20, h: 10 }],
    options: [
      { id: 'normal', label: 'Normal flex 280 GSM', tiers: [[1, 12], [100, 10], [500, 9]] },
      { id: 'star', label: 'Star flex 340 GSM', tiers: [[1, 18], [100, 15], [500, 13]] },
      { id: 'cloth', label: 'Cloth banner', tiers: [[1, 30], [100, 26], [500, 23]] },
    ],
    addons: [
      { id: 'eyelet', label: 'Hemming + eyelets', price: 2 },
      { id: 'pipe', label: 'Top & bottom pipe', price: 3 },
    ],
  },
  hoardings: {
    unit: 'sqft', minQty: 1, quickQty: [1, 2, 5, 10],
    defaultSize: { w: 20, h: 10 },
    sizePresets: [{ w: 20, h: 10 }, { w: 30, h: 15 }, { w: 40, h: 20 }],
    options: [
      { id: 'star', label: 'Star flex 380 GSM', tiers: [[1, 16], [500, 14], [2000, 12]] },
      { id: 'backlit', label: 'Backlit flex 510 GSM', tiers: [[1, 32], [500, 28], [2000, 25]] },
    ],
    addons: [
      { id: 'install', label: 'Mounting / installation', price: 6 },
    ],
  },
  standees: {
    unit: 'pcs', minQty: 1, quickQty: [1, 5, 10, 25, 50],
    options: [
      { id: 'rollup25', label: 'Roll-up standee 2.5×6 ft (with stand)', tiers: [[1, 1800], [5, 1650], [10, 1500], [25, 1400]] },
      { id: 'rollup3', label: 'Roll-up standee 3×6 ft (with stand)', tiers: [[1, 2100], [5, 1950], [10, 1800], [25, 1700]] },
      { id: 'xframe', label: 'X-frame standee 2.5×6 ft', tiers: [[1, 950], [5, 880], [10, 820], [25, 760]] },
      { id: 'cutout', label: 'Cut-out standee on sunboard', tiers: [[1, 2500], [5, 2300], [10, 2150]] },
    ],
    addons: [
      { id: 'matte', label: 'Matte lamination', price: 150 },
      { id: 'reprint', label: 'Extra replacement print', price: 600 },
    ],
  },

  // ───────────── LEAFLETS & POSTERS ─────────────
  leaflets: {
    unit: 'pcs', minQty: 100, quickQty: [100, 1000, 5000, 10000, 25000],
    options: [
      { id: 'a5-90', label: 'A5 · 90 GSM maplitho', tiers: [[100, 5], [1000, 1.2], [5000, 0.85], [10000, 0.65], [25000, 0.5]] },
      { id: 'a5-130', label: 'A5 · 130 GSM art paper', tiers: [[100, 8], [1000, 2.2], [5000, 1.5], [10000, 1.2], [25000, 1]] },
      { id: 'a4-90', label: 'A4 · 90 GSM maplitho', tiers: [[100, 9], [1000, 2], [5000, 1.5], [10000, 1.15], [25000, 0.95]] },
      { id: 'a4-130', label: 'A4 · 130 GSM art paper', tiers: [[100, 14], [1000, 3.8], [5000, 2.6], [10000, 2.1], [25000, 1.8]] },
      { id: 'a4-170', label: 'A4 · 170 GSM art paper', tiers: [[100, 17], [1000, 4.8], [5000, 3.4], [10000, 2.8], [25000, 2.4]] },
    ],
    addons: [
      { id: 'both', label: 'Print both sides', price: 0.5 },
      { id: 'fold', label: 'Folding', price: 0.3 },
    ],
  },
  brochures: {
    unit: 'pcs', minQty: 50, quickQty: [50, 500, 1000, 2500, 5000],
    options: [
      { id: 'trifold', label: 'A4 tri-fold · 170 GSM', tiers: [[50, 30], [500, 9], [1000, 6.5], [2500, 5], [5000, 4.2]] },
      { id: 'bifold', label: 'A4 bi-fold · 300 GSM art card', tiers: [[50, 45], [500, 14], [1000, 10.5], [2500, 8.5], [5000, 7.5]] },
      { id: 'booklet', label: 'A5 booklet · 8 pages', tiers: [[50, 70], [500, 22], [1000, 17], [2500, 14], [5000, 12]] },
    ],
    addons: [
      { id: 'lam', label: 'Matte lamination', price: 2.5 },
      { id: 'uv', label: 'Spot UV on logo', price: 3 },
    ],
  },
  posters: {
    unit: 'pcs', minQty: 1, quickQty: [1, 50, 200, 500, 1000],
    options: [
      { id: 'a3', label: 'A3 · 130 GSM art paper', tiers: [[1, 40], [50, 18], [200, 12], [500, 9], [1000, 7]] },
      { id: 'a2', label: 'A2 · 170 GSM art paper', tiers: [[1, 90], [50, 40], [200, 28], [500, 22], [1000, 18]] },
      { id: 'card', label: 'A2 · 250 GSM art card', tiers: [[1, 120], [50, 55], [200, 40], [500, 32]] },
      { id: 'photo', label: '18×24" · photo paper', tiers: [[1, 220], [50, 150], [200, 120], [500, 105]] },
    ],
    addons: [
      { id: 'lam', label: 'Lamination', price: 10 },
      { id: 'frame', label: 'Black frame', price: 350 },
    ],
  },

  // ───────────── GIFTS ─────────────
  'gift-hampers': {
    unit: 'pcs', minQty: 10, quickQty: [10, 25, 50, 100, 500],
    options: [
      { id: 'kit3', label: 'Welcome kit · 3 items (bottle, diary, pen)', tiers: [[10, 650], [50, 590], [100, 550], [500, 500]] },
      { id: 'kit5', label: 'Welcome kit · 5 items (+ t-shirt, backpack)', tiers: [[10, 1650], [50, 1500], [100, 1420], [500, 1350]] },
      { id: 'dryfruit', label: 'Festive dry-fruit hamper', tiers: [[10, 1200], [50, 1100], [100, 1020], [500, 950]] },
      { id: 'crate', label: 'Premium wooden-crate hamper', tiers: [[10, 2200], [50, 2000], [100, 1880], [500, 1750]] },
      { id: 'other', label: 'Other hamper / kit — tell us what to include', tiers: [], custom: true },
    ],
    addons: [
      { id: 'box', label: 'Branded box / sleeve', price: 80 },
      { id: 'card', label: 'Personalised name card', price: 15 },
      { id: 'courier', label: 'Individual courier packing', price: 60 },
    ],
  },
  drinkware: {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: 'mug', label: 'Ceramic mug 11 oz · printed', tiers: [[50, 140], [100, 120], [500, 105], [1000, 95]] },
      { id: 'magic', label: 'Magic (colour-changing) mug', tiers: [[50, 220], [100, 195], [500, 175], [1000, 165]] },
      { id: 'steel', label: 'Insulated steel bottle 750 ml', tiers: [[50, 420], [100, 385], [500, 350], [1000, 330]] },
      { id: 'sipper', label: 'Sipper bottle 500 ml', tiers: [[50, 180], [100, 160], [500, 140], [1000, 130]] },
    ],
    addons: [
      { id: 'engrave', label: 'Laser engraving (bottles)', price: 40 },
      { id: 'name', label: 'Individual name personalisation', price: 20 },
      { id: 'box', label: 'Individual gift box', price: 25 },
    ],
  },
  'stationery-gifts': {
    unit: 'pcs', minQty: 50, quickQty: [50, 100, 250, 500, 1000],
    options: [
      { id: 'diary', label: 'PU leather diary A5', tiers: [[50, 240], [100, 215], [500, 190], [1000, 175]] },
      { id: 'set', label: 'Diary + metal pen set in gift box', tiers: [[50, 420], [100, 380], [500, 345], [1000, 325]] },
      { id: 'pen', label: 'Metal pen', tiers: [[50, 90], [100, 75], [500, 62], [1000, 55]] },
    ],
    addons: [
      { id: 'deboss', label: 'Logo debossing / foil', price: 25 },
      { id: 'name', label: 'Name engraving', price: 30 },
      { id: 'box', label: 'Gift box', price: 35 },
    ],
  },
  awards: {
    unit: 'pcs', minQty: 1, quickQty: [1, 10, 25, 50, 200],
    options: [
      { id: 'acrylic', label: 'Acrylic award 8"', tiers: [[1, 450], [10, 390], [25, 350], [50, 320]] },
      { id: 'wood', label: 'Wooden memento 10"', tiers: [[1, 650], [10, 580], [25, 530], [50, 490]] },
      { id: 'trophy', label: 'Metal cup trophy 12"', tiers: [[1, 850], [10, 760], [25, 700], [50, 650]] },
      { id: 'medal', label: 'Medal 65 mm with ribbon', tiers: [[1, 60], [50, 45], [200, 38], [500, 32]] },
    ],
    addons: [
      { id: 'engrave', label: 'Name / text engraving', price: 30 },
      { id: 'box', label: 'Velvet presentation box', price: 120 },
    ],
  },
  'custom-gifts': {
    unit: 'pcs', minQty: 1, quickQty: [10, 50, 100, 500, 1000],
    options: [
      { id: 'other', label: 'Any other gift — tell us what you need', tiers: [], custom: true },
      { id: 'leather', label: 'Leather keychain · logo debossed', tiers: [[50, 85], [100, 72], [500, 60], [1000, 52]] },
      { id: 'metal', label: 'Metal keychain · engraved', tiers: [[50, 70], [100, 60], [500, 48], [1000, 42]] },
      { id: 'acrylic', label: 'Acrylic printed keychain', tiers: [[50, 45], [100, 38], [500, 30], [1000, 26]] },
      { id: 'cardholder', label: 'Keychain + card holder set', tiers: [[50, 260], [100, 235], [500, 210], [1000, 195]] },
    ],
    addons: [
      { id: 'box', label: 'Small gift box', price: 25 },
      { id: 'name', label: 'Name personalisation', price: 20 },
    ],
  },
};

const QUICK = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000];

/** Calculator option for an item priced in the admin panel. */
function itemOption(p: Product): PriceOption {
  const unit = p.priceUnit ?? 'pcs';
  const minQty = p.minQty ?? 1;
  // For per-piece items the first tier starts at the minimum order; for sq ft it starts at 1 sq ft.
  const tiers: Tier[] = [[unit === 'sqft' ? 1 : minQty, p.price!], ...(p.priceTiers ?? []).map((t): Tier => [t.minQty, t.price])];
  return { id: p.id, gstRate: p.gstRate, label: p.gsm ? `${p.title} · ${p.gsm}` : p.title, tiers, unit, minQty };
}

/**
 * Price list for a sub-category, in this order:
 *  1. Items in that sub-category that have a price set in the admin panel
 *     (each item becomes a choice; extras & sizes still come from the built-in list).
 *  2. The built-in price list above.
 *  3. A "price on request" form (e.g. new sub-categories without prices).
 */
export function pricingFor(sub: Subcategory, products: Product[] = []): PricedProduct {
  const builtIn = pricing[sub];
  const priced = products.filter((p) => p.subcategory === sub && p.price && p.price > 0);

  if (priced.length) {
    const options = priced.map(itemOption);
    const minQty = Math.min(...options.map((o) => o.minQty ?? 1));
    const unit = options[0].unit ?? 'pcs';
    const quick = QUICK.filter((q) => q >= minQty);
    return {
      unit,
      minQty,
      quickQty: unit === 'sqft' ? [1, 2, 5, 10, 25] : [minQty, ...quick.filter((q) => q > minQty)].slice(0, 5),
      options: [...options, { id: 'request', label: 'Something else — tell us what you need', tiers: [], custom: true }],
      addons: builtIn?.addons,
      defaultSize: builtIn?.defaultSize ?? { w: 6, h: 3 },
      sizePresets: builtIn?.sizePresets ?? [{ w: 3, h: 2 }, { w: 6, h: 3 }, { w: 8, h: 4 }, { w: 10, h: 5 }],
    };
  }

  return (
    builtIn ?? {
      unit: 'pcs',
      minQty: 1,
      quickQty: [10, 50, 100, 500, 1000],
      options: [{ id: 'request', label: 'Tell us what you need', tiers: [], custom: true }],
    }
  );
}
