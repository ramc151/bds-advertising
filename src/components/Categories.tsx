import { ArrowUpRight, Backpack, Gift, Newspaper, Shirt, Signpost } from 'lucide-react';
import { products } from '../data/products';
import { categoryLabels, categoryOrder, subcategories, type Category, type Subcategory } from '../data/categories';
import { imageUrl } from '../lib/utils';

interface Props {
  onSelect: (category: Category, sub: Subcategory | null) => void;
}

const groupInfo: Record<Category, { lead: string; Icon: typeof Shirt }> = {
  bags: { lead: 'Totes, backpacks, laptop bags, travel bags and handbags — made to order with your logo.', Icon: Backpack },
  tshirts: { lead: 'Printed tees, round necks, polos, hoodies and uniforms in any colour, GSM and size range.', Icon: Shirt },
  signage: { lead: 'Star flex, banners, hoardings and standees — printed fast, in any size, from a single piece.', Icon: Signpost },
  print: { lead: 'Leaflets, flyers, brochures and posters on the paper and GSM that suits your budget.', Icon: Newspaper },
  gifts: { lead: 'Corporate gifts, hampers, mugs, bottles, diaries, trophies — or any custom gift you need, branded with your logo.', Icon: Gift },
};

export function Categories({ onSelect }: Props) {
  return (
    <section className="section section--tint" id="categories" aria-labelledby="categories-title">
      <div className="container">
        <div className="section__head">
          <p className="eyebrow"><span className="dot" /> What we make</p>
          <h2 id="categories-title" className="section__title">Five product families, many styles.</h2>
          <p className="section__lead">Pick a category to jump straight to the work we’ve delivered in it.</p>
        </div>

        <div className="cat-groups">
          {categoryOrder.map((id) => {
            const { lead, Icon } = groupInfo[id];
            const subs = subcategories.filter((s) => s.category === id);
            const total = products.filter((p) => p.category === id).length;
            return (
              <article key={id} className="cat-group">
                <header className="cat-group__head">
                  <span className="cat-group__icon"><Icon size={22} /></span>
                  <div>
                    <h3>{categoryLabels[id]}</h3>
                    <p>{lead}</p>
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
