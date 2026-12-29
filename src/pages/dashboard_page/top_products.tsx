import type DashboardAnswer from '../../types/dashboard_answer';
import formatQty from '../../utils/format_qty';
import formatRs from '../../utils/format_rs';

/** What brought in most on the picked days. */
export default function TopProducts({ top }: { top: DashboardAnswer['top'] }) {
  return (
    <section className="rounded-card bg-surface p-4 shadow-card sm:p-5">
      <h2 className="mb-1 text-heading text-ink">Sold most</h2>
      {!top.length && <p className="py-2 text-sm text-muted">Nothing sold on these days yet.</p>}
      <ol className="divide-y divide-border">
        {top.map((item) => (
          <li key={`${item.itemId}-${item.sizeName ?? ''}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-medium text-ink"><bdi>{item.name}</bdi></span>
              <span className="block truncate text-muted">{[item.sizeName, formatQty(item.qty, item.unit)].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-ink">{formatRs(item.sales)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
