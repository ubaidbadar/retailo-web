import { describe, expect, it } from 'vitest';
import type Menu from '../types/menu';
import startCategory from './start_category';

const menu = (categories: string[], items: string[]) => ({ categories: categories.map((_id) => ({ _id })), items: items.map((categoryId) => ({ categoryId })) }) as unknown as Menu;

describe('startCategory', () => {
  it('starts in the only category', () => expect(startCategory(menu(['a'], ['a', 'a']))).toBe('a'));
  it('starts with everything otherwise', () => {
    expect(startCategory(menu([], []))).toBe('all');
    expect(startCategory(menu(['a', 'b'], ['a']))).toBe('all');
    // A product outside of it must not vanish.
    expect(startCategory(menu(['a'], ['a', 'gone']))).toBe('all');
  });
});
