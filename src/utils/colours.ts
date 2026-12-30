import { colourName } from '@shared/size_name';
import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';

/** One colour or code of a product, with a size for each pack it comes in. */
export interface Colour {
  key: string;
  code: string;
  colour: string;
  /** "407 Mango Yellow". */
  name: string;
  sizes: MenuSize[];
}

/** One pack (Large, Gallon) with what most colours of it cost and sell for. A product without packs has one, unnamed. */
export interface Pack {
  name: string;
  price: number;
  minStock: number;
  /** Some colour of it has no cost yet. */
  uncosted: boolean;
}

/** Does it come in colours or codes, rather than only in sizes? */
export const hasColours = (product: Pick<MenuItem, 'sizes'>) => product.sizes.some((size) => size.code || size.colour);

const keyOf = (size: MenuSize) => (size.code || size.colour ? `${size.code ?? ''}|${size.colour ?? ''}`.toLowerCase() : `|${size.name}`.toLowerCase());

export function coloursOf(product: Pick<MenuItem, 'sizes'>): Colour[] {
  const found = new Map<string, Colour>();
  for (const size of product.sizes) {
    const key = keyOf(size);
    const known = found.get(key);
    if (known) known.sizes.push(size);
    else found.set(key, { key, code: size.code ?? '', colour: size.colour ?? '', name: colourName(size) || size.name, sizes: [size] });
  }
  return [...found.values()];
}

/** The value most sizes share, the first one when none does. */
function usual(values: number[]) {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
}

export function packsOf(product: Pick<MenuItem, 'sizes'>): Pack[] {
  const names = [...new Set(product.sizes.map((size) => size.pack ?? ''))];
  return names.map((name) => {
    const sizes = product.sizes.filter((size) => (size.pack ?? '') === name);
    return { name, price: usual(sizes.map((size) => size.price)), minStock: usual(sizes.map((size) => size.minStock)), uncosted: sizes.some((size) => size.cost === 0) };
  });
}

/** "36 colours · 3 sizes", "2 sizes", or the one size's name. */
export function sizesLabel(product: Pick<MenuItem, 'sizes'>) {
  const many = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
  if (hasColours(product)) {
    const packs = packsOf(product).length;
    return [many(coloursOf(product).length, 'colour'), packs > 1 && many(packs, 'size')].filter(Boolean).join(' · ');
  }
  return product.sizes.length > 1 ? many(product.sizes.length, 'size') : product.sizes[0]?.name;
}

/** Reads a typed list, one colour on each line: "407 Mango Yellow", only a code, or only a colour like "Off White". */
export function readColours(text: string): { code: string; colour: string }[] {
  return text
    .split('\n')
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((line) => {
      const [, code, colour] = /^(\S*\d\S*?)[.,:]?(?:\s+(?:[-–—:]\s*)?(.*))?$/.exec(line) ?? [];
      return code ? { code, colour: colour ?? '' } : { code: '', colour: line };
    });
}
