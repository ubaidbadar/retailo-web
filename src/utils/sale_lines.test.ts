import { expect, it } from 'vitest';
import ALL_CATEGORIES from '../constants/all_categories';
import type MenuItem from '../types/menu_item';
import saleLines from './sale_lines';

const size = (_id: string, code: string, colour: string, pack: string) => ({ _id, name: `${code} ${colour} · ${pack}`, code, colour, pack, price: 100, stock: 5, minStock: 0 });
const paint: MenuItem = {
  _id: 'p', categoryId: 'c', name: 'Enamel', brand: 'Sunrise', unit: 'pc', hidden: false,
  sizes: [size('1', '407', 'Mango Yellow', 'Small'), size('2', '407', 'Mango Yellow', 'Large'), size('3', '201', 'Red', 'Small')],
};
const bulb: MenuItem = {
  _id: 'b', categoryId: 'd', name: 'LED bulb', unit: 'pc', hidden: false, details: [{ key: 'xh', value: 'B22' }],
  sizes: [{ _id: '4', name: '12 watt', price: 300, stock: 5, minStock: 0 }, { _id: '5', name: '18 watt', price: 450, stock: 5, minStock: 0 }],
};
const menu = { categories: [{ _id: 'c', name: 'Paint' }, { _id: 'd', name: 'Bulbs' }], items: [paint, bulb] } as Parameters<typeof saleLines>[0];
const shown = (search: string, category: string, filters = {}) => saleLines(menu, search, category, filters).lines.map((line) => [line.colour?.name ?? line.product.name, line.sizes.map((entry) => entry._id).join('')]);

it('has one card for a product among everything, and one for each colour inside its category', () => {
  expect(shown('', ALL_CATEGORIES)).toEqual([['Enamel', '123'], ['LED bulb', '45']]);
  expect(shown('', 'c')).toEqual([['407 Mango Yellow', '12'], ['201 Red', '3']]);
});

it('goes straight to a typed colour, with the typed size first', () => {
  expect(shown('407 large', ALL_CATEGORIES)).toEqual([['407 Mango Yellow', '21']]);
  expect(shown('b22', ALL_CATEGORIES)).toEqual([['LED bulb', '45']]);
  expect(shown('18 bulb', 'd')).toEqual([['LED bulb', '54']]);
});

it('finds part of a colour or code, after the products that fit better', () => {
  expect(shown('ellow', ALL_CATEGORIES)).toEqual([['407 Mango Yellow', '12']]);
  expect(shown('07', 'c')).toEqual([['407 Mango Yellow', '12']]);
  // "ed" is in Red and in LED: a word inside a product's name still comes before one inside a colour.
  expect(shown('ed', ALL_CATEGORIES)).toEqual([['LED bulb', '45'], ['201 Red', '3']]);
});

it('filters by what the category asks', () => {
  expect(shown('', 'c', { size: ['Large'] })).toEqual([['407 Mango Yellow', '2']]);
  expect(shown('', 'd', { xh: ['B22'], size: ['12 watt'] })).toEqual([['LED bulb', '4']]);
  expect(shown('', 'd', { xh: ['E27'] })).toEqual([]);
});
