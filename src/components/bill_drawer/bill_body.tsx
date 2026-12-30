import useGet from '../../hooks/useGet';
import useReceiptShortcut from '../../hooks/useReceiptShortcut';
import type Order from '../../types/order';
import printSlip from '../../utils/print_slip';
import LoadFailed from '../load_failed';
import OrderDetails from '../order_details';
import SkeletonList from '../skeleton_list';
import BillMenu from './bill_menu';
import RefusedBill from './refused_bill';

function Bill({ order }: { order: Order }) {
  useReceiptShortcut(() => void printSlip(order));
  return (
    <div className="flex flex-col gap-5">
      <BillMenu order={order} />
      {order.pendingSync && <RefusedBill order={order} />}
      <OrderDetails order={order} />
    </div>
  );
}

/** A bill waiting on this device is shown as it is; a saved one is asked for, with its history. */
export default function BillBody({ id, known }: { id: string; known?: Order }) {
  const waiting = known?.pendingSync;
  const { data, error, get } = useGet<Order>(`/orders/${id}`, { active: waiting });
  const order = waiting ? known : (data ?? known);
  if (!order) return error ? <LoadFailed what="the bill" onRetry={() => get()} /> : <SkeletonList rows={4} variant="lines" />;
  return <Bill order={order} />;
}
