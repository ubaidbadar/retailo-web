import { useWatch } from 'react-hook-form';
import type RestaurantSettings from '@shared/restaurant_settings';
import type Customer from '../../../types/customer';
import type FormComponentProps from '../../../types/form_component_props';
import CustomerStep from '../customer_step';
import BillExtras from './bill_extras';
import CartLines from './cart_lines';
import OrderTotals from './order_totals';
import PaymentPicker from './payment_picker';

interface CartPanelProps extends FormComponentProps, Pick<RestaurantSettings, 'taxByPaymentMethod'> {
  /** Always open beside the products: the lines scroll by themselves, so the payment under them stays in reach. */
  docked?: boolean;
  picked?: Customer;
  onClear: () => void;
}

/** The whole bill: its lines, then the payment, customer, discount and totals. */
export default function CartPanel({ taxByPaymentMethod, docked = false, picked, onClear, ...props }: CartPanelProps) {
  const [items, customerId] = useWatch({ control: props.control, name: ['items', 'customerId'] });

  // Nothing to pay for yet: only the products matter. A sale started for a customer says so from the start.
  const payment = (Boolean(items?.length) || Boolean(customerId)) && (
    <>
      <PaymentPicker {...props} customer={<CustomerStep {...props} picked={picked} />} />
      <BillExtras {...props} />
      <OrderTotals {...props} taxByPaymentMethod={taxByPaymentMethod} />
    </>
  );

  if (docked) {
    return (
      <div data-bill className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-32 flex-1 flex-col overflow-y-auto px-5">
          <CartLines {...props} centerEmpty onClear={onClear} />
        </div>
        {payment && <div className="flex min-h-0 flex-col gap-3 overflow-y-auto border-t border-border px-5 py-4">{payment}</div>}
      </div>
    );
  }

  return (
    // Scrolls inside the panel so Save bill below it stays in reach.
    <div data-bill className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-4">
      <CartLines {...props} onClear={onClear} />
      {payment}
    </div>
  );
}
