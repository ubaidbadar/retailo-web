interface SkippedRowsProps {
  rows: { row?: number; name?: string; reason: string }[];
  className?: string;
}

/** Each row of a file that is not imported, with why, so the file can be fixed. */
export default function SkippedRows({ rows, className = '' }: SkippedRowsProps) {
  return (
    <ul className={`max-h-80 divide-y divide-border overflow-y-auto rounded-control border border-border text-sm ${className}`}>
      {rows.map(({ row, name, reason }, index) => (
        <li key={index} className="flex gap-3 px-3 py-2">
          {row !== undefined && <span className="w-16 shrink-0 tabular-nums text-muted">Row {row}</span>}
          <span className="min-w-0 text-body">{name ? `${name}: ${reason}` : reason}</span>
        </li>
      ))}
    </ul>
  );
}
