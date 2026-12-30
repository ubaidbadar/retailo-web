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

/** How well a word fits: from the start of a word (or a whole number), somewhere inside, or not at all. */
const START = 2;
const INSIDE = 1;
const NONE = 0;
/** "1" is a size, never a part of "12"; from two digits on, a number may be part of a model like "DP-2040". */
const inName = (text: string, word: string) => (has(text, word) ? START : text.includes(word) && !/^(\d|[\d.]*[./][\d./]*)$/.test(word) ? INSIDE : NONE);
/** Sizes keep whole numbers ("bit 1" is not 10 mm); words are found anywhere. */
const inText = (text: string, word: string) => (has(text, word) ? START : /^[\d./]+$/.test(word) || !text.includes(word) ? NONE : INSIDE);
/** Any part of a code. */
const inCodes = (codes: string[], word: string) => (codes.some((code) => code.startsWith(word)) ? START : codes.some((code) => code.includes(word)) ? INSIDE : NONE);
/** One or two digits are inside nearly every barcode, and say nothing. */
const inBarcodes = (codes: string[], word: string) => (word.length < 3 && !codes.some((code) => code.startsWith(word)) ? NONE : inCodes(codes, word));

/** What was typed, word by word, as it is looked for in names (`parts`) and in codes (`raw`). "3 x 6" is one word, like "3x6". */
const typedWords = (search: string) =>
  words(search.toLowerCase().replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1x')).map((raw) => ({ raw, parts: words(plain(raw)) }));
/** A word fits a text as well as the worst of its parts: "6mm" is a 6 and an mm. */
const worst = (parts: string[], fit: (part: string) => number) => (parts.length ? Math.min(...parts.map(fit)) : NONE);

/** The size to open a product on, for what was typed. */
export const bestSize = (product: MenuItem, search: string) => sizesByFit(product, search)[0]!;

/**
 * Products of one category (or all) that fit every typed word, in any order and anywhere: in the name, company, size or
 * colour, category, the owner's own filters, or a code or barcode. The better a name fits, the higher it stands; a word
 * found from its start comes before one found inside another.
 */
export default function findProducts({ categories, items }: Pick<Menu, 'categories' | 'items'>, search: string, categoryId: string): MenuItem[] {
  const wanted = typedWords(search);
  const names = new Map(categories.map((category) => [category._id, category.name]));
  return items
    .filter((item) => categoryId === ALL_CATEGORIES || item.categoryId === categoryId)
    .map((item) => {
      if (!wanted.length) return { item, score: 0 };
      const name = plain(item.name);
      const rest = plain([item.brand, names.get(item.categoryId), item.sizes.map((size) => size.name).join(' '), ...(item.details ?? []).map((entry) => entry.value)].filter(Boolean).join(' '));
      const codes = item.sizes.flatMap((size) => size.code?.toLowerCase() || []);
      const barcodes = item.sizes.flatMap((size) => size.barcode?.toLowerCase() || []);
      let score = 0;
      for (const { raw, parts } of wanted) {
        const named = worst(parts, (part) => inName(name, part));
        const other = Math.max(worst(parts, (part) => Math.max(inName(name, part), inText(rest, part))), inCodes(codes, raw), inBarcodes(barcodes, raw));
        if (!named && !other) return { item, score: -1 };
        // In the name counts most, then a start over an inside.
        score += named ? 2 + named : other - 1;
      }
      return { item, score };
    })
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map(({ item }) => item);
}

export interface FoundColour {
  product: MenuItem;
  colour: Colour;
  /** Only found inside a word or code ("ellow"): there may be a product that fits better. */
  inside?: true;
}

/**
 * The colours that were typed, straight to the shade: "407", "sunrise 407 large", "off white", or any part of them, like
 * "40" or "ellow". Words that name the product, its company, category or size narrow it down; whatever is left must be in
 * the colour's code or name. Every company that has the code is listed, so nobody sells the wrong one. An exact code comes
 * first, then what starts with the words, then what only has them inside.
 */
export function findColours({ categories, items }: Pick<Menu, 'categories' | 'items'>, search: string, categoryId: string): FoundColour[] {
  const wanted = typedWords(search);
  if (!wanted.length) return [];
  const names = new Map(categories.map((category) => [category._id, category.name]));
  const EXACT = 3;
  return items
    .filter((item) => (categoryId === ALL_CATEGORIES || item.categoryId === categoryId) && hasColours(item))
    .flatMap((product) => {
      const about = plain([product.name, product.brand, names.get(product.categoryId), ...(product.details ?? []).map((entry) => entry.value), ...new Set(product.sizes.map((size) => size.pack))].filter(Boolean).join(' '));
      const left = wanted.filter(({ parts }) => worst(parts, (part) => inText(about, part)) !== START);
      if (!left.length) return [];
      /** The words are all inside the product's own name ("unrise"): it is meant whole, unless a colour fits better. */
      const whole = left.every(({ parts }) => worst(parts, (part) => inText(about, part)));
      return coloursOf(product).flatMap((colour) => {
        const code = colour.code.toLowerCase();
        const name = plain(colour.name);
        const fits = left.map(({ raw, parts }) => (code && code === raw ? EXACT : Math.max(worst(parts, (part) => inText(name, part)), code ? inCodes([code], raw) : NONE)));
        // A word may also be inside the product's own name, as long as another one names the colour.
        const fitsAll = left.every(({ parts }, index) => fits[index] || worst(parts, (part) => inText(about, part)));
        const found = fits.filter((fit) => fit > (whole ? INSIDE : NONE));
        return fitsAll && found.length ? [{ product, colour, rank: Math.min(...found) }] : [];
      });
    })
    .sort((a, b) => b.rank - a.rank)
    .map(({ product, colour, rank }) => ({ product, colour, ...(rank === INSIDE && { inside: true as const }) }));
}

/**
 * Colours and products in the order they are shown: colours that were named, then products, then colours that only have
 * the words inside, so "el" shows an elbow before every yellow. A product whose colours are listed is not listed again.
 */
export function inOrder(searched: FoundColour[], products: MenuItem[]) {
  const first = new Set(searched.filter((entry) => !entry.inside).map((entry) => entry.product));
  const last = new Set(searched.map((entry) => entry.product).filter((product) => !first.has(product)));
  return { first: [...first], others: products.filter((product) => !first.has(product) && !last.has(product)), last: [...last] };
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
