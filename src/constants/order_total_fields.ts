/** The New sale fields the totals depend on: watch only these, so typing an address recalculates nothing. */
const ORDER_TOTAL_FIELDS = ['items', 'type', 'paymentMethod', 'discount', 'deliveryFee'] as const;

export default ORDER_TOTAL_FIELDS;
