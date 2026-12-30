import { describe, expect, it } from 'vitest';
import sizeName from '@shared/size_name';
import type MenuItem from '../../types/menu_item';
import productFormValues, { newProductValues } from './product_form_values';
import productSchema from './product_schema';

const typed = (changes: object) => ({ ...newProductValues('c1', true), name: 'Plastic Emulsion', brand: 'Sunrise', byColour: true, packs: [{ name: 'Small', price: '1,150', cost: '980', minStock: '' }, { name: 'Large', price: '4200', cost: '', minStock: '1' }], newColours: '407 Mango Yellow\nOff White', ...changes });
const problems = (values: object) => {
  const result = productSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
};
type Sizes = { _id?: string; code?: string; colour?: string; pack?: string; name: string; price: number; cost?: number; minStock?: number }[];
const sizes = (values: object) => productSchema.parse(values).sizes as Sizes;

/** What the server would answer. */
const saved = (list: Sizes): MenuItem =>
  ({ _id: 'p', categoryId: 'c1', name: 'Plastic Emulsion', brand: 'Sunrise', unit: 'pc', hidden: false, sizes: list.map((size, index) => ({ ...size, _id: size._id ?? `s${index}`, name: sizeName(size), stock: 2, minStock: size.minStock ?? 0, cost: size.cost ?? 0 })) }) as MenuItem;

describe('a product in colours or codes', () => {
  it('is saved as one size for each colour and pack', () => {
    expect(sizes(typed({})).map(({ code, colour, pack, price, cost, minStock }) => [code, colour, pack, price, cost, minStock])).toEqual([
      ['407', 'Mango Yellow', 'Small', 1150, 980, 0],
      ['407', 'Mango Yellow', 'Large', 4200, undefined, 1],
      ['', 'Off White', 'Small', 1150, 980, 0],
      ['', 'Off White', 'Large', 4200, undefined, 1],
    ]);
    expect(productSchema.parse(typed({}))).not.toHaveProperty('packs');
  });
  it('needs no size name when there is one, and works with codes only', () => {
    expect(sizes(typed({ packs: [{ name: '', price: '50', minStock: '' }], newColours: '1101\n1102 - Black' })).map(sizeName)).toEqual(['1101', '1102 Black']);
  });
  it('says what is wrong, next to it', () => {
    expect(problems(typed({ newColours: '407 Mango Yellow\n407 Sea Green' }))).toEqual(['newColours: Code 407 is there twice']);
    expect(problems(typed({ newColours: 'Ivory\nivory' }))).toEqual(['newColours: ivory is there twice']);
    expect(problems(typed({ newColours: ' \n' }))).toEqual(['newColours: Type at least one colour or code']);
    expect(problems(typed({ packs: [{ name: '', price: '1' }, { name: 'Large', price: '' }] }))).toContain('packs.1.price: Enter the price');
    expect(problems(typed({ packs: [{ name: '', price: '1' }, { name: 'Large', price: '2' }] }))).toEqual(['packs.0.name: Name this size']);
    expect(problems(typed({ newColours: Array.from({ length: 300 }, (_, index) => String(index + 1)).join('\n') }))[0]).toContain('600 colours and sizes');
  });
  it('keeps ids through a rename, moves the usual price and leaves a colour with its own price alone', () => {
    const item = saved(sizes(typed({})));
    item.sizes[3]!.price = 4900; // Off White, Large
    const values = productFormValues(item) as unknown as { colours: { code: string }[]; packs: { name: string; price: string }[]; rows: { price: string; barcode: string; minStock: string }[] };
    values.colours[0]!.code = '407A';
    values.packs[1]!.price = '4500';
    values.packs[1]!.name = 'Gallon';
    values.rows[0]!.barcode = ' 896100 ';
    values.rows[0]!.minStock = '5';
    const next = sizes({ ...values, newColours: '408 Gold' });
    expect(next.map((size) => [size._id, sizeName(size), size.price])).toEqual([
      ['s0', '407A Mango Yellow · Small', 1150],
      ['s1', '407A Mango Yellow · Gallon', 4500],
      ['s2', 'Off White · Small', 1150],
      ['s3', 'Off White · Gallon', 4900],
      [undefined, '408 Gold · Small', 1150],
      [undefined, '408 Gold · Gallon', 4500],
    ]);
    expect(next[0]).toMatchObject({ barcode: '896100', minStock: 5 });
    expect(next.slice(1).map((size) => size.minStock)).toEqual([1, 0, 1, 0, 1]);
    // A cost nobody touched is not sent, so a purchase made meanwhile is not undone.
    expect(next[0]).not.toHaveProperty('cost');
  });
  it('fills a missing cost for all colours at once, and only where it is missing', () => {
    const item = saved(sizes(typed({})));
    item.sizes[1]!.cost = 3700;
    const values = productFormValues(item) as unknown as { packs: { cost: string }[] };
    values.packs[1]!.cost = '3600';
    const next = sizes(values);
    expect([next[1]!.cost, next[3]!.cost]).toEqual([undefined, 3600]);
  });
});

it('saves a plain product as before', () => {
  const values = { ...newProductValues('c1', true), name: 'PVC pipe', sizes: [{ name: '', price: '450', stock: '4', minStock: '', barcode: '' }] };
  expect(productSchema.parse(values).sizes).toEqual([{ name: '', price: 450, stock: 4, minStock: 0, barcode: '' }]);
  expect(problems({ ...values, sizes: [{ name: '', price: '' }] })).toEqual(['sizes.0.price: Enter the price']);
});
