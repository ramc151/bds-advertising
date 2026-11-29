/**
 * ─────────────────────────────────────────────────────────────
 *  CATEGORIES — product families and their sub-categories.
 *  `moq`, `gsm` and `sizes` are shown in the "Materials & MOQ"
 *  section of the site. Update them to match your own terms.
 * ─────────────────────────────────────────────────────────────
 */
/** Category (product family) id, e.g. "bags". */
export type Category = string;

/** Sub-category id, e.g. "tote-bags". */
export type Subcategory = string;

export interface SubcategoryMeta {
  id: Subcategory;
  category: Category;
  label: string;
  blurb: string;
  /** Minimum order quantity. */
  moq: string;
  /** Material weight / GSM options. */
  gsm: string;
  /** Typical sizes or size range. */
  sizes: string;
  /** Typical production time. */
  leadTime: string;
}

export interface CategoryInfo {
  id: Category;
  label: string;
  /** Short description shown on the category card. */
  lead: string;
  /** Icon name — see CATEGORY_ICONS in components/Categories.tsx. */
  icon: string;
}

/** Built-in categories — used when Supabase is not configured or unreachable. */
export const fallbackCategories: CategoryInfo[] = [
  { id: 'bags', label: 'Bags', lead: 'Totes, backpacks, laptop bags, travel bags and handbags — made to order with your logo.', icon: 'backpack' },
  { id: 'tshirts', label: 'T-Shirts', lead: 'Printed tees, round necks, polos, hoodies and uniforms in any colour, GSM and size range.', icon: 'shirt' },
  { id: 'signage', label: 'Flex & Signage', lead: 'Star flex, banners, hoardings and standees — printed fast, in any size, from a single piece.', icon: 'signpost' },
  { id: 'print', label: 'Leaflets & Posters', lead: 'Leaflets, flyers, brochures and posters on the paper and GSM that suits your budget.', icon: 'newspaper' },
  { id: 'gifts', label: 'Gifts', lead: 'Corporate gifts, hampers, mugs, bottles, diaries, trophies — or any custom gift you need, branded with your logo.', icon: 'gift' },
];

