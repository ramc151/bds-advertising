import { useMemo, useState } from 'react';
import { Calculator, Check, Minus, Plus, TrendingDown } from 'lucide-react';
import { useCatalog } from '../data/catalog';
import type { Category, Subcategory } from '../data/categories';
import { defaultGstFor, pricingFor, type PricedProduct, type PriceOption, type Tier } from '../data/pricing';
import { calculate, formatINR } from '../lib/price';
import { formatNumber, imageUrl, whatsappLink } from '../lib/utils';
import { WhatsAppIcon } from './BrandIcons';

interface Props {
  sub: Subcategory;
  /** Item to pre-select (from a product popup's "Check price"). */
  item?: string | null;
  onSubChange: (sub: Subcategory) => void;
}

export function PriceCalculator({ sub, item, onSubChange }: Props) {
  const { subcategories, subcategoryById, categoryLabels, categoryOrder: allCategories, products } = useCatalog();
  const categoryOrder = allCategories.filter((c) => subcategories.some((s) => s.category === c));
  const coverFor = (id: Subcategory) => products.find((p) => p.subcategory === id)?.image;
  const family = subcategoryById[sub]?.category;
  const familySubs = subcategories.filter((s) => s.category === family);

  const pickFamily = (c: Category) => {
    if (c === family) return;
    onSubChange(subcategories.find((s) => s.category === c)!.id);
  };

  return (
    <section className="section section--tint" id="price" aria-labelledby="price-title">
      <div className="container">
        <div className="section__head section__head--row">
          <div>
            <p className="eyebrow"><span className="dot" /> Instant price calculator</p>
            <h2 id="price-title" className="section__title">Check your price in seconds.</h2>
          </div>
          <p className="section__lead">
            Choose a product, material and quantity to see the price per piece and total — then
            send it to us on WhatsApp to confirm your order.
          </p>
        </div>

        <div className="calc">
            <fieldset className="calc__step">
              <legend><span className="calc__num">1</span> Choose a product</legend>
              <div className="tabs tabs--sm calc__families" role="tablist" aria-label="Product family">
                {categoryOrder.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={family === c}
                    className={`tab${family === c ? ' is-active' : ''}`}
                    onClick={() => pickFamily(c)}
                  >
                    {categoryLabels[c]}
                  </button>
                ))}
              </div>
              <div className="calc__products">
                {familySubs.map((s) => {
                  const cover = coverFor(s.id);
                  const active = s.id === sub;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`calc-product${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => onSubChange(s.id)}
                    >
                      {cover && <img src={imageUrl(cover, 120, 120)} alt="" width={44} height={44} loading="lazy" />}
                      <span>{s.label}</span>
                      {active && <Check size={16} className="calc-product__check" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Everything below resets when the product changes. */}
            <CalcBody key={`${sub}:${item ?? ''}`} sub={sub} product={pricingFor(sub, products)} initialOption={item} />
        </div>
      </div>
    </section>
  );
}

function CalcBody({ sub, product, initialOption }: { sub: Subcategory; product: PricedProduct; initialOption?: string | null }) {
  const { site, categoryLabels, subcategoryById } = useCatalog();
  const meta = subcategoryById[sub];
  // Minimum quantity: the item's own minimum, else the option's first price tier.
  const minFor = (o: PriceOption) =>
    o.minQty ?? (o.custom || !o.tiers.length ? product.minQty : Math.max(product.minQty, o.tiers[0][0]));
  const [optionId, setOptionId] = useState(() =>
    product.options.some((o) => o.id === initialOption) ? initialOption! : product.options[0].id,
  );
  const [addons, setAddons] = useState<string[]>([]);
  const [qtyText, setQtyText] = useState(() => {
    const o = product.options.find((x) => x.id === optionId) ?? product.options[0];
    const area = (o.unit ?? product.unit) === 'sqft';
    return String(Math.max(minFor(o), product.quickQty[area ? 0 : 1] ?? product.minQty));
  });
  const [w, setW] = useState(String(product.defaultSize?.w ?? 6));
  const [h, setH] = useState(String(product.defaultSize?.h ?? 3));
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  // "Any other item" (custom) option
  const [giftText, setGiftText] = useState('');
  const [budgetText, setBudgetText] = useState('');

  const option = product.options.find((o) => o.id === optionId) ?? product.options[0];
  const isArea = (option.unit ?? product.unit) === 'sqft';
  const isCustom = !!option.custom;
  // GST: the item's own rate from the admin, else the category default (5% t-shirts, 18% others).
  const gstRate = option.gstRate ?? defaultGstFor(meta?.category);
  const budget = Math.max(0, Number(budgetText) || 0);
  const minQty = minFor(option);

  const qty = Math.floor(Number(qtyText)) || 0;
  const size = { w: Number(w) || 0, h: Number(h) || 0 };
  const qtyError = qty < minQty ? `Minimum order is ${formatNumber(minQty)} ${isArea ? 'piece' : 'pcs'}` : '';
  const sizeError = isArea && (size.w <= 0 || size.h <= 0) ? 'Enter width and height in feet' : '';
  const giftError = isCustom && giftText.trim().length < 3 ? 'Tell us what you need' : '';
  const valid = !qtyError && !sizeError && !giftError;
  // Custom requests have no fixed price — show totals only when a budget is given.
  const hasPrice = !isCustom || budget > 0;

  const priceOption = isCustom ? { ...option, tiers: [[1, budget]] as Tier[] } : option;
  const quote = useMemo(() => calculate(product, priceOption, addons, Math.max(qty, 0), size, gstRate), [product, option, budget, addons, qty, size.w, size.h, gstRate]); // eslint-disable-line react-hooks/exhaustive-deps

  const unitLabel = isArea ? 'sq ft' : 'pc';
  const chosenAddons = (product.addons ?? []).filter((a) => addons.includes(a.id));

  const setQty = (n: number) => setQtyText(String(Math.max(minQty, n)));
  const step = qty >= 1000 ? 100 : qty >= 100 ? 10 : 1;
  const pickOption = (o: PriceOption) => {
    setOptionId(o.id);
    if (qty < minFor(o)) setQtyText(String(minFor(o)));
  };

  const totalText = formatINR(gstRate ? quote.total : quote.subtotal);
  const message = [
    `Hi ${site.name}, I'd like to order:`,
    '',
    `*Product:* ${meta.label} (${categoryLabels[meta.category]})`,
    isCustom ? `*Requirement:* ${giftText.trim()}` : `*Type:* ${option.label}`,
    chosenAddons.length ? `*Extras:* ${chosenAddons.map((a) => a.label).join(', ')}` : null,
    isArea ? `*Size:* ${size.w} × ${size.h} ft (${formatNumber(quote.areaPerPiece)} sq ft each)` : null,
    `*Quantity:* ${formatNumber(qty)} ${isArea ? (qty === 1 ? 'piece' : 'pieces') : 'pcs'}`,
    ...(isCustom
      ? [
          budget > 0 ? `*Budget per piece:* ${formatINR(budget)}${quote.addonRate ? ` + extras ${formatINR(quote.addonRate)}` : ''}` : '*Budget:* Please suggest options',
          budget > 0 ? `*Estimated budget:* ${totalText}${gstRate ? ` incl. ${gstRate}% GST` : ''}` : null,
        ]
      : [
          isArea ? `*Rate:* ${formatINR(quote.baseRate + quote.addonRate)} per sq ft` : null,
          `*Price per piece:* ${formatINR(quote.pricePerPiece)}`,
          `*Subtotal:* ${formatINR(quote.subtotal)}`,
          gstRate ? `*GST (${gstRate}%):* ${formatINR(quote.gst)}` : null,
          `*Estimated total:* ${totalText}`,
        ]),
    '',
    name.trim() ? `Name: ${name.trim()}` : null,
    city.trim() ? `Delivery city: ${city.trim()}` : null,
    isCustom ? 'Please share options, photos and your best price.' : 'Please confirm the final price and delivery date.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  return (
    <>
      <fieldset className="calc__step">
        <legend><span className="calc__num">2</span> Material / type</legend>
        <div className="calc__options">
          {product.options.map((o) => {
            const from = o.tiers.length ? o.tiers[o.tiers.length - 1][1] : 0;
            return (
              <label key={o.id} className={`calc-option${o.id === option.id ? ' is-active' : ''}${o.custom ? ' calc-option--custom' : ''}`}>
                <input type="radio" name={`opt-${sub}`} value={o.id} checked={o.id === option.id} onChange={() => pickOption(o)} />
                <span className="calc-option__label">{o.label}</span>
                <span className="calc-option__price">{o.custom ? 'Price on request' : `from ${formatINR(from)}/${unitLabel}`}</span>
              </label>
            );
          })}
        </div>

        {isCustom && (
          <div className="calc__custom">
            <div className="field">
              <label htmlFor="calc-gift">What do you need? <span aria-hidden="true">*</span></label>
              <textarea
                id="calc-gift"
                rows={3}
                placeholder={meta.category === 'gifts' ? 'e.g. Wireless chargers with logo, or a gift box with mug + diary + pen' : 'Describe the item, size, material, colours and branding'}
                value={giftText}
                onChange={(e) => setGiftText(e.target.value)}
                aria-invalid={!!giftError && giftText.length > 0}
              />
            </div>
            <div className="field">
              <label htmlFor="calc-budget">Budget per piece (₹) <small>optional</small></label>
              <input id="calc-budget" type="number" inputMode="numeric" min={0} placeholder="e.g. 300" value={budgetText} onChange={(e) => setBudgetText(e.target.value)} />
            </div>
          </div>
        )}
      </fieldset>

      {product.addons && product.addons.length > 0 && (
        <fieldset className="calc__step">
          <legend><span className="calc__num">3</span> Extras <small>(optional)</small></legend>
          <div className="calc__addons">
            {product.addons.map((a) => {
              const on = addons.includes(a.id);
              return (
                <label key={a.id} className={`calc-addon${on ? ' is-active' : ''}`}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => setAddons((cur) => (on ? cur.filter((x) => x !== a.id) : [...cur, a.id]))}
                  />
                  <span className="calc-addon__box" aria-hidden="true">{on && <Check size={14} />}</span>
                  <span>{a.label}</span>
                  <span className="calc-addon__price">+{formatINR(a.price)}/{unitLabel}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="calc__step">
        <legend>
          <span className="calc__num">{product.addons?.length ? 4 : 3}</span> {isArea ? 'Size & quantity' : 'Quantity'}
        </legend>

        {isArea && (
          <div className="calc__size">
            <div className="calc__presets">
              {product.sizePresets?.map((p) => {
                const on = size.w === p.w && size.h === p.h;
                return (
                  <button key={`${p.w}x${p.h}`} type="button" className={`chip${on ? ' is-active' : ''}`} aria-pressed={on} onClick={() => { setW(String(p.w)); setH(String(p.h)); }}>
                    {p.w}×{p.h} ft
                  </button>
                );
              })}
            </div>
            <div className="calc__dims">
              <label>
                <span>Width (ft)</span>
                <input type="number" inputMode="decimal" min={0.5} step={0.5} value={w} onChange={(e) => setW(e.target.value)} />
              </label>
              <span className="calc__x" aria-hidden="true">×</span>
              <label>
                <span>Height (ft)</span>
                <input type="number" inputMode="decimal" min={0.5} step={0.5} value={h} onChange={(e) => setH(e.target.value)} />
              </label>
              <p className="calc__area">= <strong>{formatNumber(quote.areaPerPiece)}</strong> sq ft each</p>
            </div>
            {sizeError && <p className="field__error" role="alert">{sizeError}</p>}
          </div>
        )}

        <div className="calc__qty">
          <button type="button" className="calc__stepper" onClick={() => setQty(qty - step)} aria-label="Decrease quantity" disabled={qty <= minQty}>
            <Minus size={18} />
          </button>
          <label className="calc__qty-input">
            <span className="visually-hidden">Quantity</span>
            <input
              type="number"
              inputMode="numeric"
              min={minQty}
              value={qtyText}
              onChange={(e) => setQtyText(e.target.value)}
              onBlur={() => qty < minQty && setQty(minQty)}
              aria-invalid={!!qtyError}
              aria-describedby="qty-hint"
            />
            <span aria-hidden="true">{isArea ? 'pieces' : 'pcs'}</span>
          </label>
          <button type="button" className="calc__stepper" onClick={() => setQty(qty + step)} aria-label="Increase quantity">
            <Plus size={18} />
          </button>
        </div>
        <div className="calc__quick">
          {product.quickQty.map((q) => (
            <button key={q} type="button" className={`chip${qty === q ? ' is-active' : ''}`} aria-pressed={qty === q} onClick={() => setQtyText(String(q))}>
              {formatNumber(q)}
            </button>
          ))}
        </div>
        <p id="qty-hint" className={qtyError ? 'field__error' : 'calc__hint'} role={qtyError ? 'alert' : undefined}>
          {qtyError || (isCustom ? 'Any quantity — tell us how many you need' : null) || `Minimum order: ${isCustom ? meta.moq : `${formatNumber(minQty)} ${isArea ? (minQty === 1 ? 'piece' : 'pieces') : 'pcs'}`}`}
        </p>
      </fieldset>

      <fieldset className="calc__step calc__step--contact">
        <legend><span className="calc__num">{product.addons?.length ? 5 : 4}</span> Your details <small>(optional)</small></legend>
        <div className="form__row">
          <div className="field">
            <label htmlFor="calc-name">Name / company</label>
            <input id="calc-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="calc-city">Delivery city</label>
            <input id="calc-city" type="text" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
      </fieldset>

      <aside className="calc__summary" aria-live="polite" aria-label="Price summary">
        <p className="calc__summary-title"><Calculator size={16} /> Your estimate</p>
        <p className="calc__product">{meta.label}</p>
        <p className="calc__option">
          {isCustom ? giftText.trim() || 'Custom request' : option.label}
          {chosenAddons.length > 0 && <> · {chosenAddons.map((a) => a.label).join(', ')}</>}
        </p>

        <div className="calc__big">
          <span>{isCustom ? 'Your budget per piece' : 'Price per piece'}</span>
          <strong>{!valid ? '—' : hasPrice ? formatINR(quote.pricePerPiece) : 'On request'}</strong>
          {isArea && valid && <small>{formatINR(quote.baseRate + quote.addonRate)} per sq ft × {formatNumber(quote.areaPerPiece)} sq ft</small>}
          {isCustom && valid && !hasPrice && <small>Send your request — we’ll reply with options & prices.</small>}
        </div>

        <dl className="calc__rows">
          <div><dt>Quantity</dt><dd>{formatNumber(qty)} pcs{isArea && valid ? ` · ${formatNumber(quote.measure)} sq ft` : ''}</dd></div>
          {!isArea && hasPrice && quote.addonRate > 0 && (
            <div><dt>Rate</dt><dd>{formatINR(quote.baseRate)} + {formatINR(quote.addonRate)} extras</dd></div>
          )}
          <div><dt>Subtotal</dt><dd>{valid && hasPrice ? formatINR(quote.subtotal) : '—'}</dd></div>
          {gstRate > 0 && <div><dt>GST ({gstRate}%)</dt><dd>{valid && hasPrice ? formatINR(quote.gst) : '—'}</dd></div>}
          <div className="calc__total">
            <dt>{isCustom ? 'Estimated budget' : 'Total amount'}</dt>
            <dd>{valid && hasPrice ? totalText : '—'}</dd>
          </div>
        </dl>

        {valid && !isCustom && quote.next && (
          <button type="button" className="calc__nudge" onClick={() => setQty(quote.next!.pieces)}>
            <TrendingDown size={16} />
            <span>
              Order <strong>{formatNumber(quote.next.pieces)}+ {isArea ? 'pieces' : 'pcs'}</strong> to pay{' '}
              <strong>{formatINR(quote.next.rate + quote.addonRate)}/{unitLabel}</strong> — tap to apply
            </span>
          </button>
        )}

        {(giftError || qtyError || sizeError) && <p className="calc__need">{giftError || qtyError || sizeError}</p>}
        <a
          className={`btn btn--primary btn--block btn--lg${valid ? '' : ' is-disabled'}`}
          href={valid ? whatsappLink(message) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!valid}
          onClick={(e) => !valid && e.preventDefault()}
        >
          <WhatsAppIcon size={18} /> {isCustom ? 'Send request on WhatsApp' : 'Send order on WhatsApp'}
        </a>
        <p className="calc__disclaimer">
          Estimated price. Final price is confirmed after checking your design, colours and
          delivery location. Delivery charges extra if applicable.
        </p>
      </aside>
    </>
  );
}
