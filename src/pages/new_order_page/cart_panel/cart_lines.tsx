import { Trash2 } from 'lucide-react';
import { useWatch } from 'react-hook-form';
import useCan from '../../../hooks/useCan';
import useRestaurantSettings from '../../../hooks/useRestaurantSettings';
import type CartItem from '../../../types/cart_item';
import type FormComponentProps from '../../../types/form_component_props';
import Button from '../../../ui/button';
import ConfirmModal from '../../../ui/confirm_modal/modal';
import fieldError from '../../../utils/field_error';
import setQty from '../../../utils/set_qty';
import CartLine from './cart_line';

interface CartLinesProps extends FormComponentProps {
  centerEmpty?: boolean;
  /** Empties the whole bill. */
  onClear: () => void;
}

/** The lines on the bill. Reads `items` from the form and writes quantity and price changes back. */
export default function CartLines({ control, setValue, errors, centerEmpty = false, onClear }: CartLinesProps) {
  const items: CartItem[] = useWatch({ control, name: 'items' }) ?? [];
  const canDiscount = useCan('orders:discount');
  const canChangePrice = useRestaurantSettings().orderActions?.customPrices !== false && canDiscount;
  const error = fieldError(errors, 'items');

  if (items.length === 0) {
    return (
      <div className={centerEmpty ? 'flex min-h-0 flex-1 items-center justify-center' : 'py-4'}>
        <p role={error ? 'alert' : undefined} className={`text-sm ${error ? 'text-danger-700' : 'text-muted'}`}>
          {error ?? 'Tap or scan a product to add it.'}
        </p>
      </div>
    );
  }

  // Once Save bill has pointed something out, a correction checks again at once.
  const change = (lines: CartItem[]) => setValue('items', lines, { shouldDirty: true, shouldValidate: Boolean(error) });

  return (
    <>
    {error && <p role="alert" className="pt-3 text-sm font-medium text-danger-700">{error}</p>}
    <ul aria-label="Products on this bill" className="divide-y divide-border">
      {items.map((line) => (
        <CartLine
          key={line.key}
          line={line}
          canChangePrice={canChangePrice}
          onQty={(key, qty) => change(setQty(items, key, qty))}
          onPrice={(key, price) => change(items.map((item) => (item.key === key ? { ...item, price, priceOverridden: price !== item.menuPrice } : item)))}
        />
      ))}
    </ul>
    <ConfirmModal
      title="Clear this bill?"
      description="Its products, customer and payment are removed. Nothing has been saved yet."
      confirmText="Clear bill"
      confirmVariant="danger"
      cancelText="Keep it"
      onConfirm={onClear}
      component={({ open }) => (
        <Button type="button" variant="ghost" size="sm" icon={Trash2} className="-ms-3 self-start text-muted!" onClick={open}>
          Clear bill
        </Button>
      )}
    />
    </>
  );
}
