import type { Colour } from '../utils/colours';
import type MenuCategory from '../types/menu_category';
import type MenuItem from '../types/menu_item';
import { filtersOf } from '../utils/category_filters';
import { filterOptions, type ProductFilters } from '../utils/stock_lines';
import FilterPicker from './filter_picker';

interface CategoryFiltersProps {
  category: MenuCategory;
  /** The category's products that fit the search, and the colours it named. */
  products: MenuItem[];
  searched: { product: MenuItem; colour: Colour }[];
  filters: ProductFilters;
  onChange: (key: string, values: string[]) => void;
  /** What closing a filter shows: "Show 3 items". */
  result: string;
}

/** A category's own filters, like a shop's: only the ones that tell its products apart, with what those have. */
export default function CategoryFilters({ category, products, searched, filters, onChange, result }: CategoryFiltersProps) {
  const pickers = filtersOf(category)
    .map((filter) => ({ ...filter, options: filterOptions(filter.key, products, filters, searched) }))
    .filter(({ key, options }) => options.length > 1 || filters[key]?.length);
  if (!pickers.length) return null;
  return (
    <div role="group" aria-label="Filters" className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:px-0.5">
      {pickers.map(({ key, label, options }) => (
        <FilterPicker key={key} label={label} options={options} picked={filters[key] ?? []} onChange={(values) => onChange(key, values)} result={result} />
      ))}
    </div>
  );
}
