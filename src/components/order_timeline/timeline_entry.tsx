import CANCEL_REASON_LABELS from '../../constants/cancel_reason_labels';
import PAYMENT_LABELS from '../../constants/payment_labels';
import type AuditEntry from '../../types/audit_entry';
import type CancelReason from '../../types/cancel_reason';
import type PaymentMethod from '../../types/payment_method';
import formatRs from '../../utils/format_rs';
import TimelineRow from './timeline_row';

interface TimelineEntryProps {
  entry: AuditEntry;
  orderAt: string;
}

/** One thing that happened to a bill after it was made: goods came back, or it was cancelled. */
export default function TimelineEntry({ entry, orderAt }: TimelineEntryProps) {
  const after = entry.changes?.after ?? {};
  const row = { by: entry.actor, at: entry.at, orderAt };

  switch (entry.action) {
    case 'order.returned':
      return (
        <TimelineRow tone="info" title="Goods returned" {...row}>
          {formatRs(Number(after.amount))}
          {after.method === 'khata' ? ' off khata' : ` given back · ${PAYMENT_LABELS[after.method as PaymentMethod] ?? ''}`}
        </TimelineRow>
      );
    case 'order.cancelled': {
      const why = [after.reason && after.reason !== 'other' && CANCEL_REASON_LABELS[after.reason as CancelReason], after.note].filter(Boolean).join(' · ');
      return (
        <TimelineRow tone="danger" title="Cancelled" {...row}>
          {why || undefined}
        </TimelineRow>
      );
    }
    default:
      return null;
  }
}
