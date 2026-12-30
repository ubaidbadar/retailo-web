import { describe, expect, it } from 'vitest';
import categorySchema from './category_schema';

describe('categorySchema', () => {
  it('accepts a positive whole-number display priority', () => {
    expect(categorySchema.parse({ name: 'Drinks', priority: '2' })).toEqual({ name: 'Drinks', priority: 2 });
  });

  it('rejects zero and fractional display priorities', () => {
    expect(categorySchema.safeParse({ name: 'Drinks', priority: 0 }).success).toBe(false);
    expect(categorySchema.safeParse({ name: 'Drinks', priority: 1.5 }).success).toBe(false);
  });
});

it('keeps filters in the words that were typed, and drops an own one left empty', () => {
  const filters = [{ key: 'size', label: ' Watt ', on: true }, { key: 'xa', label: ' ', on: true }];
  expect(categorySchema.parse({ name: 'Bulbs', priority: 1, filters }).filters).toEqual([{ key: 'size', label: 'Watt', on: true }]);
  const problem = (list: object[]) => categorySchema.safeParse({ name: 'Bulbs', priority: 1, filters: list }).error?.issues[0]?.message;
  expect(problem([{ key: 'size', label: '', on: true }])).toBe('Name it, or turn it off');
  expect(problem([{ key: 'size', label: 'Watt', on: true }, { key: 'xa', label: 'watt', on: false }])).toBe('Used above');
});
