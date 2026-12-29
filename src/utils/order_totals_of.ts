import type OrderItem from '../types/order_item';
import type OrderType from '../types/order_type';
import type PaymentMethod from '../types/payment_method';
import calcTotals from './calc_totals';
import parseAmount from './parse_amount';

/** The bill fields the totals depend on, in the order `useWatch` gives them (see ORDER_TOTAL_FIELDS). */
type Watched = [OrderItem[] | undefined, OrderType | undefined, PaymentMethod | undefined, unknown, unknown];

/** Totals of the New sale form from its watched fields and the tax rates. */
export default function orderTotalsOf(watched: unknown[], taxByPaymentMethod: Record<PaymentMethod, number>) {
  const [items = [], type = 'takeaway', paymentMethod, discount, deliveryFee] = watched as Watched;
  const taxRate = taxByPaymentMethod[paymentMethod ?? 'cash'] ?? 0;
  const fee = type === 'delivery' ? parseAmount(deliveryFee) : 0;
  return { type, taxRate, deliveryFee: fee, totals: calcTotals(items, parseAmount(discount), taxRate, fee), itemCount: items.length };
}
