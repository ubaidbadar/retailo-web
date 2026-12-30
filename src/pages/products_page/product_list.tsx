import { Package, Plus } from 'lucide-react';
import { useSearchParams } from 'react-router';
import Can from '../../components/can';
import CategoryChips from '../../components/category_chips';
import EmptyState from '../../components/empty_state';
import CategoryFilters from '../../components/category_filters';
import FormDrawer from '../../components/form_drawer';
import SearchInput from '../../components/search_input';
import VirtualList from '../../components/virtual_list';
import api from '../../config/api';
import ALL_CATEGORIES from '../../constants/all_categories';
import type Menu from '../../types/menu';
import type MenuItem from '../../types/menu_item';
import Button from '../../ui/button';
import { filtersOf } from '../../utils/category_filters';
import findProducts, { findColours } from '../../utils/find_products';
import formatQty from '../../utils/format_qty';
import { stockLines, wholeProducts, type ProductFilters, type StockLine } from '../../utils/stock_lines';
import stockState from '../../utils/stock_state';
import upsertById from '../../utils/upsert_by_id';
import withParam from '../../utils/with_param';
import ProductFields from './product_fields';
import { newProductValues } from './product_form_values';
import ProductRow, { ROW_HEIGHT } from './product_row';
import productSchema from './product_schema';

interface ProductListProps {
  menu: Menu;
  onUpdate: (changes: Partial<Menu>) => void;
}

/** What the address holds beside the ticked filters. */
const OTHERS = ['q', 'cat', 'show', 'tab'];
/** Ticked values share one entry of the address; no company or size is written with this. */
const BETWEEN = '|';

/**
 * Every product, narrowed by the search, the category, that category's own filters and what ran out, all kept in the
 * address. Asked for a colour or a size, it lists colours instead of products, each with what is left of it.
 */
export default function ProductList({ menu, onUpdate }: ProductListProps) {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const category = params.get('cat') ?? ALL_CATEGORIES;
  const show = params.get('show') ?? 'sold';
  const setParam = (key: string, fallback = '') => (value: string) => setParams((prev) => withParam(prev, key, value, fallback), { replace: true });

  const chosen = menu.categories.find((entry) => entry._id === category);
  const filters: ProductFilters = Object.fromEntries(
    filtersOf(chosen).flatMap(({ key }) => {
      const values = chosen && params.get(key)?.split(BETWEEN);
      return values ? [[key, values]] : [];
    }),
  );
  const anyTicked = Object.keys(filters).length > 0;

  const items = menu.items.filter((item) => !item.newItem && item.hidden === (show === 'hidden'));
  const found = findProducts({ ...menu, items }, search, category);
  const searched = findColours({ ...menu, items }, search, category);
  const inLines = searched.length > 0 || Boolean(filters.colour || filters.size);
  const all: StockLine[] = inLines ? stockLines(found, filters, searched) : wholeProducts(found, filters);
  const short = show === 'hidden' ? [] : all.filter((line) => stockState(line) !== 'ok');
  const shown = show === 'low' ? short : all;
  const allOut = short.every((line) => stockState(line) === 'out');
  const notSold = menu.items.filter((item) => item.hidden && (category === ALL_CATEGORIES || item.categoryId === category)).length;
  const count = `${shown.length} ${inLines ? 'item' : 'product'}${shown.length === 1 ? '' : 's'}`;
  const inStock = shown.reduce((sum, line) => sum + line.sizes.reduce((total, size) => total + Math.max(size.stock, 0), 0), 0);

  const clear = (changes: [string, string][]) =>
    setParams((prev) => {
      const next = withParam(prev, 'show', show, 'sold');
      for (const key of [...next.keys()]) if (!OTHERS.includes(key)) next.delete(key);
      for (const [key, value] of changes) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: true });
  const filtered = show === 'low' || show === 'hidden';

  if (!menu.categories.length) {
    return (
      <EmptyState icon={Package} title="Start with a category" text="Products sit in categories, like Pipes, Taps, Paint or Electrical.">
        <Can permission="menu:update">
          <Button onClick={() => setParam('tab', 'products')('categories')}>Add a category</Button>
        </Can>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <SearchInput label="Search products" placeholder="Name or code" initialValue={search} onSearch={setParam('q')} />
        </div>
        <Can permission="menu:update">
          <FormDrawer
            title="Add product"
            schema={productSchema}
            defaultValues={newProductValues(category === ALL_CATEGORIES ? '' : category)}
            onSave={(values) => api.post<MenuItem>('/menu/items', values).then((res) => onUpdate({ items: upsertById(menu.items, res.data) }))}
            fields={(form) => <ProductFields isNew categories={menu.categories} {...form} />}
            component={({ open }) => (
              <Button icon={Plus} aria-label="Add product" onClick={open}>
                Add
              </Button>
            )}
          />
        </Can>
      </div>
      <CategoryChips categories={menu.categories} value={category} onChange={(value) => clear([['cat', value === ALL_CATEGORIES ? '' : value]])} />
      {chosen && <CategoryFilters category={chosen} products={found} searched={searched} filters={filters} onChange={(key, values) => setParam(key)(values.join(BETWEEN))} result={`Show ${count}`} />}
      <div className="flex min-h-8 items-center justify-between gap-2 text-sm">
        <p className={inLines ? 'font-semibold text-ink' : 'text-muted'}>
          {count}
          {inLines && show !== 'low' && ` · ${formatQty(inStock)} in stock`}
          {show === 'low' && (allOut ? ' out of stock' : ' low or out')}
          {show === 'hidden' && ' not sold any more'}
        </p>
        <div className="flex items-center gap-1">
          {filtered && <Button variant="ghost" size="sm" onClick={() => setParam('show', 'sold')('sold')}>Show all</Button>}
          {anyTicked && <Button type="button" variant="ghost" size="sm" onClick={() => clear([])}>Clear filters</Button>}
          {!filtered && !inLines && notSold > 0 && <Button variant="ghost" size="sm" onClick={() => setParam('show', 'sold')('hidden')}>{notSold} not sold</Button>}
          {!filtered && short.length > 0 && (
            <Button variant="ghost" size="sm" className="text-danger-700!" onClick={() => setParam('show', 'sold')('low')}>
              {short.length} {allOut ? 'out of stock' : 'low or out'}
            </Button>
          )}
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={Package} title="No products here" text={menu.items.length ? 'Try another search or category.' : 'Add your first product to start selling.'} />
      ) : (
        <div className="overflow-hidden rounded-card bg-surface shadow-card">
          <VirtualList
            label="Products"
            items={shown}
            rowHeight={ROW_HEIGHT}
            renderRow={(line) => (
              <ProductRow
                line={line}
                categories={menu.categories}
                onSaved={(saved) => onUpdate({ items: upsertById(menu.items, saved) })}
                onDeleted={(id) => onUpdate({ items: menu.items.filter((item) => item._id !== id) })}
              />
            )}
          />
        </div>
      )}
    </div>
  );
}
