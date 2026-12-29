import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import CategoryChips from '../../../components/category_chips';
import SearchInput from '../../../components/search_input';
import ALL_CATEGORIES from '../../../constants/all_categories';
import type CartItem from '../../../types/cart_item';
import type FormComponentProps from '../../../types/form_component_props';
import type Menu from '../../../types/menu';
import addToCart from '../../../utils/add_to_cart';
import cartItemOf from '../../../utils/cart_item_of';
import { findBarcode } from '../../../utils/find_products';
import toast from '../../../utils/toast';
import ProductGrid from './product_grid';

/** Search, scan and categories are not fields of the bill: they stay local, so filtering re-renders this part only. */
export default function PickerBody({ menu, ...props }: FormComponentProps & { menu: Menu }) {
  const [filter, setFilter] = useState({ search: '', category: ALL_CATEGORIES });
  const items: CartItem[] = useWatch({ control: props.control, name: 'items' }) ?? [];
  const add = (item: CartItem) => props.setValue('items', addToCart(items, item), { shouldDirty: true, shouldValidate: true });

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

  return (
    <section className="flex flex-col gap-3">
      <div className="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-canvas px-4 py-2 sm:-mx-6 sm:px-6 md:static md:mx-0 md:gap-3 md:bg-transparent md:p-0">
        <SearchInput label="Search or scan a product" initialValue="" delay={150} onSearch={(search) => setFilter((current) => ({ ...current, search }))} onEnter={scan} />
        <CategoryChips categories={menu.categories} value={filter.category} onChange={(category) => setFilter((current) => ({ ...current, category }))} wrapOnDesktop />
      </div>
      <ProductGrid {...props} menu={menu} search={filter.search} category={filter.category} lines={items} onAdd={add} />
    </section>
  );
}
