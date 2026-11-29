import {
  Award, Backpack, Briefcase, Coffee, Flag, Gift, Newspaper, Package, Palette, Printer,
  Shirt, ShoppingBag, Signpost, Sparkles, Star, Tag,
} from 'lucide-react';

/**
 * Icons a category can use. The admin panel stores the key (e.g. "gift").
 * Keep this list in sync with CATEGORY_ICONS in bds-admin/src/lib/icons.ts.
 */
export const CATEGORY_ICONS = {
  backpack: Backpack,
  'shopping-bag': ShoppingBag,
  shirt: Shirt,
  signpost: Signpost,
  flag: Flag,
  newspaper: Newspaper,
  printer: Printer,
  gift: Gift,
  coffee: Coffee,
  award: Award,
  briefcase: Briefcase,
  palette: Palette,
  sparkles: Sparkles,
  star: Star,
  tag: Tag,
  package: Package,
} as const;

export function categoryIcon(name: string) {
  return CATEGORY_ICONS[name as keyof typeof CATEGORY_ICONS] ?? Package;
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const countWord = (n: number) => WORDS[n] ?? String(n);
