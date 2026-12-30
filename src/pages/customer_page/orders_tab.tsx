import { ClipboardList } from 'lucide-react';
import EmptyState from '../../components/empty_state';
import SkeletonList from '../../components/skeleton_list';
import useGet from '../../hooks/useGet';
import type Order from '../../types/order';
import BillRow from '../../components/bill_row';

interface OrdersTabProps {
  customerId: string;
}

/** A customer's past orders, newest first. */
export default function OrdersTab({ customerId }: OrdersTabProps) {
  const { data: orders = [], loading } = useGet<Order[]>('/orders', { params: { customerId } });
  if (loading) return <SkeletonList rows={4} />;
  if (orders.length === 0) return <EmptyState icon={ClipboardList} title="No bills yet" text="Bills for this customer will show here." />;
  return (
    <ul aria-label="Bills" className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-card">
      {orders.map((order) => (
        <li key={order._id}>
          <BillRow bill={{ ...order, itemCount: order.items.length }} known={order} showDay />
        </li>
      ))}
    </ul>
  );
}