/** Built-in sub-categories — fallback when Supabase is not available. */
export const fallbackSubcategories: SubcategoryMeta[] = [
  // Bags
  { id: 'tote-bags', category: 'bags', label: 'Tote & Shopping Bags', blurb: 'Canvas, cotton, jute and non-woven bags for retail and events', moq: '100 pcs', gsm: 'Non-woven 60–120 GSM · Cotton 140–180 GSM · Canvas 280–400 GSM', sizes: '10×12" to 16×18"', leadTime: '7–10 days' },
  { id: 'laptop-bags', category: 'bags', label: 'Laptop & Office Bags', blurb: 'Padded backpacks and totes for onboarding kits and teams', moq: '50 pcs', gsm: '600D / 900D / 1680D polyester', sizes: '14", 15.6", 17" laptops', leadTime: '12–18 days' },
  { id: 'backpacks', category: 'bags', label: 'Backpacks', blurb: 'College, school and everyday rucksacks', moq: '50 pcs', gsm: '600D polyester · 12–16 oz canvas', sizes: '20–35 litres', leadTime: '12–18 days' },
  { id: 'travel-bags', category: 'bags', label: 'Travel & Trekking', blurb: 'Rucksacks and duffles for tours and clubs', moq: '50 pcs', gsm: 'Ripstop nylon · 600D polyester', sizes: '30–60 litres', leadTime: '15–20 days' },
  { id: 'handbags', category: 'bags', label: 'Handbags & Slings', blurb: 'Gifting bags, clutches and sling bags', moq: '50 pcs', gsm: 'PU leather · coated canvas', sizes: 'As per design', leadTime: '15–20 days' },
  // T-shirts
  { id: 'printed-tees', category: 'tshirts', label: 'Printed T-Shirts', blurb: 'Graphic, front and back printed merch tees', moq: '50 pcs', gsm: '160 / 180 / 200 / 220 GSM cotton', sizes: 'S – 3XL', leadTime: '5–8 days' },
  { id: 'round-neck', category: 'tshirts', label: 'Round Neck T-Shirts', blurb: 'Plain and logo tees for campaigns and drives', moq: '50 pcs', gsm: '140 / 160 / 180 GSM cotton & poly-cotton', sizes: 'Kids, S – 3XL', leadTime: '5–8 days' },
  { id: 'polo', category: 'tshirts', label: 'Polo T-Shirts', blurb: 'Collared polos for staff and corporate wear', moq: '50 pcs', gsm: '200 / 220 / 240 GSM cotton pique', sizes: 'S – 3XL', leadTime: '7–10 days' },
  { id: 'hoodies', category: 'tshirts', label: 'Hoodies & Sweatshirts', blurb: 'Fleece hoodies and sweatshirts for winter merch', moq: '30 pcs', gsm: '280 / 320 / 360 GSM fleece', sizes: 'S – 3XL', leadTime: '8–12 days' },
  { id: 'corporate-tees', category: 'tshirts', label: 'Corporate & Uniform Tees', blurb: 'Uniform tees with embroidered or printed logos', moq: '50 pcs', gsm: '160 / 180 / 200 GSM cotton & dri-fit', sizes: 'S – 3XL, women’s fit', leadTime: '7–10 days' },
  // Flex & signage
  { id: 'flex-printing', category: 'signage', label: 'Flex Printing', blurb: 'Star flex, normal flex and backlit flex for shop boards and displays', moq: '1 piece', gsm: 'Normal 240–280 · Star 340–380 · Backlit 440–510 GSM', sizes: 'Any size, up to 10 ft wide (seamless)', leadTime: '1–2 days' },
  { id: 'banners', category: 'signage', label: 'Banners', blurb: 'Event, sale and shop banners with eyelets or pipes', moq: '1 piece', gsm: 'Star flex 340 GSM · Vinyl · Cloth', sizes: '3×2 ft to 20×10 ft', leadTime: 'Same day – 2 days' },
  { id: 'hoardings', category: 'signage', label: 'Hoardings', blurb: 'Roadside, rooftop and unipole hoardings with installation', moq: '1 hoarding', gsm: 'Star flex 380 GSM · Backlit 510 GSM', sizes: '20×10, 30×15, 40×20 ft & custom', leadTime: '2–4 days + installation' },
  { id: 'standees', category: 'signage', label: 'Standees', blurb: 'Roll-up, X-frame and cut-out standees for stores and exhibitions', moq: '1 piece', gsm: 'Star flex 340 GSM · PVC / matte vinyl', sizes: '2.5×6 ft, 3×6 ft, 4×7 ft', leadTime: '1–2 days' },
  // Leaflets & posters
  { id: 'leaflets', category: 'print', label: 'Leaflets & Flyers', blurb: 'Handout leaflets, flyers and pamphlets for promotions and events', moq: '1,000 pcs (digital from 100)', gsm: 'Maplitho 70–90 GSM · Art paper 130 / 170 GSM', sizes: 'A6, A5, A4, DL', leadTime: '2–4 days' },
  { id: 'brochures', category: 'print', label: 'Brochures & Pamphlets', blurb: 'Bi-fold, tri-fold and booklet brochures for businesses', moq: '500 pcs (digital from 50)', gsm: 'Inside 130–170 GSM art · Cover 250–300 GSM art card', sizes: 'A4 bi-fold, A4 tri-fold, A5 booklet', leadTime: '3–6 days' },
  { id: 'posters', category: 'print', label: 'Posters', blurb: 'Event, campaign, window and framed posters', moq: '50 pcs (digital from 1)', gsm: 'Art paper 130 / 170 GSM · Art card 250 GSM · Photo paper', sizes: 'A3, A2, 18×24", 20×30"', leadTime: '1–3 days' },
  // Gifts
  { id: 'gift-hampers', category: 'gifts', label: 'Gift Hampers & Kits', blurb: 'Employee welcome kits, festive hampers and return gifts', moq: '10 kits', gsm: 'Custom contents · branded box or crate', sizes: 'Small, medium & large boxes', leadTime: '5–10 days' },
  { id: 'drinkware', category: 'gifts', label: 'Mugs & Bottles', blurb: 'Printed mugs, steel bottles and sippers with your logo', moq: '50 pcs', gsm: 'Ceramic mugs · insulated steel bottles', sizes: '11 oz & 15 oz mugs · 500 / 750 / 1000 ml', leadTime: '4–7 days' },
  { id: 'stationery-gifts', category: 'gifts', label: 'Diaries & Pens', blurb: 'Leather diaries, notebooks and engraved pen sets', moq: '50 pcs', gsm: 'PU leather cover · 70–80 GSM ruled pages', sizes: 'A5 & B5 diaries · metal pens', leadTime: '5–8 days' },
  { id: 'awards', category: 'gifts', label: 'Trophies & Mementos', blurb: 'Awards, mementos, trophies and medals with engraving', moq: '1 piece', gsm: 'Wood · acrylic · metal · crystal', sizes: '6" to 14" · 50 / 65 mm medals', leadTime: '2–5 days' },
  { id: 'custom-gifts', category: 'gifts', label: 'Keychains & Custom Gifts', blurb: 'Keychains, card holders — or any other gift you need', moq: '50 pcs (ask for less)', gsm: 'Leather · metal · acrylic · any item', sizes: 'As per your requirement', leadTime: 'Depends on the item' },
];


