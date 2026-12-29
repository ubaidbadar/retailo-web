import getCache from '../store/get_cache';
import type Order from '../types/order';
import refreshMenu from './refresh_menu';

/** After goods came back on a bill or it was cancelled: the bill everywhere it is shown, and everything its money touched. */
export default function billChanged(order: Order) {
  getCache.update<Order[]>(getCache.keyOf('/orders'), (list) => list?.map((item) => (item._id === order._id ? { ...order, entries: undefined } : item)));
  getCache.forget('/orders/history', `/orders/${order._id}`, '/dashboard', '/cash', '/customers');
  refreshMenu(0);
}
