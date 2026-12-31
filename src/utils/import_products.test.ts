import Papa from 'papaparse';
import { expect, it } from 'vitest';
import type Menu from '../types/menu';
import importProducts, { inParts } from './import_products';
import { productRows } from './products_csv';

const read = (csv: string) => {
  const [headers = [], ...rows] = Papa.parse<string[]>(csv).data;
  return importProducts({ fileName: 'a.csv', headers, rows });
};
const size = (more: object) => ({ _id: 's', name: '', price: 100, stock: 0, minStock: 0, ...more });
const menu = {
  categories: [{ _id: 'c2', name: 'Pipes', sortOrder: 0 }, { _id: 'c1', name: 'Paints', sortOrder: 1 }],
  items: [
    { _id: '1', categoryId: 'c1', name: 'Enamel, "Gloss"', brand: 'رنگین', unit: 'pc', hidden: false, sizes: [size({ name: '407 Mango · 3/29', code: '407', colour: 'Mango', pack: '3/29', price: 1150.5, cost: 900, stock: 6, minStock: 2, barcode: '8964000123456' }), size({ name: '0012 Sky · 3/29', code: '0012', colour: 'Sky', pack: '3/29', stock: -3, cost: 0 })] },
    { _id: '2', categoryId: 'c2', name: 'Elbow', unit: 'length', hidden: false, description: '=bend', sizes: [size({ name: '1/2', stock: 12.5, cost: 0 }), size({ name: '1 1/2"', cost: 0 })] },
    { _id: '3', categoryId: 'c2', name: 'Old', unit: 'pc', hidden: true, sizes: [size({ cost: 0 })] },
  ],
} as unknown as Menu;

it('exports every product on sale, and reads the same list back', () => {
  const rows = productRows(menu);
  expect(rows[0]).toEqual(['Category', 'Product', 'Company', 'Unit', 'Code', 'Colour', 'Size', 'Price', 'Cost', 'Stock', 'Low stock at', 'Barcode', 'Description']);
  expect(rows.slice(1).map((row) => row[1])).toEqual(['Elbow', 'Elbow', 'Enamel, "Gloss"', 'Enamel, "Gloss"']);
  const { products, problems, missing } = read(Papa.unparse(rows));
  expect([problems, missing]).toEqual([[], []]);
  expect(products).toMatchObject([
    { category: 'Pipes', name: 'Elbow', brand: '', unit: 'length', description: '=bend', sizes: [{ name: '1/2', stock: 12.5 }, { name: '1 1/2"' }] },
    {
      category: 'Paints', name: 'Enamel, "Gloss"', brand: 'رنگین', unit: 'pc',
      sizes: [
        { name: '407 Mango · 3/29', code: '407', colour: 'Mango', pack: '3/29', price: 1150.5, cost: 900, stock: 6, minStock: 2, barcode: '8964000123456' },
        { name: '0012 Sky · 3/29', code: '0012', stock: 0 },
      ],
    },
  ]);
});

it('keeps Excel from turning sizes into dates and barcodes into 8.96E+12, and leaves plain text alone', () => {
  const [, elbow, , mango, sky] = productRows(menu);
  expect(elbow![6]).toBe('="1/2"');
  expect(elbow![12]).toBe('="=bend"');
  expect(mango).toEqual(['Paints', 'Enamel, "Gloss"', 'رنگین', 'Piece', '407', 'Mango', '="3/29"', '1150.5', '900', '6', '2', '="8964000123456"', '']);
  expect(sky![4]).toBe('="0012"');
});

it('leaves the cost column out for people who may not see costs', () => {
  const items = menu.items.map((item) => ({ ...item, sizes: item.sizes.map(({ cost: _cost, ...rest }) => rest) }));
  expect(productRows({ ...menu, items })[0]).not.toContain('Cost');
});

it('reads a list made elsewhere: other titles, units and money as people write them', () => {
  const { products, problems } = read('Item Name,Brand,Group,Rate (Rs),Qty,UOM\nTap,Faucetco,Taps,"Rs 1,250",4,Pcs\nWire,,Electric,35.5,,Feet');
  expect(problems).toEqual([]);
  expect(products).toMatchObject([{ name: 'Tap', brand: 'Faucetco', unit: 'pc', sizes: [{ price: 1250, stock: 4 }] }, { name: 'Wire', unit: 'ft', sizes: [{ price: 35.5, stock: 0 }] }]);
});

it('says which row is wrong and why, and still takes the others', () => {
  const { products, problems } = read(
    'Category,Product,Unit,Size,Code,Colour,Price,Stock,Barcode\nTaps,Good,,,,,10,1,\n,NoCat,,,,,10,,\nTaps,NoPrice,,,,,,,\nTaps,,,,,,5,,\n,,,,,,,,\nTaps,Good,,,,,12,,\nTaps,Good,,Big,,,12,,\nTaps,Minus,,,,,-5,,\nTaps,Odd,barrel,,,,5,,\nPaint,P,,S,1,Red,5,,77\nPaint,P,,L,1,Blue,5,,\nPaint,Q,,,,,5,x,\nPaint,R,,,,,5,,77\nPaint,T,,,,,5,,8.96E+12',
  );
  expect(products.map((product) => product.name)).toEqual(['Good', 'P']);
  expect(problems).toEqual([
    { row: 3, reason: 'NoCat: no category' },
    { row: 4, reason: 'NoPrice: no price' },
    { row: 5, reason: 'No product name' },
    { row: 7, reason: 'Good: the same as row 2' },
    { row: 8, reason: 'Good is there twice. Give each row a size or a colour' },
    { row: 9, reason: 'Minus: “-5” is not a price' },
    { row: 10, reason: 'Odd: the unit “barrel” is not known. Use Piece, Set, Box, Kilogram and so on' },
    { row: 12, reason: 'P: code 1 is used for two colours' },
    { row: 13, reason: 'Q: the stock is not a number' },
    { row: 14, reason: 'R: the same barcode as row 11' },
    { row: 15, reason: 'T: Excel changed the barcode to 8.96E+12. Type it again or leave it empty' },
  ]);
});

it('does not take a size that Excel stored as a date', () => {
  const { products, problems } = importProducts({ fileName: 'a.xlsx', headers: ['Category', 'Product', 'Size', 'Price'], rows: [['Pipes', 'Elbow', new Date(2026, 0, 2), 40]] });
  expect([products, problems]).toEqual([[], [{ row: 2, reason: 'Elbow: Excel changed Size to a date. Format that column as Text and type it again' }]]);
});

it('names the columns a file needs and does not have', () => {
  expect(read('Product,Colour\nTap,Red').missing).toEqual(['Category', 'Price']);
});

it('sends a long list in parts, never splitting a product', () => {
  const product = (sizes: number) => ({ sizes: Array(sizes) }) as never;
  expect(inParts([product(450), product(100), product(200), product(1)]).map((part) => part.length)).toEqual([1, 2, 1]);
  expect(inParts(Array.from({ length: 250 }, () => product(1))).map((part) => part.length)).toEqual([100, 100, 50]);
});
