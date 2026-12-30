import { describe, expect, it } from 'vitest';
import ALL_CATEGORIES from '../constants/all_categories';
import type MenuItem from '../types/menu_item';
import findProducts, { bestSize, findBarcode, findColours } from './find_products';

const product = (name: string, sizes: string[], extra: Partial<MenuItem> = {}) =>
  ({ _id: name, name, categoryId: 'c1', sizes: sizes.map((size) => ({ _id: `${name}-${size}`, name: size, price: 10, stock: 5 })), ...extra }) as MenuItem;

const elbow = product('PPR elbow', ['1/2"', '1"', '1 1/2"']);
const paint = product('Weather coat', ['White', 'Off white'], { brand: 'Brighto', categoryId: 'c2' });
paint.sizes[1]!.barcode = '8961001';
const menu = { categories: [{ _id: 'c1', name: 'Pipes' }, { _id: 'c2', name: 'Paints' }] as never, items: [elbow, paint] };
const names = (search: string, category = ALL_CATEGORIES as string) => findProducts(menu, search, category).map((item) => item.name);

describe('findProducts', () => {
  it('finds by name, brand, size, category and barcode, with the words in any order', () => {
    expect(names('elbow ppr')).toEqual(['PPR elbow']);
    expect(names('brighto off')).toEqual(['Weather coat']);
    expect(names('paints')).toEqual(['Weather coat']);
    expect(names('8961')).toEqual(['Weather coat']);
    expect(names('ppr white')).toEqual([]);
    expect(names('', 'c2')).toEqual(['Weather coat']);
  });
  it('keeps the letter x inside a word, and reads 2x4 as its two numbers', () => {
    const shop = { ...menu, items: [product('Basin mixer', ['Chrome']), product('Junction box', ['4x4', '3 x 6'])] };
    const find = (search: string) => findProducts(shop, search, ALL_CATEGORIES).map((item) => item.name);
    expect(find('mixer')).toEqual(['Basin mixer']);
    expect(find('box 4x4')).toEqual(['Junction box']);
    expect(find('box 3x6')).toEqual(['Junction box']);
    expect(find('box 5x5')).toEqual([]);
  });
  it('finds a size with its unit written close, apart or not at all', () => {
    const shop = { ...menu, items: [product('Drill bit', ['6mm', '10 mm'])] };
    for (const search of ['bit 6', 'bit 6mm', 'bit 6 mm', 'bit 10mm', '10 mm bit']) expect(findProducts(shop, search, ALL_CATEGORIES)).toHaveLength(1);
    expect(findProducts(shop, 'bit 1', ALL_CATEGORIES)).toEqual([]);
    expect(bestSize(shop.items[0]!, 'bit 10mm').name).toBe('10 mm');
  });
  it('opens on the size that was typed, not one that contains it', () => {
    expect(bestSize(elbow, 'elbow 1 inch').name).toBe('1"');
    expect(bestSize(elbow, 'elbow 1/2').name).toBe('1/2"');
    expect(bestSize(elbow, 'elbow 1 1/2').name).toBe('1 1/2"');
    expect(bestSize(elbow, 'elbow').name).toBe('1/2"');
  });
  it('finds the exact size of a scanned barcode', () => {
    expect(findBarcode(menu.items, ' 8961001 ')?.size.name).toBe('Off white');
    expect(findBarcode(menu.items, '896')).toBeUndefined();
  });
  it('goes straight to the colour that was typed, in every company that has it', () => {
    const inColours = (name: string, brand: string, colours: [string, string][]) =>
      product(name, [], { brand, categoryId: 'c2', sizes: colours.flatMap(([code, colour]) => ['Small', 'Large'].map((pack) => ({ _id: brand + code + colour + pack, code, colour, pack, name: `${code} ${colour} · ${pack}`, price: 10, stock: 1, minStock: 0 }))) });
    const shop = { ...menu, items: [paint, elbow, inColours('Plastic Emulsion', 'Sunrise', [['401', 'Off White'], ['407', 'Mango Yellow']]), inColours('Enamel Gloss', 'Brighto', [['407', 'Sea Green'], ['', 'Ivory']])] };
    const find = (search: string) => findColours(shop, search, ALL_CATEGORIES).map(({ product: item, colour }) => `${item.brand} ${colour.name}`);
    expect(find('407')).toEqual(['Sunrise 407 Mango Yellow', 'Brighto 407 Sea Green']);
    expect(find('407 large sunrise')).toEqual(['Sunrise 407 Mango Yellow']);
    expect(find('off white')).toEqual(['Sunrise 401 Off White']);
    expect(find('ivory')).toEqual(['Brighto Ivory']);
    // The product itself, or a plain product: nothing to jump to.
    for (const search of ['', 'emulsion', 'sunrise large', 'elbow 1']) expect(find(search)).toEqual([]);
    expect(findProducts(shop, 'emulsion', ALL_CATEGORIES)).toHaveLength(1);
    // Any part of a code or name, the best fit first.
    expect(find('40')).toEqual(['Sunrise 401 Off White', 'Sunrise 407 Mango Yellow', 'Brighto 407 Sea Green']);
    expect(find('07')).toEqual(['Sunrise 407 Mango Yellow', 'Brighto 407 Sea Green']);
    expect(find('ellow')).toEqual(['Sunrise 407 Mango Yellow']);
    expect(find('hit off')).toEqual(['Sunrise 401 Off White']);
    expect(find('nrise ango')).toEqual(['Sunrise 407 Mango Yellow']);
    expect(findColours(shop, 'ellow', ALL_CATEGORIES)[0]!.inside).toBe(true);
    // Inside the product's own name: the whole product, not only its one colour that has it too. A colour named outright still wins.
    const sunrise = { ...menu, items: [inColours('Sunrise Textured', 'Diamond', [['429', 'Sunrise Pink'], ['412', 'Red'], ['401', 'White']])] };
    expect(findColours(sunrise, 'unrise', ALL_CATEGORIES)).toEqual([]);
    expect(findProducts(sunrise, 'unrise', ALL_CATEGORIES)).toHaveLength(1);
    expect(findColours(sunrise, 'red', ALL_CATEGORIES).map(({ colour }) => colour.name)).toEqual(['412 Red']);
  });
  it('finds a word or code anywhere: in the name, company, category, code and barcode', () => {
    const valve = product('Heavy DP-2040 Ball valve', [''], { brand: 'Faisal' });
    valve.sizes[0]!.barcode = '8964000112233';
    const shop = { ...menu, items: [elbow, paint, valve] };
    const find = (search: string) => findProducts(shop, search, ALL_CATEGORIES).map((item) => item.name);
    expect(find('ball')).toEqual(['Heavy DP-2040 Ball valve']);
    expect(find('alve eav')).toEqual(['Heavy DP-2040 Ball valve']);
    for (const search of ['dp-2040', '2040', '204', '040', 'aisa', '0011223', '2233']) expect(find(search), search).toEqual(['Heavy DP-2040 Ball valve']);
    expect(find('righ')).toEqual(['Weather coat']);
    expect(find('aint')).toEqual(['Weather coat']);
    expect(find('zzz')).toEqual([]);
    // Every word has to be there.
    expect(find('ball zzz')).toEqual([]);
    // One digit is a size, not a part of every barcode.
    expect(find('valve 1')).toEqual([]);
  });
  it('puts what starts with the words before what only has them inside', () => {
    const shop = { ...menu, items: [product('Mixer tap', ['']), product('Cap', ['']), product('Tape', ['']), product('Water tap', [''])] };
    expect(findProducts(shop, 'ap', ALL_CATEGORIES)).toHaveLength(4);
    expect(findProducts({ ...menu, items: [product('Bracket', ['']), product('Rack', ['']) ] }, 'rack', ALL_CATEGORIES).map((item) => item.name)).toEqual(['Rack', 'Bracket']);
  });
});
