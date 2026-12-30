import type MenuCategory from '../types/menu_category';
import type { CategoryFilter } from '../types/menu_category';
import type MenuItem from '../types/menu_item';

/** What every product may have; the owner's own filters come after them. */
export const BUILT_IN: CategoryFilter[] = [
  { key: 'company', label: 'Company', on: true },
  { key: 'colour', label: 'Colour', on: true },
  { key: 'size', label: 'Size', on: true },
];

/** All filters of a category, the ones turned off included, in the order they are shown. */
export const allFilters = (category?: Pick<MenuCategory, 'filters'>) => category?.filters ?? BUILT_IN;

/** The ones that are used. */
export const filtersOf = (category?: Pick<MenuCategory, 'filters'>) => allFilters(category).filter((filter) => filter.on);

/** The ones a list can be narrowed by: a category's, or across the whole store only the company, as sizes of pipes and paints do not mix. */
export const activeFilters = (category?: Pick<MenuCategory, 'filters'>) => (category ? filtersOf(category) : BUILT_IN.filter((filter) => filter.key === 'company'));

export const isOwn = (key: string) => !BUILT_IN.some((filter) => filter.key === key);

/** What this category calls one of them, or nothing when it does not use it. */
export const labelOf = (category: Pick<MenuCategory, 'filters'> | undefined, key: string) => filtersOf(category).find((filter) => filter.key === key)?.label;

/** What a product says for the owner's own filters: ["B22"]. */
export const ownValues = (product: Pick<MenuItem, 'details'>, category?: Pick<MenuCategory, 'filters'>) =>
  filtersOf(category).flatMap((filter) => product.details?.find((entry) => entry.key === filter.key)?.value ?? []);
