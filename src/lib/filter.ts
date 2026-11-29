import type { Catalog } from '../data/catalog';
import type { Product } from '../data/products';
import type { Category, Subcategory } from '../data/categories';

export type CategoryFilter = 'all' | Category;

export interface Filter {
  category: CategoryFilter;
  sub: Subcategory | null;
}

/** Products for a filter — featured first, then newest. */
export function filterProducts(catalog: Catalog, { category, sub }: Filter): Product[] {
  return catalog.products
    .filter((p) => (category === 'all' || p.category === category) && (!sub || p.subcategory === sub))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.year - a.year);
}

/** Drop filter values that don't exist in the (current) catalog. */
export function sanitizeFilter(catalog: Catalog, filter: Filter): Filter {
  const sub = filter.sub && catalog.subcategoryById[filter.sub] ? filter.sub : null;
  if (sub) return { category: catalog.subcategoryById[sub].category, sub };
  return { category: filter.category !== 'all' && catalog.categoryById[filter.category] ? filter.category : 'all', sub: null };
}

/** Raw URL state — validated later against the catalog, which may still be loading. */
export function readUrlState(): Filter & { productId: string | null } {
  const params = new URLSearchParams(window.location.search);
  return {
    category: params.get('cat') || 'all',
    sub: params.get('sub') || null,
    productId: params.get('p') || null,
  };
}

export function buildUrl(filter: Filter, productId: string | null): string {
  const params = new URLSearchParams();
  if (filter.category !== 'all') params.set('cat', filter.category);
  if (filter.sub) params.set('sub', filter.sub);
  if (productId) params.set('p', productId);
  const qs = params.toString();
  return `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
}
