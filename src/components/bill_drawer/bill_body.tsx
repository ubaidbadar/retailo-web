import { Receipt } from 'lucide-react';
import useGet from '../../hooks/useGet';
import useCan from '../../hooks/useCan';
import useOutboxStore from '../../store/outbox_store';
import type Order from '../../types/order';
import Button from '../../ui/button';
import dayKey from '../../utils/day_key';
import leftToReturn from '../../utils/left_to_return';
import printSlip from '../../utils/print_slip';
import LoadFailed from '../load_failed';
import OrderView from '../order_view';
import SkeletonList from '../skeleton_list';
import CancelBill from './cancel_bill';
import RefusedBill from './refused_bill';
import ReturnGoods from './return_goods';

/** What can still be done with a bill. Returns and cancelling move stock and money, so they need the internet. */
function Actions({ order }: { order: Order }) {
  const online = useOutboxStore((state) => state.online);
  const mayReturn = useCan('orders:return');
  const mayCancel = useCan('orders:cancel');
  const stands = order.status !== 'cancelled' && !order.pendingSync;
  const canReturn = mayReturn && stands && order.items.some((item) => leftToReturn(item) > 0);
  const canCancel = mayCancel && stands && !order.returns?.length && order.dayKey === dayKey();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" icon={Receipt} onClick={() => void printSlip(order)}>
          Print receipt
        </Button>
        {online && canReturn && <ReturnGoods order={order} />}
        {online && canCancel && <CancelBill order={order} />}
      </div>
      {!online && (canReturn || canCancel) && <p className="text-sm text-muted">Returns and cancelling need the internet.</p>}
    </div>
  );
}

/** A bill waiting on this device is shown as it is; a saved one is asked for, with its history. */
export default function BillBody({ id, known }: { id: string; known?: Order }) {
  const waiting = known?.pendingSync;
  const { data, error, get } = useGet<Order>(`/orders/${id}`, { active: waiting });
  const order = waiting ? known : (data ?? known);
  if (!order) return error ? <LoadFailed what="the bill" onRetry={() => get()} /> : <SkeletonList rows={4} variant="lines" />;
  return (
    <div className="flex flex-col gap-5">
      {waiting && <RefusedBill order={order} />}
      <Actions order={order} />
      <OrderView order={order} />
    </div>
  );
}
