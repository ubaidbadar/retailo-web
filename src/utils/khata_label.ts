import PAYMENT_LABELS from '../constants/payment_labels';
import type KhataEntry from '../types/khata_entry';

/** What a khata line was, in words: "Bill #12", "Payment · JazzCash", "Payment taken back". */
export default function khataLabel(entry: KhataEntry) {
  const order = entry.orderToken ? `Bill #${entry.orderToken}` : 'A bill';
  const labels: Record<KhataEntry['type'], string> = {
    order,
    adjustment: `${order} changed`,
    payment: entry.method ? `Payment · ${PAYMENT_LABELS[entry.method]}` : 'Payment',
    return: entry.orderToken ? `Returned from bill #${entry.orderToken}` : 'Goods returned',
    reversal: 'Payment taken back',
    opening: 'Opening balance',
    merge: 'From a merged record',
  };
  return [labels[entry.type], entry.note].filter(Boolean).join(' · ');
}
