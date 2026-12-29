import { describe, expect, it } from 'vitest';
import ALL_CATEGORIES from '../constants/all_categories';
import type MenuItem from '../types/menu_item';
import findProducts, { bestSize, findBarcode } from './find_products';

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
});
