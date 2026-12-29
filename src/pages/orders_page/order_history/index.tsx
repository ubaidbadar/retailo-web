import { ClipboardList } from 'lucide-react';
import { useSearchParams } from 'react-router';
import BillRow from '../../../components/bill_row';
import EmptyState from '../../../components/empty_state';
import LoadFailed from '../../../components/load_failed';
import SkeletonList from '../../../components/skeleton_list';
import BILL_FILTERS, { type BillFilter } from '../../../constants/bill_filters';
import useGet from '../../../hooks/useGet';
import type OrderHistoryAnswer from '../../../types/order_history';
import Chips from '../../../ui/chips';
import formatRs from '../../../utils/format_rs';
import withParam from '../../../utils/with_param';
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
  const standing = summary.count - cancelled;

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Numbers" className="rounded-card bg-surface px-4 py-3 shadow-card sm:px-5">
        <p className="text-sm text-muted">Sales <span className="text-xs">(without cancelled and returned)</span></p>
        <p className="text-metric text-ink tabular-nums">{formatRs(summary.sales)}</p>
        <p className="mt-2 border-t border-border pt-2 text-sm text-muted tabular-nums">
          <span className="font-semibold text-ink">{standing}</span> {standing === 1 ? 'bill' : 'bills'} · Average <span className="font-semibold text-ink">{formatRs(standing ? summary.sales / standing : 0)}</span>
        </p>
      </section>
      <Chips name="show" label="Bills" options={BILL_FILTERS.map((tab) => ({ ...tab, count: counts[tab.value] }))} value={show} onChange={(value) => setParams((prev) => withParam(prev, 'show', value, 'all'), { replace: true })} />
      {data.orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No bills found" text={summary.count ? 'Try another tab or search.' : 'Pick other days to see their bills.'} />
      ) : (
        <ul aria-label="Bills" className="flex flex-col gap-2">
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
