import { useWatch } from 'react-hook-form';
import useCan from '../../../hooks/useCan';
import useRestaurantSettings from '../../../hooks/useRestaurantSettings';
import type CartItem from '../../../types/cart_item';
import type FormComponentProps from '../../../types/form_component_props';
import fieldError from '../../../utils/field_error';
import setQty from '../../../utils/set_qty';
import CartLine from './cart_line';

interface CartLinesProps extends FormComponentProps {
  centerEmpty?: boolean;
}

/** The lines on the bill. Reads `items` from the form and writes quantity and price changes back. */
export default function CartLines({ control, setValue, errors, centerEmpty = false }: CartLinesProps) {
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

  return (
    <ul aria-label="Products on this bill" className="divide-y divide-border">
      {items.map((line) => (
        <CartLine
          key={line.key}
          line={line}
          canChangePrice={canChangePrice}
          onQty={(key, qty) => setValue('items', setQty(items, key, qty), { shouldDirty: true })}
          onPrice={(key, price) => setValue('items', items.map((item) => (item.key === key ? { ...item, price, priceOverridden: price !== item.menuPrice } : item)), { shouldDirty: true })}
        />
      ))}
    </ul>
  );
}
