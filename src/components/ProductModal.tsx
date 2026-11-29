import { useEffect, useRef, useState } from 'react';
import { Calculator, ChevronLeft, ChevronRight, Link2, Check, X, Mail } from 'lucide-react';
import type { Product } from '../data/products';
import { useCatalog } from '../data/catalog';
import { formatNumber, imageSrcSet, imageUrl, mailtoLink, whatsappLink } from '../lib/utils';
import { WhatsAppIcon } from './BrandIcons';
import { formatINR } from '../lib/price';
import { defaultGstFor } from '../data/pricing';

/** "₹160 / pc · ₹135 from 500 pcs" — empty when the item has no price. */
function priceText(p: Product): string | undefined {
  if (!p.price) return undefined;
  const per = p.priceUnit === 'sqft' ? 'sq ft' : 'pc';
  const best = p.priceTiers?.length ? p.priceTiers[p.priceTiers.length - 1] : undefined;
  return [
    `${formatINR(p.price)} / ${per}`,
    best ? `${formatINR(best.price)} / ${per} from ${formatNumber(best.minQty)} ${p.priceUnit === 'sqft' ? 'sq ft' : 'pcs'}` : '',
    `excl. ${p.gstRate ?? defaultGstFor(p.category)}% GST`,
  ]
    .filter(Boolean)
    .join(' · ');
}

interface Props {
  product: Product | null;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  onCheckPrice: (product: Product) => void;
}

export function ProductModal({ product, onClose, onStep, onCheckPrice }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (product && !dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('no-scroll');
    } else if (!product && dialog.open) {
      dialog.close();
    }
    if (!product) document.documentElement.classList.remove('no-scroll');
  }, [product]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {product && <ModalBody key={product.id} product={product} onClose={onClose} onStep={onStep} onCheckPrice={onCheckPrice} />}
    </dialog>
  );
}

function ModalBody({ product, onClose, onStep, onCheckPrice }: { product: Product; onClose: () => void; onStep: (dir: 1 | -1) => void; onCheckPrice: (product: Product) => void }) {
  const images = [product.image, ...(product.gallery ?? [])];
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = (dir: number) => setIndex((i) => (i + dir + images.length) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStep]);

  const { site, categoryLabels, subcategoryById } = useCatalog();
  const sub = subcategoryById[product.subcategory] ?? { label: '' };
  const enquiry = `Hi ${site.name}, I saw "${product.title}" (${sub.label}) on your website. I'd like something similar.\n\nQuantity / size needed:\nMy logo/brand: \nRequired by (date): `;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${product.title} — ${site.name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user cancelled share */
    }
  };

  const details: [string, string][] = (
    [
      ['Client', product.client],
      ['Quantity delivered', `${formatNumber(product.quantity)} ${product.unit ?? 'pieces'}`],
      ['Size', product.size],
      ['Material', product.material],
      ['GSM / weight', product.gsm],
      ['Branding / print', product.printing],
      ['Colours', product.colours],
      ['Price', priceText(product)],
      ['Min. order', product.moq],
      ['Year', String(product.year)],
    ] as [string, string | undefined][]
  ).filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="modal__inner">
      <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
        <X size={22} />
      </button>

      <div
        className="modal__gallery"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || images.length < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div className="modal__stage">
          <img
            key={images[index]}
            src={imageUrl(images[index], 1000, 1100)}
            srcSet={imageSrcSet(images[index], [600, 800, 1000, 1300], 1.1)}
            sizes="(max-width: 860px) 100vw, 55vw"
            alt={`${product.title} — photo ${index + 1} of ${images.length}`}
            width={1000}
            height={1100}
          />
          {images.length > 1 && (
            <>
              <button type="button" className="modal__arrow modal__arrow--prev" onClick={() => go(-1)} aria-label="Previous photo">
                <ChevronLeft size={22} />
              </button>
              <button type="button" className="modal__arrow modal__arrow--next" onClick={() => go(1)} aria-label="Next photo">
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className="modal__thumbs">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                className={i === index ? 'is-active' : ''}
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
              >
                <img src={imageUrl(src, 160, 160)} alt="" width={80} height={80} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="modal__info">
        <p className="modal__crumbs">
          {categoryLabels[product.category]} <span aria-hidden="true">/</span> {sub.label}
        </p>
        <h2 id="modal-title" className="modal__title">{product.title}</h2>
        <p className="modal__summary">{product.summary}</p>

        <dl className="spec">
          {details.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="modal__ctas">
          <a className="btn btn--primary btn--block btn--lg" href={whatsappLink(enquiry)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> Order something similar
          </a>
          <button type="button" className="btn btn--dark btn--block btn--lg" onClick={() => onCheckPrice(product)}>
            <Calculator size={18} /> Check price & quantity
          </button>
          <div className="modal__secondary">
            <a className="btn btn--ghost" href={mailtoLink(`Enquiry: ${product.title}`, enquiry)}>
              <Mail size={16} /> Email
            </a>
            <button type="button" className="btn btn--ghost" onClick={share}>
              {copied ? <Check size={16} /> : <Link2 size={16} />} {copied ? 'Link copied' : 'Share'}
            </button>
          </div>
        </div>

        <div className="modal__steps">
          <button type="button" onClick={() => onStep(-1)}><ChevronLeft size={16} /> Previous</button>
          <button type="button" onClick={() => onStep(1)}>Next <ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
