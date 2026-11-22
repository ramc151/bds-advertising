import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Categories } from './components/Categories';
import { WorkGallery } from './components/WorkGallery';
import { ProductModal } from './components/ProductModal';
import { Printing, Materials, Process, WhyUs, FAQ } from './components/InfoSections';
import { Contact } from './components/Contact';
import { PriceCalculator } from './components/PriceCalculator';
import { Footer, WhatsAppFab } from './components/Footer';
import { productById, type Product } from './data/products';
import type { Category, Subcategory } from './data/categories';
import { site } from './config/site';
import { buildUrl, filterProducts, readUrlState, type CategoryFilter, type Filter } from './lib/filter';
import { scrollToId } from './lib/utils';

const baseTitle = document.title;

export default function App() {
  const [initial] = useState(readUrlState);
  const [filter, setFilter] = useState<Filter>({ category: initial.category, sub: initial.sub });
  const [openId, setOpenId] = useState<string | null>(initial.productId);

  const openProduct = openId ? productById(openId) ?? null : null;
  const [calcSub, setCalcSub] = useState<Subcategory>('printed-tees');

  // Keep state in sync with browser back / forward.
  useEffect(() => {
    // We manage scrolling ourselves (closing the popup must not jump the page).
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onPop = () => {
      const s = readUrlState();
      setFilter({ category: s.category, sub: s.sub });
      setOpenId(s.productId);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Page title reflects the open product (better sharing & history).
  useEffect(() => {
    document.title = openProduct ? `${openProduct.title} — ${site.name}` : baseTitle;
  }, [openProduct]);

  const changeFilter = useCallback((category: CategoryFilter, sub: Subcategory | null) => {
    const next = { category, sub };
    setFilter(next);
    window.history.replaceState(window.history.state, '', buildUrl(next, null));
  }, []);

  const selectAndScroll = useCallback(
    (category: Category, sub: Subcategory | null) => {
      changeFilter(category, sub);
      requestAnimationFrame(() => scrollToId('work'));
    },
    [changeFilter],
  );

  const open = useCallback(
    (id: string) => {
      window.history.pushState({ modal: true }, '', buildUrl(filter, id));
      setOpenId(id);
    },
    [filter],
  );

  const close = useCallback(() => {
    if (window.history.state?.modal) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', buildUrl(filter, null));
      setOpenId(null);
    }
  }, [filter]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!openId) return;
      const list = filterProducts(filter);
      const i = list.findIndex((p) => p.id === openId);
      const next = list[(i + dir + list.length) % list.length];
      window.history.replaceState(window.history.state, '', buildUrl(filter, next.id));
      setOpenId(next.id);
    },
    [filter, openId],
  );

  // From a product popup: close it, pre-select that product in the calculator and scroll there.
  const checkPrice = useCallback(
    (product: Product) => {
      setCalcSub(product.subcategory);
      close();
      setTimeout(() => scrollToId('price'), 150);
    },
    [close],
  );

  // Gentle reveal-on-scroll for section content.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = document.querySelectorAll('.section__head, .cat-group, .method, .step, .why > *, .faq__list, .contact > *, .flex-guide, .moq');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((el) => {
      el.classList.add('reveal--armed');
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <a className="skip-link" href="#work">Skip to our work</a>
      <Header />
      <main>
        <Hero />
        <WorkGallery category={filter.category} sub={filter.sub} onFilter={changeFilter} onOpen={open} />
        <PriceCalculator sub={calcSub} onSubChange={setCalcSub} />
        <Categories onSelect={selectAndScroll} />
        <Printing />
        <Materials />
        <Process />
        <WhyUs />
        <FAQ />
        <Contact />
      </main>
      <Footer onSelect={selectAndScroll} />
      <WhatsAppFab />
      <ProductModal product={openProduct} onClose={close} onStep={step} onCheckPrice={checkPrice} />
    </>
  );
}
