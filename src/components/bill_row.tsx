import ORDER_TYPE_LABELS from '../constants/order_type_labels';
import type Order from '../types/order';
import type OrderRow from '../types/order_row';
import Badge from '../ui/badge';
import formatDay from '../utils/format_day';
import formatRs from '../utils/format_rs';
import formatTime from '../utils/format_time';
import BillDrawer from './bill_drawer';

interface BillRowProps {
  bill: OrderRow;
  known?: Order;
  /** Over several days the day goes before the time. */
  showDay?: boolean;
}

/** One bill on one line: number, time, customer, total, and how it stands. A tap opens it. */
export default function BillRow({ bill, known, showDay = false }: BillRowProps) {
  const cancelled = bill.status === 'cancelled';
  return (
    <BillDrawer
      id={bill._id}
      number={bill.dailyToken}
      known={known}
      component={({ open }) => (
        <button type="button" onClick={open} className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-card bg-surface px-4 py-2.5 text-start shadow-card transition-colors -outline-offset-2 hover:bg-sunken">
          <span className="w-16 shrink-0 truncate text-base font-semibold tabular-nums text-ink">#{bill.dailyToken}</span>
          <span className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem] md:items-center md:gap-4">
            <span className="block truncate font-medium text-ink"><bdi>{bill.customer?.name ?? 'Walk-in'}</bdi></span>
            <span className="block truncate text-sm tabular-nums text-muted">
              {showDay && `${formatDay(bill.createdAt)}, `}
              {formatTime(bill.createdAt)}
              {bill.type === 'delivery' && ` · ${ORDER_TYPE_LABELS.delivery}`}
            </span>
            <span className="hidden text-sm tabular-nums text-muted md:block">{bill.itemCount === 1 ? '1 item' : `${bill.itemCount} items`}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1 md:w-56 md:flex-row-reverse md:items-center md:gap-3">
            <span className={`font-semibold tabular-nums md:w-28 md:text-end ${cancelled ? 'text-muted line-through' : 'text-ink'}`}>{formatRs(bill.total)}</span>
            <span className="flex gap-1">
              {bill.pendingSync && <Badge variant="warning">Not sent yet</Badge>}
              {Boolean(bill.returnedTotal) && <Badge variant="info">Returned</Badge>}
              {cancelled ? <Badge variant="error">Cancelled</Badge> : bill.paymentStatus === 'khata' ? <Badge variant="warning">Khata</Badge> : <Badge variant="success">Paid</Badge>}
            </span>
          </span>
        </button>
      )}
    />
  );
}
