import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';
import colourGroup, { OTHER_COLOURS } from './colour_group';
import { coloursOf, hasColours, type Colour } from './colours';

export type FilterKind = 'company' | 'colour' | 'size';
/** What was ticked, by what it is called. Nothing ticked is everything. */
export type ProductFilters = Record<FilterKind, string[]>;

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
const groupOf = (colour: Colour) => colourGroup(colour.colour || colour.name);

/** Every product as one line. */
export const wholeProducts = (products: MenuItem[], { company }: ProductFilters): StockLine[] =>
  products.filter((product) => picks(company, product.brand ?? '')).map((product) => ({ _id: product._id, product, sizes: product.sizes }));

/**
 * A line for each colour that fits the filters, with only the sizes that do, so its stock answers "how much red in
 * quarters?". `searched` are the colours that were typed; a product it does not name shows all of its own.
 */
export function stockLines(products: MenuItem[], filters: ProductFilters, searched: { product: MenuItem; colour: Colour }[] = [], skip?: FilterKind): StockLine[] {
  const asked = (kind: FilterKind) => (kind === skip ? [] : filters[kind]);
  return products
    .filter((product) => picks(asked('company'), product.brand ?? ''))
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

/** What can be ticked, from the products themselves, and how many lines each has. Each filter leaves the others standing. */
export function filterOptions(kind: FilterKind, products: MenuItem[], filters: ProductFilters, searched?: { product: MenuItem; colour: Colour }[]) {
  const counts = new Map<string, { value: string; count: number }>();
  const add = (value: string) => {
    if (!value.trim()) return;
    const known = counts.get(same(value));
    if (known) known.count++;
    else counts.set(same(value), { value: value.trim(), count: 1 });
  };
  for (const line of stockLines(products, filters, searched, kind)) {
    if (kind === 'company') add(line.product.brand ?? '');
    else if (kind === 'colour') add(line.colour ? groupOf(line.colour) : '');
    else for (const name of new Set(line.sizes.map((size) => sizeOf(line.product, size)))) add(name);
  }
  // A ticked one that nothing fits any more stays, or it could not be taken off again.
  for (const value of filters[kind]) if (!counts.has(same(value))) counts.set(same(value), { value, count: 0 });
  const options = [...counts.values()];
  if (kind === 'size') return options;
  return options.sort((a, b) => Number(a.value === OTHER_COLOURS) - Number(b.value === OTHER_COLOURS) || a.value.localeCompare(b.value));
}

/** "Small 6 · Quarter 2 · Gallon 1", or nothing for a colour that has only one size. */
export const sizesInStock = ({ product, sizes }: StockLine, format: (qty: number) => string) =>
  sizes.flatMap((size) => (sizeOf(product, size) ? [`${sizeOf(product, size)} ${format(size.stock)}`] : [])).join(' · ');
