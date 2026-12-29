import { Package, Plus } from 'lucide-react';
import { useSearchParams } from 'react-router';
import Can from '../../components/can';
import CategoryChips from '../../components/category_chips';
import EmptyState from '../../components/empty_state';
import FormDrawer from '../../components/form_drawer';
import SearchInput from '../../components/search_input';
import VirtualList from '../../components/virtual_list';
import api from '../../config/api';
import ALL_CATEGORIES from '../../constants/all_categories';
import useCan from '../../hooks/useCan';
import type Menu from '../../types/menu';
import type MenuItem from '../../types/menu_item';
import Button from '../../ui/button';
import Chips from '../../ui/chips';
import findProducts from '../../utils/find_products';
import needsCost from '../../utils/needs_cost';
import stockState from '../../utils/stock_state';
import upsertById from '../../utils/upsert_by_id';
import withParam from '../../utils/with_param';
import ProductFields from './product_fields';
import ProductRow from './product_row';
import productSchema from './product_schema';

interface ProductListProps {
  menu: Menu;
  onUpdate: (changes: Partial<Menu>) => void;
}

/** Every product, narrowed by the search, the tab and the category, all kept in the address. */
export default function ProductList({ menu, onUpdate }: ProductListProps) {
  const [params, setParams] = useSearchParams();
  const seesCost = useCan('menu:cost');
  const search = params.get('q') ?? '';
  const category = params.get('cat') ?? ALL_CATEGORIES;
  const show = params.get('show') ?? 'sold';
  const setParam = (key: string, fallback = '') => (value: string) => setParams((prev) => withParam(prev, key, value, fallback), { replace: true });

  const sold = menu.items.filter((item) => !item.hidden && !item.newItem);
  const lists: Record<string, MenuItem[]> = {
    sold,
    low: sold.filter((item) => stockState(item) !== 'ok'),
    finish: sold.filter(needsCost),
    hidden: menu.items.filter((item) => item.hidden),
  };
  const tabs = [
    { value: 'sold', label: 'All', count: lists.sold!.length },
    { value: 'low', label: 'Low or out', count: lists.low!.length },
    ...(seesCost && lists.finish!.length ? [{ value: 'finish', label: 'To finish', count: lists.finish!.length }] : []),
    ...(lists.hidden!.length ? [{ value: 'hidden', label: 'Not sold', count: lists.hidden!.length }] : []),
  ];
  const shown = findProducts({ ...menu, items: lists[show] ?? sold }, search, category);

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
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <SearchInput label="Search products" placeholder="Name, size, brand or barcode" initialValue={search} onSearch={setParam('q')} />
        </div>
        <Can permission="menu:update">
          <FormDrawer
            title="Add product"
            schema={productSchema}
            defaultValues={{ name: '', brand: '', unit: 'pc', description: '', hidden: false, categoryId: category === ALL_CATEGORIES ? '' : category, sizes: [{ name: '', price: '', stock: '', minStock: '', barcode: '', ...(seesCost && { cost: '' }) }] }}
            onSave={(values) => api.post<MenuItem>('/menu/items', values).then((res) => onUpdate({ items: upsertById(menu.items, res.data) }))}
            fields={(form) => <ProductFields isNew categories={menu.categories} {...form} />}
            component={({ open }) => (
              <Button icon={Plus} onClick={open}>
                Add product
              </Button>
            )}
          />
        </Can>
      </div>
      <Chips name="show" label="Show" options={tabs} value={show} onChange={setParam('show', 'sold')} />
      <CategoryChips categories={menu.categories} value={category} onChange={setParam('cat', ALL_CATEGORIES)} />
      {show === 'finish' && <p className="text-sm text-muted">These have no cost yet, so their profit is not known. Open one and enter what it cost.</p>}
      {shown.length === 0 && <EmptyState icon={Package} title="No products here" text={menu.items.length ? 'Try another search, tab or category.' : 'Add your first product to start selling.'} />}
      <VirtualList
        label="Products"
        items={shown}
        rowHeight={80}
        renderRow={(product) => (
          <ProductRow
            product={product}
            categories={menu.categories}
            onSaved={(saved) => onUpdate({ items: upsertById(menu.items, saved) })}
            onDeleted={(id) => onUpdate({ items: menu.items.filter((item) => item._id !== id) })}
          />
        )}
      />
    </div>
  );
}
