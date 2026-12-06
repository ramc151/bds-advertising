import { useSyncExternalStore } from 'react';
import { fallbackSite, type SiteConfig } from '../config/site';
import { fallbackCategories, fallbackSubcategories, type CategoryInfo, type SubcategoryMeta } from './categories';
import { fallbackProducts, type Product } from './products';
import { fallbackClients, type Client } from './clients';

/**
 * ─────────────────────────────────────────────────────────────
 *  CATALOG STORE
 *
 *  The website reads all content (business details, categories,
 *  sub-categories and portfolio items) from Supabase at runtime,
 *  so changes made in the admin panel appear without a rebuild.
 *
 *  Fallback order:
 *    1. Fresh data from Supabase
 *    2. Last data loaded from Supabase (cached in this browser)
 *    3. Built-in data in src/data/*.ts and src/config/site.ts
 *
 *  Business details are merged field by field: anything left empty
 *  in the admin falls back to src/config/site.ts.
 * ─────────────────────────────────────────────────────────────
 */

export interface Catalog {
  site: SiteConfig;
  categories: CategoryInfo[];
  subcategories: SubcategoryMeta[];
  products: Product[];
  /** Companies shown in the "Our clients" section (logo + name). */
  clients: Client[];
  categoryLabels: Record<string, string>;
  categoryOrder: string[];
  categoryById: Record<string, CategoryInfo>;
  subcategoryById: Record<string, SubcategoryMeta>;
  productById: (id: string) => Product | undefined;
  source: 'built-in' | 'cache' | 'live';
}

interface RawCatalog {
  clients?: Client[];
  site: SiteConfig;
  categories: CategoryInfo[];
  subcategories: SubcategoryMeta[];
  products: Product[];
}

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const CACHE_KEY = 'bds-catalog-v1';
const PLACEHOLDER_IMAGE = '/placeholder.svg';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

function build(raw: RawCatalog, source: Catalog['source']): Catalog {
  // Only keep sub-categories whose category exists, and products whose sub-category exists.
  const categoryById = Object.fromEntries(raw.categories.map((c) => [c.id, c]));
  const subcategories = raw.subcategories.filter((s) => categoryById[s.category]);
  const subcategoryById = Object.fromEntries(subcategories.map((s) => [s.id, s]));
  const products = raw.products
    .filter((p) => subcategoryById[p.subcategory])
    .map((p) => ({ ...p, category: subcategoryById[p.subcategory].category }));
  const productMap = new Map(products.map((p) => [p.id, p]));
  return {
    site: raw.site,
    clients: raw.clients ?? [],
    categories: raw.categories,
    subcategories,
    products,
    categoryLabels: Object.fromEntries(raw.categories.map((c) => [c.id, c.label])),
    categoryOrder: raw.categories.map((c) => c.id),
    categoryById,
    subcategoryById,
    productById: (id) => productMap.get(id),
    source,
  };
}

const builtIn = build(
  { site: fallbackSite, categories: fallbackCategories, subcategories: fallbackSubcategories, products: fallbackProducts, clients: fallbackClients },
  'built-in',
);

/* ───────────── Cache (per browser) ───────────── */

function readCache(): RawCatalog | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RawCatalog;
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) return null;
    // Always re-merge business details with the current fallback.
    return { ...parsed, site: mergeSite(parsed.site) };
  } catch {
    return null;
  }
}

function writeCache(raw: RawCatalog) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(raw));
  } catch {
    /* storage full or blocked — ignore */
  }
}

/* ───────────── Store ───────────── */

let current: Catalog = (() => {
  if (!isSupabaseConfigured) return builtIn;
  const cached = readCache();
  return cached ? build(cached, 'cache') : builtIn;
})();
const listeners = new Set<() => void>();

function setCatalog(next: Catalog) {
  current = next;
  listeners.forEach((l) => l());
}

export function getCatalog(): Catalog {
  return current;
}

export function useCatalog(): Catalog {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getCatalog,
    getCatalog,
  );
}

/* ───────────── Supabase (read-only, public) ───────────── */

