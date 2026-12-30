import { ClipboardList } from 'lucide-react';
import { useSearchParams } from 'react-router';
import BillRow from '../../../components/bill_row';
import EmptyState from '../../../components/empty_state';
import LoadFailed from '../../../components/load_failed';
import SkeletonList from '../../../components/skeleton_list';
import type { BillFilter } from '../../../constants/bill_filters';
import useGet from '../../../hooks/useGet';
import type OrderHistoryAnswer from '../../../types/order_history';
import withParam from '../../../utils/with_param';
import BillChips from '../bill_chips';
import SalesLine from '../sales_line';
import LoadMore from './load_more';

interface OrderHistoryProps {
  /** YYYY-MM-DD, both days included. */
  from: string;
  to: string;
  q: string;
  show: BillFilter;
}

const asked: Record<BillFilter, Record<string, string>> = { all: {}, paid: { payment: 'paid' }, khata: { payment: 'khata' }, returned: { returned: '1' }, cancelled: { status: 'cancelled' } };

/** Bills of other days: their numbers first, then the bills 50 at a time, the latest first. */
export default function OrderHistory({ from, to, q, show }: OrderHistoryProps) {
  const [, setParams] = useSearchParams();
  const params = { from, to, q: q || undefined, ...asked[show] };
  const { data, loading, get, update } = useGet<OrderHistoryAnswer>('/orders/history', { params });

  if (loading) return <SkeletonList rows={8} />;
  if (!data?.summary) return <LoadFailed what="the bills" onRetry={() => get()} />;

  const { summary } = data;
  const cancelled = summary.byStatus.cancelled ?? 0;
  const counts: Record<BillFilter, number> = { all: summary.count, paid: summary.byPayment.paid ?? 0, khata: summary.byPayment.khata ?? 0, returned: summary.returned, cancelled };

  return (
    <div className="flex flex-col gap-4">
      <SalesLine sales={summary.sales} bills={summary.count - cancelled} />
      <BillChips counts={counts} value={show} onChange={(value) => setParams((prev) => withParam(prev, 'show', value, 'all'), { replace: true })} />
      {data.orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No bills found" text={summary.count ? 'Try another tab or search.' : 'Pick other days to see their bills.'} />
      ) : (
        <ul aria-label="Bills" className="divide-y divide-border overflow-hidden rounded-card bg-surface shadow-card">
          {data.orders.map((order) => (
            <li key={order._id}>
              <BillRow bill={order} showDay={from !== to} />
            </li>
          ))}
        </ul>
      )}
      {data.next && <LoadMore params={params} next={data.next} onLoaded={(page) => update((current) => current && { ...current, orders: [...current.orders, ...page.orders], next: page.next })} />}
    </div>
  );
}
