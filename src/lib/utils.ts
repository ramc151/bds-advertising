import { getCatalog } from '../data/catalog';

const isUnsplash = (src: string) => src.startsWith('https://images.unsplash.com/');
const isCloudinary = (src: string) => /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src);

/** Returns a sized image URL (Cloudinary & Unsplash). Local images are returned unchanged. */
export function imageUrl(src: string, width: number, height?: number): string {
  if (isCloudinary(src)) {
    const t = ['f_auto', 'q_auto', height ? 'c_fill,g_auto' : 'c_limit', `w_${width}`, height ? `h_${height}` : ''].filter(Boolean).join(',');
    return src.replace('/image/upload/', `/image/upload/${t}/`);
  }
  if (!isUnsplash(src)) return src;
  const params = new URLSearchParams({ auto: 'format', fit: 'crop', w: String(width), q: '72' });
  if (height) params.set('h', String(height));
  return `${src}?${params}`;
}

/** Responsive srcset for an image (only for CDN images). */
export function imageSrcSet(src: string, widths: number[], ratio?: number): string | undefined {
  if (!isUnsplash(src) && !isCloudinary(src)) return undefined;
  return widths
    .map((w) => `${imageUrl(src, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`)
    .join(', ');
}

export function whatsappLink(message: string): string {
  return `https://wa.me/${getCatalog().site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function mailtoLink(subject: string, body: string): string {
  return `mailto:${getCatalog().site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const nf = new Intl.NumberFormat('en-IN');
export const formatNumber = (n: number) => nf.format(n);

/** 12500 → "12.5K+" */
export function compactNumber(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? Math.floor(k) : Math.floor(k * 10) / 10}K+`;
  }
  return `${n}+`;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Logo URL: resized to fit inside w×h without cropping (Cloudinary); other images unchanged. */
export function logoUrl(src: string, width: number, height: number): string {
  if (/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)) {
    return src.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_fit,w_${width},h_${height}/`);
  }
  return src;
}
