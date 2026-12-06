import { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { fallbackSite } from '../config/site';
import { useCatalog } from '../data/catalog';
import { compactNumber, imageSrcSet, imageUrl, whatsappLink } from '../lib/utils';
import { WhatsAppIcon } from './BrandIcons';


interface HeroImgProps {
  src: string;
  /** Built-in image used if src fails to load (e.g. deleted from Cloudinary). */
  fallback: string;
  w: number;
  h: number;
  widths: number[];
  sizes: string;
  priority?: boolean;
}

function HeroImg({ src, fallback, w, h, widths, sizes, priority }: HeroImgProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const url = failed === src && fallback !== src ? fallback : src;
  return (
    <img
      key={url}
      src={imageUrl(url, w, h)}
      srcSet={imageSrcSet(url, widths, h / w)}
      sizes={sizes}
      alt=""
      fetchPriority={priority ? 'high' : undefined}
      width={w}
      height={h}
      onError={() => setFailed(src)}
    />
  );
}

export function Hero() {
  const { site, products, subcategories } = useCatalog();
  const [main, top, bottom] = site.heroImages;
  const heroImages = { main, top, bottom };
  // Only count items measured in pieces (hoardings etc. are counted separately).
  const units = products.reduce((sum, p) => sum + (p.unit ? 0 : p.quantity), 0);
  const years = site.foundedYear ? new Date().getFullYear() - site.foundedYear : 0;

  const stats = [
    { value: `${products.length}+`, label: 'Projects delivered' },
    { value: compactNumber(units), label: 'Pieces produced' },
    { value: String(subcategories.length), label: 'Product categories' },
    ...(years > 0 ? [{ value: `${years}+`, label: 'Years in business' }] : []),
  ];

  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="dot" /> Bags · T-shirts · Flex · Print · Gifts
          </p>
          <h1 className="hero__title">
            Your brand, <em>printed</em> on everything people carry, wear & see.
          </h1>
          <p className="hero__lead">
            {site.name} prints and delivers custom bags, t-shirts, flex, banners, hoardings, standees,
            leaflets, posters and corporate gifts for companies, events, schools and stores. Browse the work we’ve already
            delivered, then tell us what you need.
          </p>
          <div className="hero__ctas">
            <a href="#work" className="btn btn--dark btn--lg">
              See our work <ArrowRight size={18} />
            </a>
            <a href="#price" className="btn btn--primary btn--lg">
              <Calculator size={18} /> Check price instantly
            </a>
            <a
              href={whatsappLink(`Hi ${site.name}, I saw your website and want to discuss an order.`)}
              className="btn btn--ghost btn--lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={18} /> WhatsApp us
            </a>
          </div>

          <dl className="hero__stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero__art" aria-hidden="true">
          <figure className="hero__img hero__img--main">
            <HeroImg src={heroImages.main} fallback={fallbackSite.heroImages[0]} w={720} h={900} widths={[480, 720, 1000]} sizes="(max-width: 960px) 60vw, 34vw" priority />
          </figure>
          <figure className="hero__img hero__img--top">
            <HeroImg src={heroImages.top} fallback={fallbackSite.heroImages[1]} w={420} h={420} widths={[300, 420, 640]} sizes="(max-width: 960px) 36vw, 18vw" />
          </figure>
          <figure className="hero__img hero__img--bottom">
            <HeroImg src={heroImages.bottom} fallback={fallbackSite.heroImages[2]} w={420} h={420} widths={[300, 420, 640]} sizes="(max-width: 960px) 36vw, 18vw" />
          </figure>
          <div className="hero__badge">
            <strong>{compactNumber(units)}</strong>
            <span>pieces delivered</span>
          </div>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((k) => (
            <span key={k}>
              {subcategories.map((s) => (
                <span key={s.id} className="ticker__item">{s.label}<i>✦</i></span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
