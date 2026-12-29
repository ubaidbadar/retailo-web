import type Order from '../types/order';

/**
 * Whether a bill fits what was typed: its number, the start of the customer's name, part of their phone (a local 0300…
 * finds +92300…) or a product on it. Like the server's search of GET /orders/history.
 */
export default function orderMatches(order: Order, search: string) {
  const q = search.trim().toLowerCase().replace(/^#/, '');
  if (!q) return true;
  const digits = q.replace(/\D/g, '').replace(/^0/, '');
  return (
    String(order.dailyToken).toLowerCase() === q ||
    Boolean(order.customer?.name.toLowerCase().startsWith(q)) ||
    (digits.length >= 4 && Boolean(order.customer?.phone?.includes(digits))) ||
    order.items.some((item) => item.name.toLowerCase().includes(q))
  );
}
