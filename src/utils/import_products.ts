import sizeName, { colourName } from '@shared/size_name';
import UNITS, { type Unit } from '@shared/units';
import PRODUCT_COLUMNS, { type ProductColumn } from '../constants/product_columns';
import type ImportProduct from '../types/import_product';
import type MenuItem from '../types/menu_item';
import type ParsedSheet from '../types/parsed_sheet';
import parseRate from './parse_rate';
import qtyField from './qty_field';

const MOST_SIZES = 500;
const LONGEST: Partial<Record<ProductColumn, number>> = { category: 40, name: 80, brand: 60, code: 20, colour: 40, barcode: 60, description: 200 };
const OTHER_UNITS: Record<string, Unit> = { pcs: 'pc', piece: 'pc', each: 'pc', no: 'pc', nos: 'pc', length: 'length', pipe: 'length', feet: 'ft', foot: 'ft', meter: 'm', metre: 'm', liter: 'litre', ltr: 'litre', kilo: 'kg', kgs: 'kg', pkt: 'packet', gal: 'gallon' };

/** A cell as plain text, also one written as ="1/2" so that Excel leaves it alone. */
const cellText = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value).trim();
  const kept = /^="([\s\S]*)"$/.exec(text);
  return kept ? kept[1]!.replace(/""/g, '"').trim() : text;
};

const plain = (title: string) => title.toLowerCase().replace(/\(.*?\)|\brs\b|[^a-z]/g, '');

const unitOf = (text: string): Unit | undefined => {
  const word = text.toLowerCase().trim();
  if (!word) return 'pc';
  const one = word.replace(/(?<=..)s$/, '');
  return UNITS.find((unit) => [unit.value, unit.label.toLowerCase()].some((name) => name === word || name === one))?.value ?? OTHER_UNITS[word] ?? OTHER_UNITS[one];
};

/** What makes two products the same one: the name and the company, however they are written. */
export const productKey = ({ name, brand }: Pick<MenuItem, 'name' | 'brand'>) => `${name}|${brand ?? ''}`.toLowerCase();

/**
 * The file's rows as products: rows with the same name and company are one product, each row a size or colour of it.
 * Rows that cannot be used are listed with why. `missing` are the columns a list needs and this one does not have.
 */
export default function importProducts({ headers, rows }: ParsedSheet) {
  const titles = headers.map(plain);
  const place = Object.fromEntries(PRODUCT_COLUMNS.map(({ key, title, also }) => [key, [plain(title), ...also].map((name) => titles.indexOf(name)).find((index) => index >= 0) ?? -1])) as Record<ProductColumn, number>;
  const missing = PRODUCT_COLUMNS.filter(({ key }) => ['category', 'name', 'price'].includes(key) && place[key] < 0).map(({ title }) => title);

  const products = new Map<string, ImportProduct>();
  const barcodes = new Map<string, number>();
  const sizeRows = new Map<string, number>();
  const problems: { row: number; reason: string }[] = [];

  /** Adds one row to its product, or answers why it cannot be used. */
  const add = (cells: unknown[], row: number): string | undefined => {
    const at = (key: ProductColumn) => (place[key] < 0 ? '' : cellText(cells[place[key]]));
    const name = at('name');
    if (!name) return 'No product name';
    const dated = PRODUCT_COLUMNS.find(({ key }) => place[key] >= 0 && cells[place[key]] instanceof Date);
    if (dated) return `${name}: Excel changed ${dated.title} to a date. Format that column as Text and type it again`;
    const long = PRODUCT_COLUMNS.find(({ key }) => at(key).length > (LONGEST[key] ?? Infinity));
    if (long) return `${name.slice(0, 40)}: ${long.title} is too long, ${LONGEST[long.key]} letters at most`;
    const category = at('category');
    if (!category) return `${name}: no category`;
    const price = at('price');
    if (!price) return `${name}: no price`;
    if (!/\d/.test(price) || /^\D*-/.test(price)) return `${name}: “${price}” is not a price`;
    const unit = unitOf(at('unit'));
    if (!unit) return `${name}: the unit “${at('unit')}” is not known. Use Piece, Set, Box, Kilogram and so on`;
    // Below zero is a shelf that was never counted.
    const amounts = [at('stock').replace(/^-.*/, '0'), at('minStock')].map((text) => qtyField.safeParse(text));
    if (!amounts.every((amount) => amount.success)) return `${name}: the stock is not a number`;
    const barcode = at('barcode');
    if (/^\d(\.\d+)?e\+\d+$/i.test(barcode)) return `${name}: Excel changed the barcode to ${barcode}. Type it again or leave it empty`;

    const [code, colour, pack] = [at('code'), at('colour'), at('pack')];
    const inColours = Boolean(code || colour);
    if (pack.length > (inColours ? 20 : 90)) return `${name}: Size is too long, ${inColours ? 20 : 90} letters at most`;
    const parts = inColours ? { code: code || undefined, colour: colour || undefined, pack: pack || undefined } : {};
    const size = inColours ? sizeName(parts) : pack;

    const key = productKey({ name, brand: at('brand') });
    const product = products.get(key) ?? { category, name, brand: at('brand'), unit, description: at('description'), sizes: [] };
    const sizeKey = `${key}|${size.toLowerCase()}`;
    if (sizeRows.has(sizeKey)) return `${name}: the same${size ? ` ${size}` : ''} as row ${sizeRows.get(sizeKey)}`;
    if (product.sizes.length && (!size || !product.sizes[0]!.name)) return `${name} is there twice. Give each row a size or a colour`;
    if (code && product.sizes.some((other) => other.code?.toLowerCase() === code.toLowerCase() && colourName(other).toLowerCase() !== colourName(parts).toLowerCase())) return `${name}: code ${code} is used for two colours`;
    if (product.sizes.length >= MOST_SIZES) return `${name} has more than ${MOST_SIZES} sizes and colours`;
    if (barcode && barcodes.has(barcode)) return `${name}: the same barcode as row ${barcodes.get(barcode)}`;

    const cost = at('cost');
    product.sizes.push({
      name: size, ...parts, price: parseRate(price), stock: amounts[0]!.data ?? 0, minStock: amounts[1]!.data || undefined, barcode: barcode || undefined,
      ...(cost && { cost: parseRate(cost) }),
    });
    products.set(key, product);
    sizeRows.set(sizeKey, row);
    if (barcode) barcodes.set(barcode, row);
  };

  if (!missing.length) {
    rows.forEach((cells, index) => {
      if (!cells.some((cell) => cellText(cell))) return;
      const reason = add(cells, index + 2);
      if (reason) problems.push({ row: index + 2, reason });
    });
  }
  return { products: [...products.values()], problems, missing };
}

/** Parts small enough to save in one go: a paint may have hundreds of colours, so sizes are what is counted. */
export function inParts(products: ImportProduct[], most = 300) {
  const parts: ImportProduct[][] = [];
  let sizes = 0;
  for (const product of products) {
    const last = parts.at(-1);
    if (last && last.length < 100 && sizes + product.sizes.length <= most) last.push(product);
    else {
      parts.push([product]);
      sizes = 0;
    }
    sizes += product.sizes.length;
  }
  return parts;
}