interface SiteRow {
  business_name: string | null;
  short_name: string | null;
  tagline: string | null;
  website_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  maps_url: string | null;
  hours: string | null;
  founded_year: number | null;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
  youtube: string | null;
  hero_images: { url: string }[] | null;
}
interface CategoryRow { id: string; label: string; lead: string | null; icon: string | null }
interface SubcategoryRow {
  id: string; category_id: string; label: string; blurb: string | null;
  moq: string | null; gsm: string | null; sizes: string | null; lead_time: string | null;
}
interface ImageRow { url: string; public_id?: string; alt?: string }
interface ProductRow {
  id: string; subcategory_id: string; title: string; client: string | null;
  quantity: number | null; unit: string | null; year: number | null;
  material: string | null; printing: string | null; moq: string | null; gsm: string | null;
  size: string | null; colours: string | null; summary: string | null; featured: boolean;
  images: ImageRow[] | null;
  price?: number | string | null;
  price_unit?: string | null;
  min_qty?: number | null;
  price_tiers?: { min_qty: number; price: number | string }[] | null;
  gst_rate?: number | string | null;
}

const text = (v: string | null | undefined) => (typeof v === 'string' ? v.trim() : '');
const pick = (remote: string | null | undefined, fallback: string) => text(remote) || fallback;

/** Remote business details override the fallback field by field. */
function mergeSite(row: Partial<SiteRow> | SiteConfig | null | undefined): SiteConfig {
  if (!row) return fallbackSite;
  // Already a SiteConfig (from cache)
  if ('phoneDisplay' in row) {
    const s = row as SiteConfig;
    return {
      ...fallbackSite,
      ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== '' && v !== 0 && v != null && typeof v !== 'object')),
      social: { ...fallbackSite.social, ...Object.fromEntries(Object.entries(s.social ?? {}).filter(([, v]) => v)) },
      heroImages: fallbackSite.heroImages.map((f, i) => s.heroImages?.[i] || f),
    } as SiteConfig;
  }
  const r = row as Partial<SiteRow>;
  const phone = text(r.phone);
  const whatsappDigits = text(r.whatsapp).replace(/\D/g, '');
  return {
    name: pick(r.business_name, fallbackSite.name),
    shortName: pick(r.short_name, fallbackSite.shortName),
    tagline: pick(r.tagline, fallbackSite.tagline),
    url: pick(r.website_url, fallbackSite.url),
    phoneDisplay: phone || fallbackSite.phoneDisplay,
    phoneLink: phone ? `+${phone.replace(/\D/g, '')}` : fallbackSite.phoneLink,
    whatsapp: whatsappDigits || fallbackSite.whatsapp,
    email: pick(r.email, fallbackSite.email),
    address: pick(r.address, fallbackSite.address),
    mapsUrl: pick(r.maps_url, fallbackSite.mapsUrl),
    hours: pick(r.hours, fallbackSite.hours),
    foundedYear: r.founded_year && r.founded_year > 1900 ? r.founded_year : fallbackSite.foundedYear,
    social: {
      instagram: pick(r.instagram, fallbackSite.social.instagram),
      facebook: pick(r.facebook, fallbackSite.social.facebook),
      linkedin: pick(r.linkedin, fallbackSite.social.linkedin),
      youtube: pick(r.youtube, fallbackSite.social.youtube),
    },
    // Each hero slot falls back separately.
    heroImages: fallbackSite.heroImages.map((f, i) => text(r.hero_images?.[i]?.url) || f),
  };
}

function toProduct(r: ProductRow): Product {
  const images = (r.images ?? []).filter((i) => i && i.url);
  return {
    id: r.id,
    title: r.title,
    category: '', // filled in by build()
    subcategory: r.subcategory_id,
    image: images[0]?.url ?? PLACEHOLDER_IMAGE,
    gallery: images.slice(1).map((i) => i.url),
    client: text(r.client),
    quantity: r.quantity ?? 0,
    unit: text(r.unit) || undefined,
    year: r.year ?? new Date().getFullYear(),
    material: text(r.material),
    printing: text(r.printing),
    moq: text(r.moq),
    gsm: text(r.gsm) || undefined,
    size: text(r.size) || undefined,
    colours: text(r.colours),
    summary: text(r.summary),
    featured: r.featured,
    ...priceFields(r),
    gstRate: r.gst_rate != null && r.gst_rate !== '' && Number(r.gst_rate) >= 0 ? Number(r.gst_rate) : undefined,
  };
}

