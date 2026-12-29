import { Trash2 } from 'lucide-react';
import Can from '../../components/can';
import DaysFilter, { useDays } from '../../components/days_filter';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import SkeletonList from '../../components/skeleton_list';
import StatCard from '../../components/stat_card';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import useGet from '../../hooks/useGet';
import getCache from '../../store/get_cache';
import type CashBook from '../../types/cash_book';
import AlertModal from '../../ui/alert_modal/modal';
import IconButton from '../../ui/icon_button';
import dayKey from '../../utils/day_key';
import formatDate from '../../utils/format_date';
import formatDayRange from '../../utils/format_day_range';
import formatRs from '../../utils/format_rs';
import getAxiosMessage from '../../utils/get_axios_message';
import toast from '../../utils/toast';
import AddCashEntry from './add_cash_entry';

const ROWS: { key: 'bills' | 'khata' | 'putIn' | 'returns' | 'suppliers' | 'expenses' | 'takenOut'; label: string; out?: boolean }[] = [
  { key: 'bills', label: 'Bills' },
  { key: 'khata', label: 'Khata received' },
  { key: 'putIn', label: 'Cash put in' },
  { key: 'returns', label: 'Given back for returns', out: true },
  { key: 'suppliers', label: 'Paid to suppliers', out: true },
  { key: 'expenses', label: 'Expenses', out: true },
  { key: 'takenOut', label: 'Cash taken out', out: true },
];
const ENTRY_LABELS = { expense: 'Expense', in: 'Put in', out: 'Taken out' };

const changed = () => getCache.forget('/cash', '/dashboard');

/** What came in and went out on the picked days, and what the drawer should hold at the end, to compare with a count. */
export default function CashPage() {
  const { from, to } = useDays();
  const { data, loading, get } = useGet<CashBook>('/cash', { params: { from, to } });

  return (
    <>
      <PageHeader title="Cash book" subtitle={formatDayRange(from, to)}>
        <DaysFilter title="Show cash book of" submitLabel="Show" />
        <Can permission="cash:manage">
          <AddCashEntry onSaved={changed} />
        </Can>
      </PageHeader>
      {loading ? <SkeletonList rows={6} /> : !data ? <LoadFailed what="the cash book" onRetry={() => get()} /> : <Book key={`${from}_${to}`} book={data} />}
    </>
  );
}

function Book({ book }: { book: CashBook }) {
  const used = PAYMENT_METHODS.filter((method) => method === 'cash' || ROWS.some((row) => book[row.key][method]));
  const other = used.filter((method) => method !== 'cash').reduce((sum, method) => sum + book.net[method], 0);
  const remove = (id: string) =>
    api
      .delete(`/cash/${id}`)
      .then(changed)
      .catch((err) => toast.error(getAxiosMessage(err)));

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Cash drawer" className="grid grid-cols-2 gap-px overflow-hidden rounded-card bg-border shadow-card lg:grid-cols-4">
        <StatCard label="Drawer should hold" value={formatRs(book.drawer.closing)} hint={book.drawer.closing < 0 ? 'Add the cash that was in the drawer: Add entry › Cash put in' : 'At the end of these days'} />
        <StatCard label="Was in it before" value={formatRs(book.drawer.opening)} />
        <StatCard label="Cash in and out" value={formatRs(book.net.cash)} />
        <StatCard label="Card, wallets and bank" value={formatRs(other)} />
      </section>

      <section className="overflow-x-auto rounded-card bg-surface p-4 shadow-card sm:p-5">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="py-2 text-start font-medium">In and out</th>
              {used.map((method) => <th key={method} scope="col" className="py-2 ps-3 text-end font-medium whitespace-nowrap">{PAYMENT_LABELS[method]}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.filter((row) => used.some((method) => book[row.key][method])).map((row) => (
              <tr key={row.key} className="border-b border-border">
                <th scope="row" className="py-2.5 text-start font-medium text-ink">{row.label}</th>
                {used.map((method) => {
                  const amount = book[row.key][method] ?? 0;
                  return <td key={method} className={`py-2.5 ps-3 text-end tabular-nums whitespace-nowrap ${row.out ? 'text-danger-700' : 'text-body'}`}>{amount ? `${row.out ? '− ' : ''}${formatRs(amount)}` : '–'}</td>;
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-2.5 text-start font-semibold text-ink">Left over</th>
              {used.map((method) => <td key={method} className="py-2.5 ps-3 text-end font-semibold tabular-nums whitespace-nowrap text-ink">{formatRs(book.net[method])}</td>)}
            </tr>
          </tbody>
        </table>
      </section>

      <section className="rounded-card bg-surface p-4 shadow-card sm:p-5">
        <h2 className="text-heading text-ink">Entries</h2>
        {!book.entries.length && <p className="pt-2 text-sm text-muted">No expenses or other cash entries on these days.</p>}
        <ul className="divide-y divide-border">
          {book.entries.map((entry) => (
            <li key={entry._id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block font-medium text-ink">{entry.note}</span>
                <span className="block text-muted">{[ENTRY_LABELS[entry.type], PAYMENT_LABELS[entry.method], formatDate(entry.createdAt), entry.by?.name].filter(Boolean).join(' · ')}</span>
              </span>
              <span className={`shrink-0 font-semibold tabular-nums ${entry.type === 'in' ? 'text-success-700' : 'text-danger-700'}`}>{entry.type === 'in' ? '+' : '−'}{formatRs(entry.amount)}</span>
              {entry.dayKey === dayKey() && (
                <Can permission="cash:manage">
                  <AlertModal
                    title="Remove this entry?"
                    description={`${entry.note}, ${formatRs(entry.amount)}. The activity log keeps a record of it.`}
                    confirmText="Remove"
                    cancelText="Keep it"
                    onConfirm={() => remove(entry._id)}
                    component={({ open }) => <IconButton icon={Trash2} aria-label={`Remove ${entry.note}`} onClick={open} />}
                  />
                </Can>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
