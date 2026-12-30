import type RestaurantSettings from '@shared/restaurant_settings';
import useCan from '../../../hooks/useCan';
import type Customer from '../../../types/customer';
import type FormComponentProps from '../../../types/form_component_props';
import CustomerStep from '../customer_step';
import CartLines from './cart_lines';
import DiscountField from './discount_field';
import OrderTotals from './order_totals';
import OrderTypePicker from './order_type_picker';
import PaymentPicker from './payment_picker';

interface CartPanelProps extends FormComponentProps, Pick<RestaurantSettings, 'taxByPaymentMethod'> {
  /** A desktop has its own column for the lines and names this one. */
  heading?: string;
  picked?: Customer;
  onClear: () => void;
}

/** Payment, customer, discount and totals; on smaller screens the bill's lines too. */
export default function CartPanel({ taxByPaymentMethod, heading, picked, onClear, ...props }: CartPanelProps) {
  const canDiscount = useCan('orders:discount');
  const customer = <CustomerStep {...props} picked={picked} />;

  return (
    // Scrolls inside the panel so Save bill below it stays in reach.
    <div data-bill className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      {heading && (
        <div className="sticky top-0 z-20 flex min-h-14 items-center border-b border-border bg-surface p-5">
          <h2 className="text-heading text-ink">{heading}</h2>
        </div>
      )}
      <div className="flex flex-col gap-4 px-5 pb-4">
        {!heading && <CartLines {...props} onClear={onClear} />}
        <OrderTypePicker {...props} />
        <PaymentPicker {...props} />
        {canDiscount ? <DiscountField {...props} customerAction={customer} /> : <div className="flex justify-end">{customer}</div>}
        <OrderTotals {...props} taxByPaymentMethod={taxByPaymentMethod} />
      </div>
    </div>
  );
}
