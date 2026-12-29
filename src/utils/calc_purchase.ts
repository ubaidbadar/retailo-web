import lineTotal from '@shared/quantity';
import parseAmount from './parse_amount';
import parseRate from './parse_rate';

/** What a purchase comes to, from the typed fields or the checked ones; the same way the server works it out. */
export default function calcPurchase(items: { qty: unknown; cost: unknown }[], discount: unknown, extra: unknown) {
  const subtotal = items.reduce((sum, item) => sum + lineTotal({ qty: Number(item.qty) || 0, price: parseRate(item.cost) }), 0);
  const off = Math.min(parseAmount(discount), subtotal);
  return { subtotal, discount: off, total: subtotal - off + parseAmount(extra) };
}