/** Calculator price fields (numeric columns may arrive as strings). */
function priceFields(r: ProductRow): Pick<Product, 'price' | 'priceUnit' | 'minQty' | 'priceTiers'> {
  const price = r.price == null || r.price === '' ? NaN : Number(r.price);
  if (!(price > 0)) return {};
  return {
    price,
    priceUnit: r.price_unit === 'sqft' ? 'sqft' : 'pcs',
    minQty: r.min_qty && r.min_qty > 0 ? r.min_qty : undefined,
    priceTiers: (r.price_tiers ?? [])
      .map((t) => ({ minQty: Number(t.min_qty), price: Number(t.price) }))
      .filter((t) => t.minQty > 0 && t.price > 0)
      .sort((a, b) => a.minQty - b.minQty),
  };
}

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_KEY!,
      Accept: 'application/json',
      // Legacy anon keys are JWTs and are also sent as a bearer token; new publishable keys are not.
      ...(SUPABASE_KEY!.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {}),
    },
    signal,
  });
  if (!res.ok) throw new Error(`Supabase ${res.status} on ${path.split('?')[0]}`);
  return res.json() as Promise<T>;
}

let loading: Promise<void> | null = null;

/** Fetch the latest content from Supabase. Safe to call many times. */
export function loadCatalog(): Promise<void> {
  if (!isSupabaseConfigured) return Promise.resolve();
  if (loading) return loading;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  loading = (async () => {
    try {
      const [siteRows, cats, subs, prods] = await Promise.all([
        get<SiteRow[]>('site_settings?select=*&id=eq.1', controller.signal),
        get<CategoryRow[]>('categories?select=id,label,lead,icon&is_active=eq.true&order=sort_order.asc,label.asc', controller.signal),
        get<SubcategoryRow[]>('subcategories?select=id,category_id,label,blurb,moq,gsm,sizes,lead_time&is_active=eq.true&order=sort_order.asc,label.asc', controller.signal),
        get<ProductRow[]>('products?select=*&is_published=eq.true&order=sort_order.asc,created_at.desc', controller.signal),
      ]);
      // Clients are optional: if the table isn't set up yet, the rest still loads.
      const clientRows = await get<{ name: string; logo: { url?: string } | null }[]>(
        'clients?select=name,logo&is_active=eq.true&order=sort_order.asc,created_at.asc',
        controller.signal,
      ).catch(() => null);
      const clients: Client[] = clientRows
        ? clientRows.filter((c) => text(c.name)).map((c) => ({ name: text(c.name), logo: text(c.logo?.url) || undefined }))
        : fallbackClients;

      const site = mergeSite(siteRows[0]);
      // An empty database (not set up yet) keeps the built-in catalog but still uses remote business details.
      const raw: RawCatalog =
        cats.length === 0
          ? { site, clients, categories: fallbackCategories, subcategories: fallbackSubcategories, products: fallbackProducts }
          : {
              site,
              clients,
              categories: cats.map((c) => ({ id: c.id, label: c.label, lead: text(c.lead), icon: text(c.icon) || 'package' })),
              subcategories: subs.map((s) => ({
                id: s.id,
                category: s.category_id,
                label: s.label,
                blurb: text(s.blurb),
                moq: text(s.moq),
                gsm: text(s.gsm),
                sizes: text(s.sizes),
                leadTime: text(s.lead_time),
              })),
              products: prods.map(toProduct),
            };
      writeCache(raw);
      setCatalog(build(raw, 'live'));
    } catch (err) {
      // Keep showing cached / built-in content.
      console.warn('[catalog] Using fallback content:', err);
    } finally {
      clearTimeout(timer);
      loading = null;
    }
  })();
  return loading;
}
