# BDS Advertising — Website

Portfolio website for BDS Advertising. It shows the custom bags, t-shirts, flex, banners, hoardings, standees, leaflets, posters and gifts the company has already made, so new customers can see the work. Customers send enquiries on WhatsApp or by email. There is no login or signup.

Built with React, TypeScript and Vite. The build is a static site, so any static host can serve it.

## Run locally

```bash
npm install
npm run dev       # development server at http://localhost:5173
npm run build     # production build into /dist
npm run preview   # preview the production build
```

## Before going live, edit these

| What | Where |
| --- | --- |
| Phone, WhatsApp number, email, address, hours, social links | `src/config/site.ts` |
| Products / portfolio items (each has its own `moq`, `gsm`, `size`) | `src/data/products.ts` |
| **Prices for the price calculator** (per piece / per sq ft, quantity tiers, extras, GST %) — sample prices, replace with yours | `src/data/pricing.ts` |
| Categories, minimum order (MOQ), GSM, sizes, delivery times, flex material guide | `src/data/categories.ts` |
| Domain, phone and email in SEO tags (already set to www.bds-advertising.com) | `index.html`, `public/robots.txt`, `public/sitemap.xml` |

### Adding your own product photos

1. Put the photos in `public/work/`, for example `public/work/navy-backpack.jpg`.
2. In `src/data/products.ts`, set `image: '/work/navy-backpack.jpg'`. You can also list extra photos in `gallery: [...]`.
3. Use JPG or WebP photos about 1200px wide, with a portrait or square crop.

The current photos are free stock images from Unsplash, used as placeholders.

## Features

- Portfolio gallery with Bags, T-Shirts and Flex & Signage and Leaflets & Posters and Gifts tabs, sub-category filters and "load more"
- Detail popup for each product with a photo gallery (swipe on mobile, arrow keys on desktop) and an "Order something similar" button for WhatsApp
- Shareable links for filters and products, e.g. `/?cat=bags&sub=backpacks` or `/?p=corporate-polos`
- "GSM & MOQ" section: flex & vinyl guide (normal flex, star flex, backlit, vinyl, one-way vision), paper GSM guide (maplitho, art paper, art card, photo paper) and a minimum order / GSM / size / delivery table for every category
- Instant price calculator: choose product, material/GSM, extras and quantity (or size in ft for flex) → price per piece, quantity-discount hint, GST and total, sent to WhatsApp in one tap. Includes an "Any other gift" option where the customer describes the gift and budget
- Quote form that sends the enquiry to WhatsApp or email, so no backend is needed
- Mobile-first, responsive layout, accessible (keyboard support, focus states, reduced motion) and SEO tags

## Content from the admin panel (Supabase + Cloudinary)

All content (business details, categories, items, images) is managed in the **admin panel** (`../bds-admin`). The website loads it from Supabase when a visitor opens the page, so changes appear without a rebuild.

1. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public anon/publishable key, **never** the service-role key).
2. Rebuild and redeploy once.

**Fallbacks:** if Supabase can't be reached, the website shows the last content it loaded in that browser, then the built-in content in `src/data/*.ts` and `src/config/site.ts`. Any business detail left empty in the admin uses the value from `src/config/site.ts`. Without a `.env`, the website runs entirely on the built-in content.

See `../bds-admin/README.md` for the full setup.

## Deploy

Upload the contents of `dist/` to any static host:

- **Netlify / Vercel / Cloudflare Pages:** build command `npm run build`, output directory `dist`.
- **cPanel / shared hosting:** run `npm run build`, then upload everything inside `dist/` to `public_html/`.
