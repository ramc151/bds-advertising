import { products, type Product } from '../data/products';
import { categoryOrder, subcategoryById, type Category, type Subcategory } from '../data/categories';

export type CategoryFilter = 'all' | Category;

export interface Filter {
  category: CategoryFilter;
  sub: Subcategory | null;
}

/** Products for a filter — featured first, then newest. */
export function filterProducts({ category, sub }: Filter): Product[] {
  return products
    .filter((p) => (category === 'all' || p.category === category) && (!sub || p.subcategory === sub))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.year - a.year);
}

export function readUrlState(): Filter & { productId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const rawCat = params.get('cat');
  const rawSub = params.get('sub') as Subcategory | null;
  const category: CategoryFilter = categoryOrder.includes(rawCat as Category) ? (rawCat as Category) : 'all';
  const sub = rawSub && subcategoryById[rawSub] && (category === 'all' || subcategoryById[rawSub].category === category) ? rawSub : null;
  const rawP = params.get('p');
  const productId = rawP && products.some((p) => p.id === rawP) ? rawP : null;
  return { category: sub ? subcategoryById[sub].category : category, sub, productId };
}

export function buildUrl(filter: Filter, productId: string | null): string {
  const params = new URLSearchParams();
  if (filter.category !== 'all') params.set('cat', filter.category);
  if (filter.sub) params.set('sub', filter.sub);
  if (productId) params.set('p', productId);
  const qs = params.toString();
  return `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
}
