import lineTotal from '@shared/quantity';
import type Order from '../types/order';
import leftToReturn from './left_to_return';

/** What the server will give back for these quantities: their share of what was charged, so a discount is shared too. */
export default function returnValue(order: Order, quantities: number[]) {
  const goods = order.total - order.deliveryFee;
  const left = goods - (order.returnedTotal ?? 0);
  if (order.items.every((item, index) => (quantities[index] ?? 0) >= leftToReturn(item))) return left;
  const value = order.items.reduce((sum, item, index) => sum + lineTotal({ price: item.price, qty: quantities[index] ?? 0 }), 0);
  return Math.min(left, order.subtotal ? Math.round((goods * value) / order.subtotal) : 0);
}
