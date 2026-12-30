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
  const left = totals.total - parseAmount(paidNow);
  return (
    <div className="flex flex-col gap-2">
      {/* With nothing added or taken off, the total by Save bill says it all. */}
      {Boolean(totals.discount || taxRate || deliveryFee) && <TotalsList totals={totals} taxRate={taxRate} deliveryFee={deliveryFee} />}
      {status === 'khata' && totals.total > 0 && (
        <p className={`flex justify-between gap-3 rounded-control px-3 py-2 text-sm font-medium ${left < 0 ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-800'}`}>
          {/* More than the bill: the rest pays what they already owe, or waits as their advance. */}
          <span>{left < 0 ? 'Extra, taken off their khata' : 'Goes on khata'}</span>
          <span className="tabular-nums">{formatRs(Math.abs(left))}</span>
        </p>
      )}
    </div>
  );
}
