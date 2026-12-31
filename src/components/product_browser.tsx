import { SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import ALL_CATEGORIES from '../constants/all_categories';
import useBreakpoint from '../hooks/useBreakpoint';
import useStickyTop from '../hooks/useStickyTop';
import type MenuCategory from '../types/menu_category';
import type MenuItem from '../types/menu_item';
import Button from '../ui/button';
import IconButton from '../ui/icon_button';
import Modal from '../ui/modal/modal';
import CategoryChips from './category_chips';
import FilterGroups, { FilterGroup, PickList, useFilterGroups, type FilterGroupsProps } from './filter_groups';

interface ProductBrowserProps extends Omit<FilterGroupsProps, 'category'> {
  search: ReactNode;
  categories: MenuCategory[];
  /** Everything that is listed when nothing is picked: the categories are counted from it. */
  items: MenuItem[];
  category: string;
  onCategory: (categoryId: string) => void;
  onClear: () => void;
  /** How much is listed: "20 products". */
  count: string;
  /** More about it: "83 in stock". */
  detail?: string;
  /** The button that changes the categories themselves. */
  editCategories?: (inList: boolean) => ReactNode;
  children: ReactNode;
}

/** Beside the list on a computer. The page has one scroll, for the filters and the products together. */
function FilterColumn({ children }: { children: ReactNode }) {
  const { ref, top } = useStickyTop<HTMLElement>();
  return (
    <aside ref={ref} aria-label="Filters" className="sticky" style={{ top }}>
      {children}
    </aside>
  );
}

/**
 * The products with everything that narrows them in one place, the same on the Products page and the counter: a column at
 * the start on a computer; on a phone the categories stay one tap away and the rest is behind the button by the search.
 */
export default function ProductBrowser({ search, categories, items, category, onCategory, onClear, count, detail, editCategories, children, ...groups }: ProductBrowserProps) {
  const { lg } = useBreakpoint();
  // The only category is picked from the start, and "All" would be the same list.
  const single = categories.length === 1 && category === categories[0]!._id;
  const props = { ...groups, category: categories.find((entry) => entry._id === category) };
  const picked = Object.keys(groups.filters).length + (groups.show && groups.show.value !== groups.show.options[0]?.value ? 1 : 0);
  const hasGroups = useFilterGroups(props).length > 0 || (groups.show?.options.length ?? 0) > 1;
  const clear = picked > 0 && <Button type="button" variant="ghost" size="sm" onClick={onClear}>Clear filters</Button>;
  const status = (
    <div className="flex min-h-8 items-center justify-between gap-2 text-sm text-muted">
      <p role="status">{[count, detail].filter(Boolean).join(' · ')}</p>
      {clear}
    </div>
  );

  if (lg) {
    const counted = (id: string) => items.filter((item) => item.categoryId === id).length;
    return (
      <div className="grid grid-cols-[12rem_minmax(0,1fr)] items-start gap-5 xl:gap-6">
        <FilterColumn>
          <FilterGroup label="Category" action={editCategories?.(true)}>
            <PickList
              name="category"
              options={[...(single ? [] : [{ value: ALL_CATEGORIES, label: 'All', count: items.length }]), ...categories.map(({ _id, name }) => ({ value: _id, label: name, count: counted(_id) }))]}
              value={category}
              onChange={onCategory}
            />
          </FilterGroup>
          <FilterGroups key={category} {...props} />
        </FilterColumn>
        <div className="flex min-w-0 flex-col gap-2">
          {/* Stays in reach on a long list. */}
          <div className="sticky top-0 z-10 -mx-1 -my-2 bg-canvas px-1 py-2">{search}</div>
          {status}
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-canvas px-4 py-2 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">{search}</div>
          {(hasGroups || editCategories) && (
            <Modal
              title="Filters"
              footer={(close) => (
                <>
                  {picked > 0 && <Button type="button" variant="outline" size="lg" className="flex-1" onClick={onClear}>Clear</Button>}
                  <Button type="button" size="lg" className="flex-1" onClick={close}>Show {count}</Button>
                </>
              )}
              component={({ open }) => (
                <span className="relative shrink-0">
                  <IconButton icon={SlidersHorizontal} variant="outline" aria-label={picked ? `Filters, ${picked} on` : 'Filters'} onClick={open} />
                  {picked > 0 && <span aria-hidden="true" className="absolute -inset-e-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-primary">{picked}</span>}
                </span>
              )}
            >
              <FilterGroups key={category} {...props} />
              {editCategories && <div className={hasGroups ? 'pt-4' : ''}>{editCategories(false)}</div>}
            </Modal>
          )}
        </div>
        {!single && <CategoryChips categories={categories} value={category} onChange={onCategory} />}
      </div>
      {status}
      {children}
    </div>
  );
}
