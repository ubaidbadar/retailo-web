import { useState, type ReactNode } from 'react';
import type { Colour } from '../utils/colours';
import type MenuCategory from '../types/menu_category';
import type MenuItem from '../types/menu_item';
import { activeFilters } from '../utils/category_filters';
import { filterOptions, type ProductFilters } from '../utils/stock_lines';

export interface FilterGroupsProps {
  /** Without one, only what makes sense across the whole store (the company) can be ticked. */
  category?: MenuCategory;
  /** The products that fit the search and category, and the colours it named. */
  products: MenuItem[];
  searched: { product: MenuItem; colour: Colour }[];
  filters: ProductFilters;
  onChange: (key: string, values: string[]) => void;
  /** The list shows whole products, so companies are counted in products too. */
  whole?: boolean;
  /** One pick out of a few about something else than the products themselves, like what ran out. */
  show?: { label: string; value: string; options: { value: string; label: string; count?: number }[]; onChange: (value: string) => void };
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function FilterGroup({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-b border-border py-3 first:pt-0 last:border-0 last:pb-0">
      <legend className="sr-only">{label}</legend>
      <div className="flex min-h-8 items-center justify-between gap-2 ps-2">
        <p aria-hidden="true" className="text-sm font-semibold text-ink">{label}</p>
        {action}
      </div>
      {children}
    </fieldset>
  );
}

const rowClasses = 'relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control px-2 py-1 text-sm text-body hover:bg-hover lg:min-h-8 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus';
const countClasses = 'text-xs tabular-nums text-muted';

/** One out of a list: the picked row is filled. */
export function PickList({ name, options, value, onChange }: { name: string; options: { value: string; label: string; count?: number }[]; value: string; onChange: (value: string) => void }) {
  return options.map((option) => (
    <label key={option.value} className={`${rowClasses} has-checked:bg-primary-soft has-checked:font-semibold has-checked:text-primary`}>
      <input type="radio" name={name} className="sr-only" checked={option.value === value} onChange={() => onChange(option.value)} />
      <span className="min-w-0 flex-1"><bdi>{option.label}</bdi></span>
      {option.count !== undefined && <> <span className={countClasses}>{option.count}</span></>}
    </label>
  ));
}

/** Several of a list. */
function TickList({ options, picked, onChange }: { options: { value: string; count: number }[]; picked: string[]; onChange: (values: string[]) => void }) {
  // A tick shows at once; the list and the address follow a moment later.
  const [ticked, setTicked] = useState(picked);
  const [known, setKnown] = useState(picked.join('|'));
  if (picked.join('|') !== known) {
    setKnown(picked.join('|'));
    setTicked(picked);
  }
  return options.map(({ value, count }) => {
    const on = ticked.some((entry) => same(entry, value));
    const toggle = () => {
      const next = on ? ticked.filter((entry) => !same(entry, value)) : [...ticked, value];
      setTicked(next);
      onChange(next);
    };
    return (
      <label key={value} className={`${rowClasses} ${on ? 'font-medium text-ink' : ''}`}>
        <input type="checkbox" checked={on} onChange={toggle} className="size-5 shrink-0 accent-primary outline-hidden lg:size-4" />
        <span className="min-w-0 flex-1"><bdi>{value}</bdi></span> <span className={countClasses}>{count}</span>
      </label>
    );
  });
}

/** What a list of products can be narrowed by: the category's own filters, only those that tell its products apart. */
export function useFilterGroups({ category, products, searched, filters, whole = false }: Pick<FilterGroupsProps, 'category' | 'products' | 'searched' | 'filters' | 'whole'>) {
  return activeFilters(category)
    .map((filter) => ({ ...filter, options: filterOptions(filter.key, products, filters, searched, whole) }))
    .filter(({ key, options }) => options.length > 1 || filters[key]?.length);
}

export default function FilterGroups({ show, onChange, ...props }: FilterGroupsProps) {
  const groups = useFilterGroups(props);
  return (
    <>
      {show && show.options.length > 1 && (
        <FilterGroup label={show.label}>
          <PickList name="show" options={show.options} value={show.value} onChange={show.onChange} />
        </FilterGroup>
      )}
      {groups.map(({ key, label, options }) => (
        <FilterGroup key={key} label={label}>
          <TickList options={options} picked={props.filters[key] ?? []} onChange={(values) => onChange(key, values)} />
        </FilterGroup>
      ))}
    </>
  );
}
