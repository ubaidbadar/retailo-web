import formatRs from '../../utils/format_rs';

/** What the bills shown come to, without the cancelled and the returned. */
export default function SalesLine({ sales, bills }: { sales: number; bills: number }) {
  return (
    <p className="text-sm text-muted">
      <span className="text-base font-semibold tabular-nums text-ink">{formatRs(sales)}</span> sold on {bills === 1 ? '1 bill' : `${bills} bills`}
    </p>
  );
}
