import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';
import colourGroup, { OTHER_COLOURS } from './colour_group';
import { coloursOf, hasColours, type Colour } from './colours';
import packParts from './pack_parts';

/** What was ticked in each filter (company, colour, size, or a category's own), by what it is called. Nothing ticked is everything. */
export type ProductFilters = Record<string, string[]>;

/** One line of the products list: a whole product, or one colour of it, with the sizes that were asked for. */
export interface StockLine {
  _id: string;
  product: MenuItem;
  colour?: Colour;
  sizes: MenuSize[];
}

const same = (value: string) => value.trim().toLowerCase();
const picks = (values: string[], value: string) => !values.length || values.some((entry) => same(entry) === same(value));
const sizeOf = (product: MenuItem, size: MenuSize) => (hasColours(product) ? (size.pack ?? '') : size.name);
/** Shades of a colour card are found by their colour; without codes there are only a few, and "Brushed Nickel" is its own. */
const groupOf = (colour: Colour) => {
  const group = colourGroup(colour.colour || colour.name);
  return group === OTHER_COLOURS && !colour.code ? colour.name : group;
};
const BUILT_IN = ['company', 'colour', 'size'];
const detailOf = (product: MenuItem, key: string) => product.details?.find((entry) => entry.key === key)?.value ?? '';
/** Fits what was ticked about the whole product: its company and the category's own filters. */
const fits = (product: MenuItem, filters: ProductFilters, skip?: string) =>
  Object.entries(filters).every(([key, values]) => key === skip || (key === 'company' ? picks(values, product.brand ?? '') : BUILT_IN.includes(key) || picks(values, detailOf(product, key))));

/** Every product as one line. */
export const wholeProducts = (products: MenuItem[], filters: ProductFilters): StockLine[] =>
  products.filter((product) => fits(product, filters)).map((product) => ({ _id: product._id, product, sizes: product.sizes }));

/**
 * A line for each colour that fits the filters, with only the sizes that do, so its stock answers "how much red in
 * quarters?". `searched` are the colours that were typed; a product it does not name shows all of its own.
 */
export function stockLines(products: MenuItem[], filters: ProductFilters, searched: { product: MenuItem; colour: Colour }[] = [], skip?: string): StockLine[] {
  const asked = (kind: string) => (kind === skip ? [] : (filters[kind] ?? []));
  return products
    .filter((product) => fits(product, filters, skip))
    .flatMap((product): StockLine[] => {
      const wanted = (sizes: MenuSize[]) => sizes.filter((size) => picks(asked('size'), sizeOf(product, size)));
      if (!hasColours(product)) {
        const sizes = wanted(product.sizes);
        return asked('colour').length || !sizes.length ? [] : [{ _id: product._id, product, sizes }];
      }
      const typed = searched.filter((entry) => entry.product === product).map((entry) => entry.colour);
      return (typed.length ? typed : coloursOf(product))
        .filter((colour) => picks(asked('colour'), groupOf(colour)))
        .map((colour) => ({ _id: `${product._id}|${colour.key}`, product, colour, sizes: wanted(colour.sizes) }))
        .filter((line) => line.sizes.length > 0);
    });
}

/**
 * What can be ticked, from the products themselves, and how many lines each has. Each filter leaves the others standing.
 * `whole`: the list shows whole products, so a company with one paint in 14 colours counts as one. A colour or size still
 * counts colours, as ticking it lists those.
 */
export function filterOptions(kind: string, products: MenuItem[], filters: ProductFilters, searched?: { product: MenuItem; colour: Colour }[], whole = false) {
  const counts = new Map<string, { value: string; count: number }>();
  const add = (value: string) => {
    if (!value.trim()) return;
    const known = counts.get(same(value));
    if (known) known.count++;
    else counts.set(same(value), { value: value.trim(), count: 1 });
  };
  const lines = whole && kind !== 'colour' && kind !== 'size' ? wholeProducts(products.filter((product) => fits(product, filters, kind)), {}) : stockLines(products, filters, searched, kind);
  for (const line of lines) {
    if (kind === 'company') add(line.product.brand ?? '');
    else if (kind === 'colour') add(line.colour ? groupOf(line.colour) : '');
    else if (kind !== 'size') add(detailOf(line.product, kind));
    else for (const name of new Set(line.sizes.map((size) => sizeOf(line.product, size)))) add(name);
  }
  // A ticked one that nothing fits any more stays, or it could not be taken off again.
  for (const value of filters[kind] ?? []) if (!counts.has(same(value))) counts.set(same(value), { value, count: 0 });
  const options = [...counts.values()];
  if (kind === 'size') return options;
  return options.sort((a, b) => Number(a.value === OTHER_COLOURS) - Number(b.value === OTHER_COLOURS) || a.value.localeCompare(b.value));
}

/** "Small 6 · Quarter 2 · Gallon 1", or nothing for a colour that has only one size. "Quarter 0.91 Ltr" is told by its word alone while no other size shares it. */
export const sizesInStock = ({ product, sizes }: StockLine, format: (qty: number) => string) => {
  const words = new Set(sizes.map((size) => packParts(sizeOf(product, size)).name));
  const short = (size: MenuSize) => (words.size === sizes.length ? packParts(sizeOf(product, size)).name : sizeOf(product, size));
  return sizes.flatMap((size) => (sizeOf(product, size) ? [`${short(size)} ${format(size.stock)}`] : [])).join(' · ');
};
