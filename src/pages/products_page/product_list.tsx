import { Package } from 'lucide-react';
import { useSearchParams } from 'react-router';
import EmptyState from '../../components/empty_state';
import ProductBrowser from '../../components/product_browser';
import SearchInput from '../../components/search_input';
import VirtualList from '../../components/virtual_list';
import ALL_CATEGORIES from '../../constants/all_categories';
import useBreakpoint from '../../hooks/useBreakpoint';
import useCan from '../../hooks/useCan';
import type Menu from '../../types/menu';
import { activeFilters } from '../../utils/category_filters';
import findProducts, { findColours, inOrder } from '../../utils/find_products';
import formatQty from '../../utils/format_qty';
import { stockLines, wholeProducts, type ProductFilters, type StockLine } from '../../utils/stock_lines';
import startCategory from '../../utils/start_category';
import stockState from '../../utils/stock_state';
import upsertById from '../../utils/upsert_by_id';
import withParam from '../../utils/with_param';
import EditCategories from './edit_categories';
import ProductRow, { rowHeight } from './product_row';

interface ProductListProps {
  menu: Menu;
  onUpdate: (changes: Partial<Menu>) => void;
}

/** Ticked values share one entry of the address; no company or size is written with this. */
const BETWEEN = '|';

/**
 * Every product, narrowed by the search, the category, that category's own filters and what ran out, all kept in the
 * address. Asked for a colour or a size, it lists colours instead of products, each with what is left of it.
 */
export default function ProductList({ menu, onUpdate }: ProductListProps) {
  const [params, setParams] = useSearchParams();
  const canEdit = useCan('menu:update');
  const { lg: wide } = useBreakpoint();
  /** No stock and no mark anywhere: the shop has not started with stock. */
  const uncounted = menu.items.every((item) => item.sizes.every((size) => size.stock === 0 && !size.minStock));
  const search = params.get('q') ?? '';
  const category = params.get('cat') ?? startCategory(menu);
  const show = params.get('show') ?? 'sold';
  const setParam = (key: string, fallback = '') => (value: string) => setParams((prev) => withParam(prev, key, value, fallback), { replace: true });

  const chosen = menu.categories.find((entry) => entry._id === category);
  const filters: ProductFilters = Object.fromEntries(
    activeFilters(chosen).flatMap(({ key }) => {
      const values = params.get(key)?.split(BETWEEN);
      return values ? [[key, values]] : [];
    }),
  );

  const items = menu.items.filter((item) => !item.newItem && item.hidden === (show === 'hidden'));
  const found = findProducts({ ...menu, items }, search, category);
  const searched = findColours({ ...menu, items }, search, category);
  const inLines = searched.length > 0 || Boolean(filters.colour || filters.size);
  // Only a typed colour is listed on its own: the products beside it stay whole.
  const { first, others, last } = inOrder(searched, found);
  const all: StockLine[] =
    filters.colour || filters.size
      ? stockLines([...first, ...others, ...last], filters, searched)
      : [...stockLines(first, filters, searched), ...wholeProducts(others, filters), ...stockLines(last, filters, searched)];
  const short = show === 'hidden' || uncounted ? [] : all.filter((line) => stockState(line) !== 'ok');
  const shown = show === 'low' ? short : all;
  const notSold = menu.items.filter((item) => item.hidden && (category === ALL_CATEGORIES || item.categoryId === category)).length;
  const count = `${shown.length} ${inLines ? 'item' : 'product'}${shown.length === 1 ? '' : 's'}`;
  const inStock = shown.reduce((sum, line) => sum + line.sizes.reduce((total, size) => total + Math.max(size.stock, 0), 0), 0);

  /** Another category, or everything: the filters of the last one mean nothing there. */
  const start = (cat: string, showing: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(showing === 'sold' ? {} : { show: showing });
      if (prev.get('q')) next.set('q', prev.get('q')!);
      if (cat !== ALL_CATEGORIES) next.set('cat', cat);
      return next;
    }, { replace: true });
  const editCategories = canEdit ? (inList: boolean) => <EditCategories menu={menu} onUpdate={onUpdate} iconOnly={inList} /> : undefined;

  if (!menu.categories.length) {
    return (
      <EmptyState icon={Package} title="Start with a category" text="Products sit in categories, like Pipes, Taps, Paint or Electrical.">
        {editCategories?.(false)}
      </EmptyState>
    );
  }

  return (
    <ProductBrowser
      search={<SearchInput label="Search products" placeholder="Name or code" initialValue={search} onSearch={setParam('q')} />}
      categories={menu.categories}
      items={items}
      category={category}
      onCategory={(value) => start(value, show)}
      editCategories={editCategories}
      products={found}
      searched={searched}
      filters={filters}
      whole={!inLines}
      onChange={(key, values) => setParam(key)(values.join(BETWEEN))}
      show={{
        label: 'Stock',
        value: show,
        onChange: setParam('show', 'sold'),
        options: [
          { value: 'sold', label: 'All' },
          ...(short.length || show === 'low' ? [{ value: 'low', label: 'Low or out', count: show === 'hidden' ? undefined : short.length }] : []),
          ...(notSold || show === 'hidden' ? [{ value: 'hidden', label: 'Not sold any more', count: notSold }] : []),
        ],
      }}
      onClear={() => start(category, 'sold')}
      count={count}
      detail={uncounted ? 'Stock is not counted yet' : inLines ? `${formatQty(inStock)} in stock` : undefined}
    >
      {shown.length === 0 ? (
        <EmptyState icon={Package} title="No products here" text={menu.items.length ? 'Try another search or category.' : 'Add your first product to start selling.'} />
      ) : (
        <div className="overflow-hidden rounded-card bg-surface shadow-card">
          <VirtualList
            label="Products"
            items={shown}
            rowHeight={rowHeight(wide)}
            renderRow={(line) => (
              <ProductRow
                line={line}
                categories={menu.categories}
                wide={wide}
                uncounted={uncounted}
                onSaved={(saved) => onUpdate({ items: upsertById(menu.items, saved) })}
                onDeleted={(id) => onUpdate({ items: menu.items.filter((item) => item._id !== id) })}
              />
            )}
          />
        </div>
      )}
    </ProductBrowser>
  );
}
