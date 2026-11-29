import { useState, type FormEvent } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useCatalog } from '../data/catalog';
import { mailtoLink, whatsappLink } from '../lib/utils';
import { WhatsAppIcon } from './BrandIcons';

interface FormState {
  name: string;
  company: string;
  phone: string;
  product: string;
  quantity: string;
  message: string;
}

const empty: FormState = { name: '', company: '', phone: '', product: '', quantity: '', message: '' };

export function Contact() {
  const { site, categoryLabels, categoryOrder, subcategories } = useCatalog();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const set = (k: keyof FormState) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er: typeof errors = {};
    if (form.name.trim().length < 2) er.name = 'Please enter your name';
    if (form.phone.replace(/\D/g, '').length < 10) er.phone = 'Please enter a valid phone number';
    if (!form.product) er.product = 'Please choose a product';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const buildMessage = () => {
    const lines = [
      `Name: ${form.name.trim()}`,
      form.company.trim() && `Company: ${form.company.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Product: ${form.product}`,
      form.quantity && `Quantity: ${form.quantity}`,
      form.message.trim() && `Details: ${form.message.trim()}`,
    ].filter(Boolean);
    return `Hi ${site.name}, I'd like a quote.\n\n${lines.join('\n')}`;
  };

  const send = (via: 'whatsapp' | 'email') => (e?: FormEvent) => {
    e?.preventDefault();
    if (!validate()) return;
    const msg = buildMessage();
    if (via === 'whatsapp') {
      window.open(whatsappLink(msg), '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = mailtoLink(`Quote request — ${form.product}`, msg);
    }
  };

  const productOptions = categoryOrder.map((c) => ({
    group: categoryLabels[c],
    items: subcategories.filter((s) => s.category === c),
  }));

  return (
    <section className="section section--tint" id="contact" aria-labelledby="contact-title">
      <div className="container contact">
        <div className="contact__info">
          <p className="eyebrow"><span className="dot" /> Get a quote</p>
          <h2 id="contact-title" className="section__title">Tell us what you need. We’ll reply with a mock-up and price.</h2>
          <p className="section__lead">
            Fill in the form and send it straight to our WhatsApp — or reach us directly using the
            details below.
          </p>

          <ul className="contact__list">
            <li>
              <span className="contact__icon"><WhatsAppIcon size={20} /></span>
              <div>
                <small>WhatsApp</small>
                <a href={whatsappLink(`Hi ${site.name}!`)} target="_blank" rel="noopener noreferrer">{site.phoneDisplay}</a>
              </div>
            </li>
            <li>
              <span className="contact__icon"><Phone size={20} /></span>
              <div>
                <small>Call us</small>
                <a href={`tel:${site.phoneLink}`}>{site.phoneDisplay}</a>
              </div>
            </li>
            <li>
              <span className="contact__icon"><Mail size={20} /></span>
              <div>
                <small>Email</small>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </div>
            </li>
            {site.address && (
              <li>
                <span className="contact__icon"><MapPin size={20} /></span>
                <div>
                  <small>Visit us</small>
                  {site.mapsUrl ? (
                    <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer">{site.address}</a>
                  ) : (
                    <span>{site.address}</span>
                  )}
                </div>
              </li>
            )}
            {site.hours && (
              <li>
                <span className="contact__icon"><Clock size={20} /></span>
                <div>
                  <small>Working hours</small>
                  <span>{site.hours}</span>
                </div>
              </li>
            )}
          </ul>
        </div>

        <form className="form" onSubmit={send('whatsapp')} noValidate>
          <div className="form__row">
            <Field label="Your name" error={errors.name} required>
              <input id="f-name" type="text" autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Company / organisation">
              <input id="f-company" type="text" autoComplete="organization" value={form.company} onChange={set('company')} />
            </Field>
          </div>
          <div className="form__row">
            <Field label="Phone / WhatsApp" error={errors.phone} required>
              <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
            </Field>
            <Field label="Approx. quantity">
              <select id="f-quantity" value={form.quantity} onChange={set('quantity')}>
                <option value="">Select</option>
                <option>1 – 10 (flex / banners)</option>
                <option>Below 50</option>
                <option>50 – 200</option>
                <option>200 – 500</option>
                <option>500 – 2,000</option>
                <option>2,000+</option>
                <option>10,000+ (leaflets)</option>
              </select>
            </Field>
          </div>
          <Field label="Product" error={errors.product} required>
            <select id="f-product" value={form.product} onChange={set('product')} aria-invalid={!!errors.product}>
              <option value="">Choose a product</option>
              {productOptions.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.items.map((s) => (
                    <option key={s.id} value={s.label}>{s.label}</option>
                  ))}
                </optgroup>
              ))}
              <option value="Other / not sure">Other / not sure</option>
            </select>
          </Field>
          <Field label="Details (size, GSM, colours, print, delivery date)">
            <textarea id="f-message" rows={4} value={form.message} onChange={set('message')} />
          </Field>

          <div className="form__actions">
            <button type="submit" className="btn btn--primary btn--lg">
              <WhatsAppIcon size={18} /> Send on WhatsApp
            </button>
            <button type="button" className="btn btn--ghost btn--lg" onClick={send('email')}>
              <Send size={18} /> Send by email
            </button>
          </div>
          <p className="form__note">No sign-up needed. Your details are only used to reply to your enquiry.</p>
        </form>
      </div>
    </section>
  );
}

function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: React.ReactElement<{ id: string }> }) {
  const id = children.props.id;
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      {children}
      {error && <p className="field__error" role="alert">{error}</p>}
    </div>
  );
}
