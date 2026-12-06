import { useEffect, useState } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { useCatalog } from '../data/catalog';
import { whatsappLink } from '../lib/utils';
import { Logo, WhatsAppIcon } from './BrandIcons';

const links = [
  { href: '#work', label: 'Our Work' },
  { href: '#price', label: 'Prices' },
  { href: '#categories', label: 'Categories' },
  { href: '#printing', label: 'Printing' },
  { href: '#materials', label: 'GSM & MOQ' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const { site, clients } = useCatalog();
  // "Clients" link only when the section has something to show.
  const navLinks = clients.length ? [links[0], { href: '#clients', label: 'Clients' }, ...links.slice(1)] : links;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('no-scroll', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth > 1100 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <>
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <div className="container header__inner">
        <a href="#top" className="header__logo" aria-label={`${site.name} — home`} onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <nav className="header__nav" aria-label="Main">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>

        <div className="header__actions">
          <a className="header__phone" href={`tel:${site.phoneLink}`}>
            <Phone size={16} /> {site.phoneDisplay}
          </a>
          <a
            className="btn btn--primary btn--sm header__cta"
            href={whatsappLink(`Hi ${site.name}, I'd like a quote for custom bags, t-shirts, printing or gifts.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={16} /> Get a quote
          </a>
          <button
            type="button"
            className="header__toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>

    {/* Outside <header>: the header's backdrop blur would otherwise turn it into the
        containing block for this fixed panel and squash the menu to zero height. */}
    <div id="mobile-menu" className={`mobile-menu${open ? ' is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <a className="btn btn--primary btn--block" href={whatsappLink(`Hi ${site.name}, I'd like a quote for custom bags, t-shirts, printing or gifts.`)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> Chat on WhatsApp
          </a>
          <a className="btn btn--ghost btn--block" href={`tel:${site.phoneLink}`}>
            <Phone size={18} /> Call {site.phoneDisplay}
          </a>
        </div>
    </div>
    </>
  );
}
