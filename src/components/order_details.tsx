import { Receipt } from 'lucide-react';
import ORDER_TYPE_LABELS from '../constants/order_type_labels';
import { paymentText } from '../utils/payment_breakdown';
import PAYMENT_LABELS from '../constants/payment_labels';
import Button from '../ui/button';
import printSlip from '../utils/print_slip';
import WhatsAppLink from './whatsapp_link';
import type Order from '../types/order';
import formatDate from '../utils/format_date';
import formatRs from '../utils/format_rs';
import formatTime from '../utils/format_time';
import lineDetails from '../utils/line_details';
import formatQty from '../utils/format_qty';
import lineTotal from '@shared/quantity';
import ReturnsList from './returns_list';
import TotalsList from './totals_list';
import useAuthStore from '../store/auth_store';
import cancellationText from '../utils/cancellation_text';

interface OrderDetailsProps {
  order: Order;
}

const PAYMENT_TEXT = { paid: 'Paid', khata: 'On khata' };

const paidText = (order: Order) => paymentText(order.payments) || [PAYMENT_TEXT[order.paymentStatus], order.paymentStatus === 'paid' && order.paymentMethod && PAYMENT_LABELS[order.paymentMethod]].filter(Boolean).join(' · ');

/** A plain-text receipt, short enough to read in a WhatsApp message. */
function receiptText(order: Order, storeName: string): string {
  const lines = [
    storeName,
    `Bill #${order.dailyToken} · ${formatDate(order.createdAt)}, ${formatTime(order.createdAt)}`,
    '',
    ...order.items.map((item) => `${formatQty(item.qty, item.unit)} x ${[item.name, lineDetails(item)].filter(Boolean).join(', ')}: ${formatRs(lineTotal(item))}`),
    '',
    `Subtotal: ${formatRs(order.subtotal)}`,
    ...(order.discount ? [`Discount: -${formatRs(order.discount)}`] : []),
    ...(order.tax ? [`Tax (${order.taxRate}%): ${formatRs(order.tax)}`] : []),
    ...(order.deliveryFee ? [`Delivery: ${formatRs(order.deliveryFee)}`] : []),
    `Total: ${formatRs(order.total)}`,
    paidText(order),
    ...(order.khataPaid ? [`Also paid on khata: ${formatRs(order.khataPaid)}`] : []),
    ...(order.returnedTotal ? [`Returned: -${formatRs(order.returnedTotal)}`] : []),
    '',
    'Thank you!',
  ];
  return lines.join('\n');
}

/** Everything about one bill: what was sold, what it cost, how it was paid and what came back. */
export default function OrderDetails({ order }: OrderDetailsProps) {
  const storeName = useAuthStore((state) => state.me!.workplace!.restaurant.name);
  const customer = order.customer;
  const where = [order.area, order.address, order.rider && `Rider: ${order.rider}`].filter(Boolean).join(' · ');

  return (
    <div className="flex flex-col gap-5 text-ink">
      <p className="text-sm text-muted">
        {ORDER_TYPE_LABELS[order.type]} · {formatDate(order.createdAt)}, {formatTime(order.createdAt)}
        {customer && <span className="mt-1 block text-base font-semibold text-ink"><bdi>{customer.name}</bdi></span>}
        {where && <span dir="auto" className="block">{where}</span>}
      </p>
      {order.cancellation && (
        <p className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
          <span className="font-semibold">Cancelled</span> · {cancellationText(order.cancellation)}
        </p>
      )}
      <ul className="divide-y divide-border border-y border-border text-sm">
        {order.items.map((item, index) => (
          <li key={index} className="flex justify-between gap-3 py-2.5">
            <span dir="auto">
              {formatQty(item.qty, item.unit)} × {item.name}
              {lineDetails(item) && <span className="block text-muted">{lineDetails(item)}</span>}
              {item.note && <span className="block text-muted italic">“{item.note}”</span>}
            </span>
            <span className="shrink-0 whitespace-nowrap tabular-nums">{formatRs(lineTotal(item))}</span>
          </li>
        ))}
      </ul>
      <TotalsList totals={order} taxRate={order.taxRate} deliveryFee={order.deliveryFee} />
      <p className="-mt-2 flex justify-between border-t border-border pt-3 text-xl font-semibold">
        <span>Total</span>
        <span className="tabular-nums">{formatRs(order.total)}</span>
      </p>
      <p className="rounded-control bg-sunken px-3 py-2 text-sm text-body">{[paidText(order), order.khataPaid && `Also paid on khata ${formatRs(order.khataPaid)}`].filter(Boolean).join(' · ')}</p>
      <ReturnsList returns={order.returns} />
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        <Button type="button" variant="outline" icon={Receipt} onClick={() => void printSlip(order)}>Print</Button>
        {customer?.phone && <WhatsAppLink phone={customer.phone} message={receiptText(order, storeName)}>WhatsApp</WhatsAppLink>}
      </div>
    </div>
  );
}
