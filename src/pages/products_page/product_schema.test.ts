import { describe, expect, it } from 'vitest';
import sizeName from '@shared/size_name';
import type MenuItem from '../../types/menu_item';
import productFormValues, { newProductValues } from './product_form_values';
import productSchema from './product_schema';

const typed = (changes: object) => ({ ...newProductValues('c1'), name: 'Plastic Emulsion', brand: 'Sunrise', byColour: true, packs: [{ name: 'Small', price: '1,150' }, { name: 'Large', price: '4200' }], newColours: '407 Mango Yellow\nOff White', ...changes });
const problems = (values: object) => {
  const result = productSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
};
type Sizes = { _id?: string; code?: string; colour?: string; pack?: string; name: string; price: number }[];
const sizes = (values: object) => productSchema.parse(values).sizes as Sizes;

/** What the server would answer. */
const saved = (list: Sizes): MenuItem =>
  ({ _id: 'p', categoryId: 'c1', name: 'Plastic Emulsion', brand: 'Sunrise', unit: 'pc', hidden: false, sizes: list.map((size, index) => ({ ...size, _id: size._id ?? `s${index}`, name: sizeName(size), stock: 2, minStock: 0 })) }) as MenuItem;

describe('a product in colours or codes', () => {
  it('is saved as one size for each colour and pack', () => {
    expect(sizes(typed({})).map(({ code, colour, pack, price }) => [code, colour, pack, price])).toEqual([
      ['407', 'Mango Yellow', 'Small', 1150],
      ['407', 'Mango Yellow', 'Large', 4200],
      ['', 'Off White', 'Small', 1150],
      ['', 'Off White', 'Large', 4200],
    ]);
    expect(productSchema.parse(typed({}))).not.toHaveProperty('packs');
  });
  it('needs no size name when there is one, and works with codes only', () => {
    expect(sizes(typed({ packs: [{ name: '', price: '50' }], newColours: '1101\n1102 - Black' })).map(sizeName)).toEqual(['1101', '1102 Black']);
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
    const values = productFormValues(item) as unknown as { colours: { code: string }[]; packs: { name: string; price: string }[]; rows: { price: string; barcode: string }[] };
    values.colours[0]!.code = '407A';
    values.packs[1]!.price = '4500';
    values.packs[1]!.name = 'Gallon';
    values.rows[0]!.barcode = ' 896100 ';
    const next = sizes({ ...values, newColours: '408 Gold' });
    expect(next.map((size) => [size._id, sizeName(size), size.price])).toEqual([
      ['s0', '407A Mango Yellow · Small', 1150],
      ['s1', '407A Mango Yellow · Gallon', 4500],
      ['s2', 'Off White · Small', 1150],
      ['s3', 'Off White · Gallon', 4900],
      [undefined, '408 Gold · Small', 1150],
      [undefined, '408 Gold · Gallon', 4500],
    ]);
    expect(next[0]).toMatchObject({ barcode: '896100' });
    // The form knows nothing of costs and low marks, so it sends none and the saved ones stay.
    for (const key of ['cost', 'minStock']) expect(next[0]).not.toHaveProperty(key);
  });
});

it('saves a plain product as before', () => {
  const values = { ...newProductValues('c1'), name: 'PVC pipe', sizes: [{ name: '', price: '450', stock: '4' }] };
  expect(productSchema.parse(values).sizes).toEqual([{ name: '', price: 450, stock: 4 }]);
  expect(problems({ ...values, sizes: [{ name: '', price: '' }] })).toEqual(['sizes.0.price: Enter the price']);
});
