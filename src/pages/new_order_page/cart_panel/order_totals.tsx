import { useWatch } from 'react-hook-form';
import TotalsList from '../../../components/totals_list';
import ORDER_TOTAL_FIELDS from '../../../constants/order_total_fields';
import type FormComponentProps from '../../../types/form_component_props';
import type PaymentMethod from '../../../types/payment_method';
import formatRs from '../../../utils/format_rs';
import orderTotalsOf from '../../../utils/order_totals_of';
import parseAmount from '../../../utils/parse_amount';

interface OrderTotalsProps extends FormComponentProps {
  taxByPaymentMethod: Record<PaymentMethod, number>;
}

/** Subtotal, discount, tax and delivery, and what goes on the khata. */
export default function OrderTotals({ control, taxByPaymentMethod }: OrderTotalsProps) {
  const watched = useWatch({ control, name: [...ORDER_TOTAL_FIELDS] });
  const [status, paidNow] = useWatch({ control, name: ['paymentStatus', 'paidNow'] });
  const { totals, taxRate, deliveryFee } = orderTotalsOf(watched, taxByPaymentMethod);
  const owed = Math.max(0, totals.total - parseAmount(paidNow));
  return (
    <div className="flex flex-col gap-2">
      <TotalsList totals={totals} taxRate={taxRate} deliveryFee={deliveryFee} />
      {status === 'khata' && totals.total > 0 && (
        <p className="flex justify-between rounded-control bg-warning-50 px-3 py-2 text-sm font-medium text-warning-800">
          <span>Goes on khata</span>
          <span className="tabular-nums">{formatRs(owed)}</span>
        </p>
      )}
    </div>
  );
}
