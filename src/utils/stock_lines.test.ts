import { describe, expect, it } from 'vitest';
import sizeName from '@shared/size_name';
import type MenuItem from '../types/menu_item';
import colourGroup from './colour_group';
import { filterOptions, sizesInStock, stockLines, wholeProducts, type ProductFilters } from './stock_lines';

const paint = (brand: string, packs: string[], colours: [string, string, ...number[]][]) =>
  ({ _id: brand, name: 'Emulsion', brand, categoryId: 'c', unit: 'pc', hidden: false, sizes: colours.flatMap(([code, colour, ...stock]) => packs.map((pack, index) => ({ _id: brand + code + pack, code, colour, pack, name: sizeName({ code, colour, pack }), price: 1, minStock: 0, stock: stock[index] ?? 0 }))) }) as MenuItem;
const sunrise = paint('Sunrise', ['Small', 'Quarter', 'Gallon'], [['412', 'Tile Red', 6, 2, 1], ['401', 'Off White', 9, 0, 0], ['403', 'Cockleshel', 1, 1, 1]]);
const berger = paint('Berger', ['quarter', 'Drum'], [['206', 'Signal Red', 4, 1]]);
const brush = { _id: 'brush', name: 'Brush', brand: 'Local', categoryId: 'c', unit: 'pc', hidden: false, sizes: [{ _id: 'b1', name: '2 inch', price: 1, stock: 5, minStock: 0 }, { _id: 'b2', name: '4 inch', price: 1, stock: 7, minStock: 0 }] } as MenuItem;
const all = [sunrise, berger, brush];
const ask = (filters: Partial<ProductFilters> = {}): ProductFilters => ({ company: [], colour: [], size: [], ...filters });
const show = (filters: Partial<ProductFilters>) => stockLines(all, ask(filters)).map((line) => [line.colour?.name ?? line.product.name, sizesInStock(line, String)]);
const options = (kind: 'company' | 'colour' | 'size', filters: Partial<ProductFilters> = {}) => filterOptions(kind, all, ask(filters)).map(({ value, count }) => `${value} ${count}`);

describe('category filters', () => {
  it('says how much red there is, and how much of it in quarters', () => {
    expect(show({ colour: ['Red'] })).toEqual([['412 Tile Red', 'Small 6 · Quarter 2 · Gallon 1'], ['206 Signal Red', 'quarter 4 · Drum 1']]);
    expect(show({ colour: ['Red'], size: ['Quarter'] })).toEqual([['412 Tile Red', 'Quarter 2'], ['206 Signal Red', 'quarter 4']]);
    expect(show({ colour: ['Red'], size: ['Quarter'], company: ['berger'] })).toEqual([['206 Signal Red', 'quarter 4']]);
    expect(show({ size: ['4 inch', 'Drum'] })).toEqual([['206 Signal Red', 'Drum 1'], ['Brush', '4 inch 7']]);
    expect(wholeProducts(all, ask({ company: ['Local'] })).map((line) => line._id)).toEqual(['brush']);
  });
  it('offers what the products have, written once, and what is left beside the other filters', () => {
    expect(options('company')).toEqual(['Berger 1', 'Local 1', 'Sunrise 3']);
    expect(options('colour')).toEqual(['Red 2', 'White 1', 'Other 1']);
    expect(options('size')).toEqual(['Small 3', 'Quarter 4', 'Gallon 3', 'Drum 1', '2 inch 1', '4 inch 1']);
    expect(options('size', { colour: ['Red'], size: ['Small'] })).toEqual(['Small 1', 'Quarter 2', 'Gallon 1', 'Drum 1']);
    // A ticked one that no longer fits can still be taken off.
    expect(options('size', { company: ['Berger'], size: ['Small'] })).toEqual(['quarter 1', 'Drum 1', 'Small 0']);
  });
});

it('puts a shade under the colour its name says', () => {
  const groups = { 'Tile Red': 'Red', 'Off White': 'White', 'Lavender White': 'White', 'Rose Gold': 'Yellow', '407 Mango Yellow': 'Yellow', 'Leaf Green': 'Green', Chrome: 'Chrome', 'لال': 'Red', Cockleshel: 'Other', '417': 'Other' };
  for (const [name, group] of Object.entries(groups)) expect([name, colourGroup(name)]).toEqual([name, group]);
});
