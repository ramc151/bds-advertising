/**
 * ─────────────────────────────────────────────────────────────
 *  BUSINESS DETAILS — edit this file before going live.
 *  Everything shown in the header, contact section, footer and
 *  WhatsApp buttons is read from here.
 * ─────────────────────────────────────────────────────────────
 */
export const site = {
  name: 'BDS Advertising',
  shortName: 'BDS',
  tagline: 'Custom printed bags, t-shirts, flex, banners, hoardings, standees, leaflets, posters & corporate gifts for brands, events and teams.',

  /** Full public URL of the website (used for sharing links). */
  url: 'https://www.bds-advertising.com',

  /** Phone number exactly as it should be displayed. */
  phoneDisplay: '+91 84351 23537',
  /** Phone number for tel: links — digits with country code, no spaces. */
  phoneLink: '+918435123537',
  /** WhatsApp number — country code + number, digits only. */
  whatsapp: '918435123537',
  email: 'bdsadvertisingagency@gmail.com',

  /** Leave empty ('') to hide the address block. */
  address: '',
  /** Optional Google Maps link for the address. */
  mapsUrl: '',
  /** Working hours shown in the contact section. Leave empty to hide. */
  hours: 'Mon – Sat, 10:00 AM – 7:00 PM',

  /** Year the business started. Set to 0 to hide the "years" stat. */
  foundedYear: 0,

  /** Social links — leave empty to hide an icon. */
  social: {
    instagram: '',
    facebook: '',
    linkedin: '',
  },
} as const;
