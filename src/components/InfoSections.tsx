import {
  Brush, Layers, Printer, Scissors, Sparkles, Stamp,
  MessageCircle, PenTool, Package, Truck,
  Building2, GraduationCap, CalendarDays, Store, Dumbbell, Heart, Hotel, Megaphone,
  BadgeCheck, Ruler, Users, Clock,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import { useCatalog } from '../data/catalog';
import { flexMaterials, paperMaterials, type Category, type MaterialInfo } from '../data/categories';

/* ───────────── Printing & branding methods ───────────── */

const methods = [
  { Icon: Printer, title: 'Screen printing', text: 'Bold, long-lasting colours. The best value for bulk orders with 1–4 colour logos.', best: 'Bulk tees & totes' },
  { Icon: Scissors, title: 'Embroidery', text: 'Stitched logos with a premium raised finish that never fades or cracks.', best: 'Polos, caps, backpacks' },
  { Icon: Layers, title: 'DTF printing', text: 'Full-colour, photo-quality prints with no colour limit. Great for detailed artwork.', best: 'Small runs, multi-colour' },
  { Icon: Sparkles, title: 'Sublimation', text: 'Edge-to-edge all-over printing on polyester fabric. Soft feel, vivid colours.', best: 'Sports jerseys, printed bags' },
  { Icon: Brush, title: 'Heat transfer & vinyl', text: 'Crisp names, numbers and reflective finishes added piece by piece.', best: 'Team names & numbers' },
  { Icon: Stamp, title: 'Patches, tags & emboss', text: 'Rubber patches, woven labels, metal tags and debossed leather logos.', best: 'Premium bags & gifting' },
];

export function Printing() {
  return (
    <section className="section section--dark" id="printing" aria-labelledby="printing-title">
      <div className="container">
        <div className="section__head section__head--row">
          <div>
            <p className="eyebrow eyebrow--light"><span className="dot" /> Branding options</p>
            <h2 id="printing-title" className="section__title">Every way to put your logo on it.</h2>
          </div>
          <p className="section__lead">
            We’ll recommend the right method for your design, fabric, quantity and budget — and
            share a sample before bulk production.
          </p>
        </div>
        <div className="methods">
          {methods.map(({ Icon, title, text, best }) => (
            <article key={title} className="method">
              <span className="method__icon"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
              <p className="method__best">Best for: {best}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Materials, GSM & minimum order ───────────── */

export function Materials() {
  const { categoryLabels, categoryOrder: allCategories, subcategories } = useCatalog();
  const categoryOrder = allCategories.filter((c) => subcategories.some((s) => s.category === c));
  const [tabRaw, setTab] = useState<Category>('signage');
  const tab = categoryOrder.includes(tabRaw) ? tabRaw : categoryOrder[0] ?? '';
  const rows = subcategories.filter((s) => s.category === tab);

  return (
    <section className="section" id="materials" aria-labelledby="materials-title">
      <div className="container">
        <div className="section__head section__head--row">
          <div>
            <p className="eyebrow"><span className="dot" /> Materials, GSM & MOQ</p>
            <h2 id="materials-title" className="section__title">Know the GSM and minimum order before you ask.</h2>
          </div>
          <p className="section__lead">
            GSM (grams per square metre) is the weight of the fabric, flex or paper — higher GSM
            means a thicker, stronger, longer-lasting product.
          </p>
        </div>

        <MaterialGuide title="Flex & vinyl guide" items={flexMaterials} />
        <MaterialGuide title="Paper guide — leaflets, brochures & posters" items={paperMaterials} />

        <div className="moq">
          <div className="moq__head">
            <h3 className="subhead">Minimum order & specifications</h3>
            <div className="tabs tabs--sm" role="tablist" aria-label="Product family">
              {categoryOrder.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={tab === c}
                  className={`tab${tab === c ? ' is-active' : ''}`}
                  onClick={() => setTab(c)}
                >
                  {categoryLabels[c]}
                </button>
              ))}
            </div>
          </div>

          <div className="moq__table" role="table" aria-label={`${categoryLabels[tab]} specifications`}>
            <div className="moq__row moq__row--head" role="row">
              <span role="columnheader">Product</span>
              <span role="columnheader">Min. order</span>
              <span role="columnheader">GSM / material</span>
              <span role="columnheader">Sizes</span>
              <span role="columnheader">Ready in</span>
            </div>
            {rows.map((s) => (
              <div key={s.id} className="moq__row" role="row">
                <span role="cell" className="moq__name">{s.label}</span>
                <span role="cell" data-label="Min. order"><strong className="moq__pill">{s.moq}</strong></span>
                <span role="cell" data-label="GSM / material">{s.gsm}</span>
                <span role="cell" data-label="Sizes">{s.sizes}</span>
                <span role="cell" data-label="Ready in">{s.leadTime}</span>
              </div>
            ))}
          </div>
          <p className="moq__note">
            Timelines start after artwork approval. Need less than the minimum or a rush delivery?
            Message us — we’ll try to make it work.
          </p>
        </div>
      </div>
    </section>
  );
}

function MaterialGuide({ title, items }: { title: string; items: MaterialInfo[] }) {
  return (
    <div className="guide">
      <h3 className="subhead">{title}</h3>
      <p className="swipe-hint" aria-hidden="true">Swipe to compare →</p>
      <ul className="flex-guide">
        {items.map((m) => (
          <li key={m.name} className={`flex-card${m.highlight ? ' flex-card--hl' : ''}`}>
            {m.highlight && <span className="flex-card__badge">Most popular</span>}
            <h4>{m.name}</h4>
            <p className="flex-card__gsm">{m.gsm}</p>
            <p className="flex-card__note">{m.note}</p>
            <dl>
              <div><dt>Best for</dt><dd>{m.bestFor}</dd></div>
              <div><dt>{m.detailLabel}</dt><dd>{m.detail}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Process ───────────── */

const steps = [
  { Icon: MessageCircle, title: 'Share your idea', text: 'Tell us the product, quantity, colours and delivery date. Send your logo on WhatsApp or email.' },
  { Icon: PenTool, title: 'Mock-up & quote', text: 'We send a digital mock-up and a clear price. Changes are free until you’re happy.' },
  { Icon: Package, title: 'Sample & production', text: 'After approval we make a sample, then run bulk production with quality checks.' },
  { Icon: Truck, title: 'Packed & delivered', text: 'Orders are packed, counted and shipped to your office, venue or multiple locations.' },
];

export function Process() {
  return (
    <section className="section" id="process" aria-labelledby="process-title">
      <div className="container">
        <div className="section__head">
          <p className="eyebrow"><span className="dot" /> How it works</p>
          <h2 id="process-title" className="section__title">From logo to delivery in four steps.</h2>
        </div>
        <ol className="steps">
          {steps.map(({ Icon, title, text }, i) => (
            <li key={title} className="step">
              <span className="step__num">0{i + 1}</span>
              <span className="step__icon"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── Why us + industries ───────────── */

const reasons = [
  { Icon: BadgeCheck, title: 'Quality checked', text: 'Every piece is checked for print, stitching and size before packing.' },
  { Icon: Ruler, title: 'Fully custom', text: 'Choose fabric, colour, size range, print position and packaging.' },
  { Icon: Clock, title: 'On-time delivery', text: 'We commit to a date before production starts — and keep it.' },
  { Icon: Users, title: 'Small to bulk', text: 'From a few dozen pieces for a team to thousands for a campaign.' },
];

const industries = [
  { Icon: Building2, label: 'Corporates & IT' },
  { Icon: GraduationCap, label: 'Schools & colleges' },
  { Icon: CalendarDays, label: 'Events & festivals' },
  { Icon: Store, label: 'Retail stores' },
  { Icon: Dumbbell, label: 'Gyms & sports' },
  { Icon: Hotel, label: 'Hotels & cafés' },
  { Icon: Heart, label: 'NGOs & campaigns' },
  { Icon: Megaphone, label: 'Brand promotions' },
];

export function WhyUs() {
  const { site } = useCatalog();
  return (
    <section className="section section--tint" aria-labelledby="why-title">
      <div className="container why">
        <div>
          <p className="eyebrow"><span className="dot" /> Why {site.shortName}</p>
          <h2 id="why-title" className="section__title">An advertising team that also runs production.</h2>
          <p className="section__lead">
            We understand branding, so your logo looks right — and we manage production, so your
            order arrives on time.
          </p>
          <ul className="reasons">
            {reasons.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="reasons__icon"><Icon size={20} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="industries">
          <h3>Who we work with</h3>
          <ul>
            {industries.map(({ Icon, label }) => (
              <li key={label}><Icon size={20} /> {label}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */

const faqs = [
  { q: 'What is the minimum order quantity?', a: 'Flex, banners, standees and hoardings can be ordered from just 1 piece. Leaflets start from 1,000 pieces (100 with digital printing), brochures from 500 and posters from 50. T-shirts usually start from 50 pieces (30 for hoodies) and bags from 50–100 pieces. See the “GSM & MOQ” table above for every product.' },
  { q: 'Which paper GSM is best for leaflets and posters?', a: '90 GSM maplitho is the most economical for bulk handouts, 130 GSM art paper is the standard for colourful leaflets, 170 GSM feels premium and suits posters, and 250–300 GSM art card is used for brochure covers and sturdy window posters.' },
  { q: 'What is Star Flex and how is it different from normal flex?', a: 'Star flex is a heavier, premium flex (around 340–380 GSM) with brighter print and better tear and weather resistance — ideal for hoardings and shop fronts. Normal flex (240–280 GSM) is cheaper and good for short-term banners and events.' },
  { q: 'Which GSM should I choose for t-shirts?', a: '160–180 GSM is ideal for events and campaigns, 200–220 GSM feels premium for merchandise and polos, and 280–360 GSM fleece is used for hoodies and sweatshirts.' },
  { q: 'How long does an order take?', a: 'Flex, banners, standees and posters are usually ready in 1–3 days, leaflets and brochures in 2–6 days. T-shirts take 5–10 days and bags 7–20 days after artwork approval. Urgent orders can often be done faster — tell us your date.' },
  { q: 'Can you arrange any kind of gift?', a: 'Yes. Along with hampers, mugs, bottles, diaries and trophies, we source and brand almost any gift item. Choose “Any other gift” in the price calculator, describe what you need with your budget, and we’ll send options with photos and prices on WhatsApp.' },
  { q: 'Do you install hoardings and large flex?', a: 'Yes. We print, deliver and mount flex on hoardings, shop fronts and frames, and can also replace old flex on existing structures.' },
  { q: 'Can I see a sample before bulk production?', a: 'Yes. We share a digital mock-up first, and a physical sample can be made before the full run starts.' },
  { q: 'Do you help with the design?', a: 'Yes. Send us your logo (or even a rough idea) and our team will prepare the artwork and placement for you.' },
  { q: 'Which sizes and colours are available?', a: 'T-shirts are available from kids’ sizes to 3XL in a wide range of colours. Bags can be made in custom colours for bulk orders.' },
  { q: 'Do you deliver to other cities?', a: 'Yes. We ship across the country and can split one order across multiple office or event addresses.' },
];

export function FAQ() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="container faq">
        <div className="section__head">
          <p className="eyebrow"><span className="dot" /> FAQ</p>
          <h2 id="faq-title" className="section__title">Questions customers ask us.</h2>
          <p className="section__lead">Can’t find your answer? Message us on WhatsApp — we reply quickly.</p>
        </div>
        <div className="faq__list">
          {faqs.map((f) => (
            <details key={f.q} className="faq__item">
              <summary>
                {f.q}
                <Plus size={20} aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
