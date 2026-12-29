/** The tabs above the bills, kept in the address as `show`. */
const BILL_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'khata', label: 'Khata' },
  { value: 'returned', label: 'Returned' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export type BillFilter = (typeof BILL_FILTERS)[number]['value'];

export default BILL_FILTERS;
