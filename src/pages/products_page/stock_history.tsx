import LoadFailed from '../../components/load_failed';
import SkeletonList from '../../components/skeleton_list';
import useGet from '../../hooks/useGet';
import type MenuItem from '../../types/menu_item';
import type StockMove from '../../types/stock_move';
import formatDate from '../../utils/format_date';
import formatQty from '../../utils/format_qty';
import formatTime from '../../utils/format_time';

const LABELS: Record<StockMove['type'], string> = {
  opening: 'Starting stock',
  sale: 'Sold',
  return: 'Came back',
  cancel: 'Bill cancelled',
  purchase: 'Bought',
  purchase_cancel: 'Purchase cancelled',
  count: 'Counted',
};

/** Every change of a product's stock, the latest first: why, who, how many, and what was left. */
export default function StockHistory({ product }: { product: MenuItem }) {
  const { data, loading, get } = useGet<StockMove[]>(`/menu/items/${product._id}/history`);
  if (loading) return <SkeletonList rows={5} variant="lines" />;
  if (!data) return <LoadFailed what="the stock history" onRetry={() => get()} />;
  if (!data.length) return <p className="text-sm text-muted">Nothing has moved yet.</p>;
  return (
    <ul className="divide-y divide-border">
      {data.map((move) => (
        <li key={move._id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
          <span className="min-w-0">
            <span className="block font-medium text-ink">{[LABELS[move.type], move.ref].filter(Boolean).join(' · ')}</span>
            <span className="block text-xs text-muted">{[move.sizeName, `${formatDate(move.createdAt)}, ${formatTime(move.createdAt)}`, move.by?.name, move.note].filter(Boolean).join(' · ')}</span>
          </span>
          <span className="shrink-0 text-end tabular-nums">
            <span className={`block font-semibold ${move.qty > 0 ? 'text-success-700' : 'text-ink'}`}>{move.qty > 0 ? '+' : '−'}{formatQty(Math.abs(move.qty))}</span>
            <span className="block text-xs text-muted">{formatQty(move.stockAfter)} left</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
