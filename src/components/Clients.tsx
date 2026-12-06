import { useState } from 'react';
import { useCatalog } from '../data/catalog';
import type { Client } from '../data/clients';
import { logoUrl } from '../lib/utils';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

function ClientLogo({ client }: { client: Client }) {
  const [failed, setFailed] = useState(false);
  if (!client.logo || failed) return <span className="client__initials" aria-hidden="true">{initials(client.name)}</span>;
  return (
    <img
      src={logoUrl(client.logo, 320, 160)}
      srcSet={`${logoUrl(client.logo, 320, 160)} 1x, ${logoUrl(client.logo, 640, 320)} 2x`}
      alt=""
      loading="lazy"
      decoding="async"
      width={160}
      height={80}
      onError={() => setFailed(true)}
    />
  );
}

/** "Our clients" — company logos and names. Hidden when there are no clients. */
export function Clients() {
  const { clients } = useCatalog();
  if (!clients.length) return null;

  return (
    <section className="section clients" id="clients" aria-labelledby="clients-title">
      <div className="container">
        <div className="section__head">
          <p className="eyebrow"><span className="dot" /> Our clients</p>
          <h2 id="clients-title" className="section__title">Brands that trust us.</h2>
        </div>
        <ul className="clients__grid">
          {clients.map((c) => (
            <li key={c.name} className="client">
              <div className="client__logo">
                <ClientLogo client={c} />
              </div>
              <p className="client__name">{c.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
