import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import ProductBrowser from '../../../components/product_browser';
import SearchInput from '../../../components/search_input';
import ALL_CATEGORIES from '../../../constants/all_categories';
import useScanner, { typeInto } from '../../../hooks/useScanner';
import type CartItem from '../../../types/cart_item';
import type FormComponentProps from '../../../types/form_component_props';
import type Menu from '../../../types/menu';
import addToCart from '../../../utils/add_to_cart';
import cartItemOf from '../../../utils/cart_item_of';
import { findBarcode } from '../../../utils/find_products';
import saleLines from '../../../utils/sale_lines';
import startCategory from '../../../utils/start_category';
import type { ProductFilters } from '../../../utils/stock_lines';
import toast from '../../../utils/toast';
import ProductGrid from './product_grid';

/** Search, scan, categories and their filters are not fields of the bill: they stay local, so filtering re-renders this part only. */
export default function PickerBody({ menu, ...props }: FormComponentProps & { menu: Menu }) {
  const [filter, setFilter] = useState<{ search: string; category?: string; filters: ProductFilters }>({ search: '', filters: {} });
  const { search, category = startCategory(menu), filters } = filter;
  const { products, searched, lines } = saleLines(menu, search, category, filters);
  const items: CartItem[] = useWatch({ control: props.control, name: 'items' }) ?? [];
  // Added to the bill as it is this instant: a scan may have just put back a price it had typed over.
  const add = (item: CartItem) => props.setValue('items', addToCart((props.watch('items') as CartItem[] | undefined) ?? [], item), { shouldDirty: true, shouldValidate: true });

  // A scanner types the code and presses Enter: the product goes on the bill and the box is ready for the next one.
  const scan = (text: string) => {
    const found = findBarcode(menu.items, text);
    if (!found) {
      if (/^\d{6,}$/.test(text)) toast.warning(`No product has the barcode ${text}`);
      return false;
    }
    add(cartItemOf(found.product, found.size));
    setFilter((current) => ({ ...current, search: '' }));
    return true;
  };

  // Wherever the focus is: on the product tapped last, in a price, or nowhere after a saved bill.
  useScanner((code) => {
    const open = [...document.querySelectorAll('[role="dialog"]')].at(-1);
    // The bill's own sheet (phones) takes scans too; any other window is in the middle of something.
    if (open && !open.querySelector('[data-bill]')) return void toast.info('Close this window first, then scan again');
    const box = document.querySelector<HTMLInputElement>('[data-search]');
    const added = scan(code);
    if (!added && !/^\d{6,}$/.test(code)) toast.warning(`No product has the barcode ${code}`);
    // An unknown code goes in the search box, which offers to add it.
    if (box && (box.value || !added)) typeInto(box, added ? '' : code);
  });

  return (
    <ProductBrowser
      search={<SearchInput label="Search or scan a product" initialValue="" delay={150} onSearch={(search) => setFilter((current) => ({ ...current, search }))} onEnter={scan} />}
      categories={menu.categories}
      items={menu.items}
      category={category}
      onCategory={(value) => setFilter((current) => ({ ...current, category: value, filters: {} }))}
      products={products}
      searched={searched}
      filters={filters}
      whole={category === ALL_CATEGORIES}
      onChange={(key, values) =>
        setFilter((current) => {
          const { [key]: _, ...rest } = current.filters;
          return { ...current, filters: values.length ? { ...rest, [key]: values } : rest };
        })
      }
      onClear={() => setFilter((current) => ({ ...current, filters: {} }))}
      count={`${lines.length} ${lines.length === 1 ? 'item' : 'items'}`}
    >
      <ProductGrid menu={menu} found={lines} search={search} filtered={Object.keys(filters).length > 0} lines={items} onAdd={add} />
    </ProductBrowser>
  );
}
