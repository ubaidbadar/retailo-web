import formatRs from '../../utils/format_rs';

interface NumberListProps {
  title: string;
  /** `strong` is the line the others lead to; `apart` is under a line because it is not one of them. */
  rows: { label: string; amount: number; minus?: boolean; strong?: boolean; apart?: boolean }[];
  note?: string;
}

/** A card of labelled amounts, one per line. */
export default function NumberList({ title, rows, note }: NumberListProps) {
  return (
    <section className="rounded-card bg-surface p-4 shadow-card sm:p-5">
      <h2 className="mb-3 text-heading text-ink">{title}</h2>
      <dl className="flex flex-col gap-2.5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className={`flex justify-between gap-4 ${row.strong ? 'border-t border-border pt-2.5 text-base font-semibold text-ink' : `text-body ${row.apart ? 'border-t border-border pt-2.5' : ''}`}`}>
            <dt>{row.label}</dt>
            <dd className={`whitespace-nowrap tabular-nums ${row.strong ? '' : 'font-medium text-ink'}`}>{row.minus && row.amount ? '− ' : ''}{formatRs(row.amount)}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-3 rounded-control bg-warning-50 px-3 py-2 text-sm text-warning-800">{note}</p>}
    </section>
  );
}
