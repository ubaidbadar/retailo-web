import UNITS from '@shared/units';
import PRODUCT_COLUMNS, { type ProductColumn } from '../constants/product_columns';
import type Menu from '../types/menu';

const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
const DATE_LIKE = new RegExp(`^(?:\\d+[\\s/-]*${MONTH}|${MONTH}[\\s/-]*\\d+)$`, 'i');

/** Would Excel turn this text into something else: 1/2 into a date, 0012 into 12, a long barcode into 8.96E+12, =… into a sum? */
const excelChanges = (text: string) =>
  /^[=+\-@\t]/.test(text) || /^\d+e\d+$/i.test(text) || DATE_LIKE.test(text) || (/^\d[\d\s./:,-]*$/.test(text) && (String(Number(text)) !== text || text.length > 11));

/** Text that Excel shows exactly as it is: ="1/2". `cellText` in import_products reads it back. */
const safeText = (value: string | undefined) => (value && excelChanges(value) ? `="${value.replace(/"/g, '""')}"` : (value ?? ''));

/** Every product on sale as a table: one row for each size or colour, in the order of the categories. */
export function productRows({ categories, items }: Menu): string[][] {
  const seesCost = items.some((item) => item.sizes.some((size) => size.cost !== undefined));
  const columns = PRODUCT_COLUMNS.filter((column) => column.key !== 'cost' || seesCost);
  const place = new Map(categories.map((category, index) => [category._id, { index, name: category.name }]));
  const rows = items
    .filter((item) => !item.hidden)
    .sort((a, b) => (place.get(a.categoryId)?.index ?? 0) - (place.get(b.categoryId)?.index ?? 0) || a.name.localeCompare(b.name))
    .flatMap((item) =>
      item.sizes.map((size) => {
        const inParts = Boolean(size.code || size.colour || size.pack);
        const cells: Record<ProductColumn, string> = {
          category: safeText(place.get(item.categoryId)?.name),
          name: safeText(item.name),
          brand: safeText(item.brand),
          unit: UNITS.find((unit) => unit.value === item.unit)?.label ?? item.unit,
          code: safeText(size.code),
          colour: safeText(size.colour),
          pack: safeText(inParts ? size.pack : size.name),
          price: String(size.price),
          cost: size.cost ? String(size.cost) : '',
          stock: String(size.stock),
          minStock: size.minStock ? String(size.minStock) : '',
          barcode: safeText(size.barcode),
          description: safeText(item.description),
        };
        return columns.map((column) => cells[column.key]);
      }),
    );
  return [columns.map((column) => column.title), ...rows];
}

/** Saves a table as a CSV file on this device. The mark at the start tells Excel the text is UTF-8, so Urdu stays right. */
export async function downloadCsv(name: string, rows: string[][]) {
  const { default: Papa } = await import('papaparse');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + Papa.unparse(rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
