import type Order from '../types/order';
import api from '../config/api';
import getCache from '../store/get_cache';
import useOutboxStore from '../store/outbox_store';
import belongsToCurrentWorkplace from './belongs_to_current_workplace';
import getAxiosMessage from './get_axios_message';
import refreshMenu from './refresh_menu';
import toast from './toast';

let running = false;

/** Puts the server's copy of a bill in the list, in place of its offline copy (or its older copy). */
const putOrder = (cacheKey: string, offlineId: string, order: Order) =>
  getCache.update<Order[]>(cacheKey, (list) =>
    list && (list.some((item) => item._id === offlineId || item._id === order._id)
      ? list.map((item) => (item._id === offlineId || item._id === order._id ? order : item))
      : [...list, order])
  );

/**
 * Sends the outbox, oldest bill first, one at a time. Stops at the first one that cannot reach the server (still
 * offline, or signed out) and tries again later. A bill the server refuses is kept for a person to
 * decide on, never thrown away, and the ones after it still go. Safe to call often: a second call while one runs does nothing.
 */
export default async function syncOutbox() {
  if (running) return;
  running = true;
  try {
    for (;;) {
      const { items } = useOutboxStore.getState();
      // Different restaurant/branch/account queues share the device; one must
      // never block or leak another's changes.
      // A refused bill stays for someone to look at (bill_drawer/refused_bill); the bills after it do not wait for it.
      const item = items.find((entry) => belongsToCurrentWorkplace(entry) && !entry.syncIssue);
      if (!item) break;
      // Keep this response attached to the original workplace even if the user
      // switches restaurant/branch while the HTTP request is in flight.
      const orderCacheKey = getCache.keyOf('/orders');
      try {
        const { data } = await api.request<Order>({ method: item.method, url: item.url, data: item.body });
        useOutboxStore.getState().done(item.id, data._id);
        useOutboxStore.getState().setOnline(true);
        putOrder(orderCacheKey, item.id, data);
        refreshMenu();
        if (belongsToCurrentWorkplace(item)) toast.success(`${item.label} is saved as bill #${data.dailyToken}`);
      } catch (err) {
        const status = (err as { response?: { status: number } }).response?.status;
        if (!status) {
          useOutboxStore.getState().setOnline(false);
          break;
        }
        // Temporary backend failures, rate limits and authentication changes
        // do not mean the order is invalid. Preserve it for a later retry.
        if (status === 408 || status === 425 || status === 429 || status >= 500) {
          useOutboxStore.getState().setOnline(false);
          break;
        }
        if (status === 401 || status === 403) break;
        // Even a definitive validation error needs human review: do NOT lose
        // a bill just because a product was removed while this device was offline.
        const message = getAxiosMessage(err);
        useOutboxStore.getState().replace(item.id, { syncIssue: message });
        toast.error(`${item.label} needs review: ${message}`);
      }
    }
  } finally {
    running = false;
  }
}
