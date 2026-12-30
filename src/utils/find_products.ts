import ALL_CATEGORIES from '../constants/all_categories';
import type Menu from '../types/menu';
import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';
import { coloursOf, hasColours, type Colour } from './colours';

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);
/** `1/2"` is written many ways: quotes and "inches" become the word people type, "2x4" its two numbers, and "25mm" the same as "25 mm". */
const plain = (text: string) => text.toLowerCase().replace(/["”″]/g, ' inch').replace(/\binches\b/g, 'inch').replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 ').replace(/(\d)(?=[a-z])/g, '$1 ');
/** A number matches only a whole number: "1" finds "1 inch", not "1/2 inch" or "12". Words match their start. */
const has = (text: string, word: string) =>
  text.split(/[\s,()-]+/).some((part) => (/^[\d./]+$/.test(word) ? part === word : part.startsWith(word)));

/**
 * A product's sizes, the one that fits what was typed best first: "elbow 1 1/2" starts with 1 1/2 inch, not 1/2 inch.
 * Of two that fit as well, the one with fewer words of its own wins, so "elbow 1" starts with 1 inch.
 */
export function sizesByFit(product: MenuItem, search: string): MenuSize[] {
  const wanted = words(plain(search));
  const scored = product.sizes.map((size) => {
    const name = plain(size.name);
    const fits = wanted.filter((word) => has(name, word)).length;
    return { size, fits, extra: fits ? words(name).filter((word) => word !== 'inch').length : 0 };
  });
  return scored.sort((a, b) => b.fits - a.fits || a.extra - b.extra).map(({ size }) => size);
}

/** The size to open a product on, for what was typed. */
export const bestSize = (product: MenuItem, search: string) => sizesByFit(product, search)[0]!;

/**
 * Products of one category (or all) that fit every typed word: in the name, brand, size or colour, category, the owner's
 * own filters or barcode,
 * in any order. Those whose name has the words come first.
 */
export default function findProducts({ categories, items }: Pick<Menu, 'categories' | 'items'>, search: string, categoryId: string): MenuItem[] {
  const wanted = words(plain(search));
  // Barcodes are matched as they were typed: "1/2" and "2x4" are read in names only.
  const typed = words(search);
  const names = new Map(categories.map((category) => [category._id, category.name]));
  return items
    .filter((item) => categoryId === ALL_CATEGORIES || item.categoryId === categoryId)
    .map((item) => {
      if (!wanted.length) return { item, score: 0 };
      const name = plain(item.name);
      const rest = plain([item.brand, names.get(item.categoryId), item.sizes.map((size) => size.name).join(' '), ...(item.details ?? []).map((entry) => entry.value)].filter(Boolean).join(' '));
      const codes = item.sizes.flatMap((size) => size.barcode?.toLowerCase() ?? []);
      const byCode = (word: string) => codes.some((code) => code.startsWith(word));
      const fits = typed.every(byCode) || wanted.every((word) => has(name, word) || has(rest, word) || byCode(word));
      return { item, score: fits ? 1 + wanted.filter((word) => has(name, word)).length : -1 };
    })
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map(({ item }) => item);
}

/**
 * The colours that were typed, straight to the shade: "407", "sunrise 407 large" or "off white". Words that name the
 * product, its company, category or size narrow it down; whatever is left must be the colour's code or name. Every
 * company that has the code is listed, so nobody sells the wrong one.
 */
export function findColours({ categories, items }: Pick<Menu, 'categories' | 'items'>, search: string, categoryId: string): { product: MenuItem; colour: Colour }[] {
  const wanted = words(plain(search));
  if (!wanted.length) return [];
  const names = new Map(categories.map((category) => [category._id, category.name]));
  return items
    .filter((item) => (categoryId === ALL_CATEGORIES || item.categoryId === categoryId) && hasColours(item))
    .flatMap((product) => {
      const about = plain([product.name, product.brand, names.get(product.categoryId), ...(product.details ?? []).map((entry) => entry.value), ...new Set(product.sizes.map((size) => size.pack))].filter(Boolean).join(' '));
      const left = wanted.filter((word) => !has(about, word));
      return left.length ? coloursOf(product).filter((colour) => left.every((word) => colour.code.toLowerCase() === word || has(plain(colour.name), word))).map((colour) => ({ product, colour })) : [];
    });
}

/** The product and size with exactly this barcode. */
export function findBarcode(items: MenuItem[], code: string): { product: MenuItem; size: MenuSize } | undefined {
  const wanted = code.trim();
  if (!wanted) return undefined;
  for (const product of items) {
    const size = product.sizes.find((entry) => entry.barcode === wanted);
    if (size) return { product, size };
  }
  return undefined;
}
