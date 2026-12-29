import type Order from '../types/order';
import useOutboxStore from '../store/outbox_store';
import belongsToCurrentWorkplace from './belongs_to_current_workplace';

/** Bills as the server last sent them, with the ones still waiting in this device's outbox on top. */
export default function withOutbox(orders: Order[]): Order[] {
  const { items, savedIds } = useOutboxStore.getState();
  const waiting = items
    .filter((item) => belongsToCurrentWorkplace(item) && item.preview)
    .filter((item) => !orders.some((order) => order._id === item.id || order._id === savedIds[item.id] || order.clientId === item.id))
    .map((item) => item.preview as Order);
  return waiting.length ? [...waiting.reverse(), ...orders] : orders;
}
