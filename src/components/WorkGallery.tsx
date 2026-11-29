import { useMemo, useState } from 'react';
import { filterProducts, type CategoryFilter } from '../lib/filter';
import { useCatalog } from '../data/catalog';
import type { Category, Subcategory } from '../data/categories';
import { ProductCard } from './ProductCard';

interface Props {
  category: CategoryFilter;
  sub: Subcategory | null;
  onFilter: (category: CategoryFilter, sub: Subcategory | null) => void;
  onOpen: (id: string) => void;
}

const PAGE = 12;

export function WorkGallery({ category, sub, onFilter, onOpen }: Props) {
  const catalog = useCatalog();
  const { products, categoryLabels, categoryOrder, subcategories } = catalog;
  const [limit, setLimit] = useState(PAGE);
  const [lastFilter, setLastFilter] = useState(`${category}|${sub}`);

  // Reset pagination whenever the filter changes.
  const filterKey = `${category}|${sub}`;
  if (filterKey !== lastFilter) {
    setLastFilter(filterKey);
    setLimit(PAGE);
  }

  const filtered = useMemo(() => filterProducts(catalog, { category, sub }), [catalog, category, sub]);

  const tabs: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All work', count: products.length },
    ...categoryOrder.map((c) => ({
      id: c,
      label: categoryLabels[c],
      count: products.filter((p) => p.category === c).length,
    })).filter((t) => t.count > 0 || t.id === category),
  ];

  const chips = category === 'all' ? [] : subcategories.filter((s) => s.category === category);
  const visible = filtered.slice(0, limit);

  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section__head section__head--row">
          <div>
            <p className="eyebrow"><span className="dot" /> Portfolio</p>
            <h2 id="work-title" className="section__title">Work we’ve already delivered.</h2>
          </div>
          <p className="section__lead">
            Real orders for real clients. Tap any product to see the material, GSM, minimum order and
            quantity — and order something similar.
          </p>
        </div>

        <div className="filters">
          <div className="tabs" role="tablist" aria-label="Product type">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={category === t.id}
                className={`tab${category === t.id ? ' is-active' : ''}`}
                onClick={() => onFilter(t.id, null)}
              >
                {t.label} <span className="tab__count">{t.count}</span>
              </button>
            ))}
          </div>

          {chips.length > 0 && (
            <div className="chips" aria-label="Sub-category">
              <button type="button" className={`chip${!sub ? ' is-active' : ''}`} aria-pressed={!sub} onClick={() => onFilter(category, null)}>
                All {categoryLabels[category as Category]}
              </button>
              {chips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip${sub === c.id ? ' is-active' : ''}`}
                  aria-pressed={sub === c.id}
                  onClick={() => onFilter(category, c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="results-note" aria-live="polite">
          Showing {visible.length} of {filtered.length} projects
        </p>

        {filtered.length === 0 ? (
          <div className="empty">
            <p>No projects in this category yet — but we can make it for you.</p>
            <a href="#contact" className="btn btn--dark">Ask for a quote</a>
          </div>
        ) : (
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={onOpen} />
            ))}
          </div>
        )}

        {visible.length < filtered.length && (
          <div className="center">
            <button type="button" className="btn btn--ghost btn--lg" onClick={() => setLimit((l) => l + PAGE)}>
              Load more work ({filtered.length - visible.length} more)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
