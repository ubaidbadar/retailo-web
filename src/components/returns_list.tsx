import PAYMENT_LABELS from '../constants/payment_labels';
import type OrderReturn from '../types/order_return';
import formatDate from '../utils/format_date';
import formatQty from '../utils/format_qty';
import formatRs from '../utils/format_rs';

/** What came back on a bill, one card per return. */
export default function ReturnsList({ returns }: { returns?: OrderReturn[] }) {
  if (!returns?.length) return null;
  return (
    <ul aria-label="Returns" className="flex flex-col gap-2">
      {returns.map((back) => (
        <li key={back._id} className="rounded-control bg-warning-50 px-3 py-2 text-sm text-warning-800">
          <p className="flex justify-between gap-3 font-semibold">
            <span>Returned {formatDate(back.at)}</span>
            <span className="whitespace-nowrap tabular-nums">− {formatRs(back.amount)}</span>
          </p>
          <p dir="auto">{back.items.map((item) => `${formatQty(item.qty)} × ${[item.name, item.sizeName].filter(Boolean).join(', ')}`).join(' · ')}</p>
          <p>
            {back.method === 'khata' ? 'Taken off khata' : `Given back · ${PAYMENT_LABELS[back.method]}`}
            {!back.restocked && ' · damaged, not back in stock'}
          </p>
          {back.note && <p dir="auto" className="italic">“{back.note}”</p>}
        </li>
      ))}
    </ul>
  );
}
