import type Totals from '../types/totals';
import formatRs from '../utils/format_rs';

interface TotalsListProps {
  totals: Totals;
  taxRate: number;
  deliveryFee: number;
}

export default function TotalsList({ totals, taxRate, deliveryFee }: TotalsListProps) {
  const rows = [
    ['Subtotal', formatRs(totals.subtotal)],
    ...(totals.discount ? [['Discount', `− ${formatRs(totals.discount)}`]] : []),
    ...(taxRate ? [[`Tax (${taxRate}%)`, formatRs(totals.tax)]] : []),
    ...(deliveryFee ? [['Delivery', formatRs(deliveryFee)]] : []),
  ];

  return (
    <dl className="grid grid-cols-2 gap-y-1.5 text-sm text-muted">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt>{label}</dt>
          <dd className="text-end whitespace-nowrap tabular-nums text-body">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
