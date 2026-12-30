import { Plus } from 'lucide-react';
import UNITS, { type Unit } from '@shared/units';
import FormDrawer from '../../../components/form_drawer';
import getCache from '../../../store/get_cache';
import type CartItem from '../../../types/cart_item';
import type Menu from '../../../types/menu';
import type MenuItem from '../../../types/menu_item';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import Select from '../../../ui/select';
import cartItemOf from '../../../utils/cart_item_of';
import fieldError from '../../../utils/field_error';
import quickAddSchema from './quick_add_schema';

interface QuickAddProps {
  /** What was searched for: the name, or the barcode of an unknown scan. */
  search: string;
  /** Other products were found: adding a new one is not the main thing to do. */
  quiet?: boolean;
  onAdd: (item: CartItem) => void;
}

/**
 * Sells a product nobody has entered yet: a name and a price are enough. It is saved on the server together with the
 * bill, so it works offline and a bill that is never made leaves no half product behind.
 */
export default function QuickAdd({ search, quiet = false, onAdd }: QuickAddProps) {
  const scanned = /^\d{6,}$/.test(search);
  const name = search.charAt(0).toUpperCase() + search.slice(1);

  return (
    <FormDrawer
      title="Quick add"
      schema={quickAddSchema}
      defaultValues={{ name: scanned ? '' : name, sizeName: '', unit: 'pc', price: '', barcode: scanned ? search : '' }}
      submitLabel="Add to the bill"
      onSave={(values) => {
        const id = `new-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        const newItem = { name: values.name as string, sizeName: values.sizeName as string, unit: values.unit as Unit, barcode: (values.barcode as string) || undefined };
        const product: MenuItem = {
          _id: id, categoryId: '', name: newItem.name, unit: newItem.unit, hidden: false, newItem,
          sizes: [{ _id: `${id}-size`, name: newItem.sizeName, price: values.price as number, stock: 0, minStock: 0, barcode: newItem.barcode }],
        };
        // Findable at once for the next customer, before the server has it.
        getCache.update<Menu>(getCache.keyOf('/menu'), (menu) => (menu ? { ...menu, items: [...menu.items, product] } : menu));
        onAdd(cartItemOf(product, product.sizes[0]!));
      }}
      fields={({ register, errors, watch }) => (
        <>
          <Input label="Product name" dir="auto" required autoFocus={scanned} {...register('name')} error={fieldError(errors, 'name')} />
          <Input label="Size or colour" dir="auto" placeholder="e.g. 24 inch" {...register('sizeName')} error={fieldError(errors, 'sizeName')} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Sold by" options={UNITS.map(({ value, label }) => ({ value, label }))} {...register('unit')} error={fieldError(errors, 'unit')} />
            <Input label={`Price per ${watch('unit') ?? 'pc'}`} inputMode="decimal" required autoFocus={!scanned} {...register('price')} error={fieldError(errors, 'price')} />
          </div>
          {scanned && <p className="text-sm text-muted">Barcode {search} is saved with it.</p>}
          <p className="text-sm text-muted">The owner adds the cost, stock and category later.</p>
        </>
      )}
      component={({ open }) => (
        <Button type="button" variant={quiet ? 'outline' : 'primary'} icon={Plus} onClick={open}>
          {scanned ? 'Add this barcode' : `Add “${search}”`}
        </Button>
      )}
    />
  );
}
