import BILL_FILTERS, { type BillFilter } from '../../constants/bill_filters';
import Chips from '../../ui/chips';

interface BillChipsProps {
  counts: Record<BillFilter, number>;
  value: BillFilter;
  onChange: (value: BillFilter) => void;
}

/** Paid, khata, returned, cancelled: only the ones that have bills. With one kind there is nothing to pick. */
export default function BillChips({ counts, value, onChange }: BillChipsProps) {
  const options = BILL_FILTERS.filter((tab) => tab.value === 'all' || tab.value === value || counts[tab.value] > 0).map((tab) => ({ ...tab, count: counts[tab.value] }));
  if (options.length < 3) return null;
  return <Chips name="show" label="Bills" options={options} value={value} onChange={onChange} />;
}
