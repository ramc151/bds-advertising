import { ArrowUp } from 'lucide-react';
import { useCatalog } from '../data/catalog';
import type { Category, Subcategory } from '../data/categories';
import { whatsappLink } from '../lib/utils';
import { FacebookIcon, InstagramIcon, LinkedinIcon, Logo, WhatsAppIcon, YoutubeIcon } from './BrandIcons';

interface Props {
  onSelect: (category: Category, sub: Subcategory | null) => void;
}

export function Footer({ onSelect }: Props) {
  const { site, categories, subcategories } = useCatalog();
  const socials = [
    { href: site.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: site.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: site.social.linkedin, label: 'LinkedIn', Icon: LinkedinIcon },
    { href: site.social.youtube, label: 'YouTube', Icon: YoutubeIcon },
  ].filter((s) => s.href);

  const col = (category: Category) =>
    subcategories
      .filter((s) => s.category === category)
      .map((s) => (
        <li key={s.id}>
          <button type="button" onClick={() => onSelect(category, s.id)}>{s.label}</button>
        </li>
      ));

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <h2>Have a logo? Let’s put it on something.</h2>
          <a className="btn btn--primary btn--lg" href={whatsappLink(`Hi ${site.name}, I'd like a quote.`)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> Start on WhatsApp
          </a>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <Logo light />
            <p>{site.tagline}</p>
            {socials.length > 0 && (
              <div className="footer__social">
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>
          {categories
            .filter((c) => subcategories.some((s) => s.category === c.id))
            .map((c) => (
              <div key={c.id}>
                <h3>{c.label}</h3>
                <ul>{col(c.id)}</ul>
              </div>
            ))}
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href={`tel:${site.phoneLink}`}>{site.phoneDisplay}</a></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              {site.address && <li><span>{site.address}</span></li>}
              {site.hours && <li><span>{site.hours}</span></li>}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <a href="#top" className="footer__top">Back to top <ArrowUp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  const { site } = useCatalog();
  return (
    <a
      className="fab"
      href={whatsappLink(`Hi ${site.name}, I have a question about custom bags, t-shirts, printing or gifts.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
