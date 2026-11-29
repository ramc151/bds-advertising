import { ArrowUpRight } from 'lucide-react';
import { useCatalog } from '../data/catalog';
import type { Category, Subcategory } from '../data/categories';
import { categoryIcon, countWord } from '../lib/icons';
import { imageUrl } from '../lib/utils';

interface Props {
  onSelect: (category: Category, sub: Subcategory | null) => void;
}

export function Categories({ onSelect }: Props) {
  const { categories, subcategories, products } = useCatalog();
  // Only show categories that have at least one sub-category.
  const visible = categories.filter((c) => subcategories.some((s) => s.category === c.id));
  if (!visible.length) return null;
  return (
    <section className="section section--tint" id="categories" aria-labelledby="categories-title">
      <div className="container">
        <div className="section__head">
          <p className="eyebrow"><span className="dot" /> What we make</p>
          <h2 id="categories-title" className="section__title">{countWord(visible.length)} product {visible.length === 1 ? 'family' : 'families'}, many styles.</h2>
          <p className="section__lead">Pick a category to jump straight to the work we’ve delivered in it.</p>
        </div>

        <div className="cat-groups">
          {visible.map(({ id, label, lead, icon }) => {
            const Icon = categoryIcon(icon);
            const subs = subcategories.filter((s) => s.category === id);
            const total = products.filter((p) => p.category === id).length;
            return (
              <article key={id} className="cat-group">
                <header className="cat-group__head">
                  <span className="cat-group__icon"><Icon size={22} /></span>
                  <div>
                    <h3>{label}</h3>
                    {lead && <p>{lead}</p>}
                  </div>
                  <button type="button" className="link-btn" onClick={() => onSelect(id, null)}>
                    View all {total} <ArrowUpRight size={16} />
                  </button>
                </header>
                <ul className="cat-list">
                  {subs.map((s) => {
                    const items = products.filter((p) => p.subcategory === s.id);
                    const cover = items[0]?.image;
                    return (
                      <li key={s.id}>
                        <button type="button" className="cat-tile" onClick={() => onSelect(id, s.id)}>
                          {cover && (
                            <img src={imageUrl(cover, 240, 240)} alt="" loading="lazy" width={120} height={120} />
                          )}
                          <span className="cat-tile__text">
                            <strong>{s.label}</strong>
                            <small>Min. order: {s.moq}</small>
                          </span>
                          <span className="cat-tile__count" aria-label={`${items.length} projects`}>{items.length}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
