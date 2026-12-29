import { roundQty } from '@shared/quantity';

const number = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 3 });

/** "12 pc", "2.5 ft". Without a unit just the number. */
const formatQty = (qty: number, unit?: string) => [number.format(roundQty(qty)), unit].filter(Boolean).join(' ');

export default formatQty;