export interface MaterialInfo {
  name: string;
  gsm: string;
  bestFor: string;
  detailLabel: string;
  detail: string;
  note: string;
  highlight?: boolean;
}

/**
 * Flex & vinyl material guide shown on the site.
 * Values are typical industry figures — adjust to the materials you stock.
 */
export const flexMaterials: MaterialInfo[] = [
  { name: 'Normal Flex', gsm: '240–280 GSM', bestFor: 'Short-term banners, events, indoor boards', detailLabel: 'Life', detail: '6–12 months outdoor', note: 'Most economical' },
  { name: 'Star Flex', gsm: '340–380 GSM', bestFor: 'Hoardings, shop fronts, long-term outdoor', detailLabel: 'Life', detail: '1–2 years outdoor', note: 'Thicker, brighter & tear resistant', highlight: true },
  { name: 'Backlit Flex', gsm: '440–510 GSM', bestFor: 'Glow sign boxes & illuminated hoardings', detailLabel: 'Life', detail: '2+ years', note: 'Even light spread, rich colours at night' },
  { name: 'Self-adhesive Vinyl', gsm: '80–100 micron', bestFor: 'Sunboard / ACP boards, glass, walls, vehicles', detailLabel: 'Life', detail: '2–3 years', note: 'Glossy or matte finish' },
  { name: 'One-way Vision', gsm: 'Perforated vinyl', bestFor: 'Shop glass, car windows, office cabins', detailLabel: 'Life', detail: '1–2 years', note: 'Print outside, see-through inside' },
];

/**
 * Paper guide for leaflets, brochures and posters.
 * Values are typical industry figures — adjust to the papers you stock.
 */
export const paperMaterials: MaterialInfo[] = [
  { name: 'Maplitho Paper', gsm: '70–90 GSM', bestFor: 'Bulk handout leaflets, newspaper inserts, forms', detailLabel: 'Finish', detail: 'Uncoated, matte, easy to write on', note: 'Lowest cost per piece' },
  { name: 'Art Paper 130', gsm: '130 GSM', bestFor: 'Standard leaflets & flyers', detailLabel: 'Finish', detail: 'Gloss or matte coated', note: 'Sharp, bright colour', highlight: true },
  { name: 'Art Paper 170', gsm: '170 GSM', bestFor: 'Premium leaflets, posters, brochure pages', detailLabel: 'Finish', detail: 'Gloss or matte coated', note: 'Thicker, premium feel' },
  { name: 'Art Card', gsm: '250–300 GSM', bestFor: 'Brochure covers, rate cards, postcards', detailLabel: 'Finish', detail: 'Matte / gloss lamination, spot UV', note: 'Stiff and durable' },
  { name: 'Photo / Synthetic', gsm: '180–250 GSM', bestFor: 'Indoor display posters, menus, frames', detailLabel: 'Finish', detail: 'Glossy photo or tear-proof synthetic', note: 'Vivid, long lasting' },
];
