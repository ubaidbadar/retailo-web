import { roundQty } from '@shared/quantity';
import type CartItem from '../types/cart_item';

/** The same product and size adds to its line, keeping a price already changed there; anything else is a new line. */
export default function addToCart(items: CartItem[], item: CartItem): CartItem[] {
  return items.some((line) => line.key === item.key)
    ? items.map((line) => (line.key === item.key ? { ...line, qty: roundQty(line.qty + item.qty) } : line))
    : [...items, item];
}
