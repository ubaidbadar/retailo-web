import { ClipboardList } from 'lucide-react';
import { useSearchParams } from 'react-router';
import BillRow from '../../components/bill_row';
import EmptyState from '../../components/empty_state';
import LoadFailed from '../../components/load_failed';
import SkeletonList from '../../components/skeleton_list';
import BILL_FILTERS, { type BillFilter } from '../../constants/bill_filters';
import useGet from '../../hooks/useGet';
import useOutboxStore from '../../store/outbox_store';
import type Order from '../../types/order';
import Chips from '../../ui/chips';
import formatRs from '../../utils/format_rs';
import orderMatches from '../../utils/order_matches';
import withOutbox from '../../utils/with_outbox';
import withParam from '../../utils/with_param';

const fits = (order: Order, show: BillFilter) =>
  show === 'all' ||
  (show === 'cancelled' ? order.status === 'cancelled' : show === 'returned' ? Boolean(order.returnedTotal) : order.status !== 'cancelled' && order.paymentStatus === show);

/** Today's bills, kept live by the app's stream, with the ones made offline on this device on top. */
export default function TodayBills() {
  const { data, loading, error, get } = useGet<Order[]>('/orders');
  // Read so the list follows the outbox; withOutbox reads the outbox itself.
  const waiting = useOutboxStore((state) => state.items);
  const [params, setParams] = useSearchParams();
  const show = (params.get('show') ?? 'all') as BillFilter;

  if (loading) return <SkeletonList rows={8} />;
  if (!data && !waiting.length && error) return <LoadFailed what="the bills" onRetry={() => get()} />;

  const all = (waiting.length ? withOutbox(data ?? []) : (data ?? [])).filter((order) => orderMatches(order, params.get('q') ?? ''));
  const shown = all.filter((order) => fits(order, show)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sales = all.reduce((sum, order) => sum + (order.status === 'cancelled' ? 0 : order.total - (order.returnedTotal ?? 0)), 0);
  const sold = all.filter((order) => order.status !== 'cancelled').length;
  const tabs = BILL_FILTERS.map((tab) => ({ ...tab, count: all.filter((order) => fits(order, tab.value)).length }));

  if (!all.length) return <EmptyState icon={ClipboardList} title={params.get('q') ? 'No matching bills' : 'No bills today yet'} text={params.get('q') ? 'Try another search, or pick more days in the filter.' : 'Bills you make show here.'} />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        <span className="font-semibold tabular-nums text-ink">{formatRs(sales)}</span> sold on {sold === 1 ? '1 bill' : `${sold} bills`}
      </p>
      <Chips name="show" label="Bills" options={tabs} value={show} onChange={(value) => setParams((prev) => withParam(prev, 'show', value, 'all'), { replace: true })} />
      {shown.length ? (
        <ul aria-label="Bills" className="flex flex-col gap-2">
          {shown.map((order) => (
            <li key={order.clientId ?? order._id}>
              <BillRow bill={{ ...order, itemCount: order.items.length }} known={order} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-dashed border-border-strong px-3 py-8 text-center text-sm text-muted">No bills here</p>
      )}
    </div>
  );
}
