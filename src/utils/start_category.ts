import ALL_CATEGORIES from '../constants/all_categories';
import type Menu from '../types/menu';

/** Where a list of products starts: in the only category of a store that has one, so its filters are there at once. Else everything. */
export default function startCategory({ categories, items }: Pick<Menu, 'categories' | 'items'>) {
  const [only, ...others] = categories;
  return only && !others.length && items.every((item) => item.categoryId === only._id) ? only._id : ALL_CATEGORIES;
}
