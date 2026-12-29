import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import type Me from '@shared/me';
import api from '../../config/api';
import apiOrigin from '../../constants/api_origin';
import useAuthStore from '../../store/auth_store';
import getCache from '../../store/get_cache';
import useOrderAlertStore from '../../store/order_alert_store';
import type Order from '../../types/order';
import currentAddress from '../../utils/current_address';
import dayKey from '../../utils/day_key';
import flashTitle from '../../utils/flash_title';
import playChime from '../../utils/play_chime';
import toast from '../../utils/toast';
import upsertById from '../../utils/upsert_by_id';
import refreshMenu from '../../utils/refresh_menu';

/**
 * The server's live stream, open on every page: bills made or changed on any device. Each one updates the saved list of
 * bills and asks for the stock that changed, so two counters see the same shelf. WhatsApp messages are asked for as well.
 */
export default function LiveUpdates() {
  const navigate = useNavigate();

  useEffect(() => {
    const ordersKey = getCache.keyOf('/orders');
    const inboxKey = getCache.keyOf('/whatsapp/conversations');

    const handleOrder = (event: MessageEvent<string>) => {
      const order = JSON.parse(event.data) as Order;
      // A bill sold or goods returned on any device change the stock here too.
      refreshMenu();
      // Only today's bills belong in the list; a change to an older one (goods returned on it) does not.
      if (order.dayKey !== dayKey()) return;
      const before = (getCache.get(ordersKey) as Order[] | undefined)?.find((item) => item._id === order._id);
      if (before?.updatedAt && order.updatedAt && before.updatedAt > order.updatedAt) return;
      getCache.update<Order[]>(ordersKey, (list) => (list ? upsertById(list, order) : list));
    };

    // Loads again what came in while the stream was closed (and today's bills, if they could not load without internet). Once
    // they are here, only the bills changed since its latest change (10 s before, for writes saved late).
    let active = true;
    let reading = false;
    const reload = (reopened: boolean) => {
      if (!active || reading || !navigator.onLine) return;
      if (reopened) refreshMenu();
      reading = true;
      const board = getCache.get(ordersKey) as Order[] | undefined;
      const latest = board?.every((order) => order.dayKey === dayKey()) ? board.reduce((max, order) => (order.updatedAt && order.updatedAt > max ? order.updatedAt : max), '') : '';
      if (latest) {
        const since = new Date(Date.parse(latest) - 10_000).toISOString();
        api.get<Order[]>('/orders', { params: { since } }).then((res) => {
          if (!active) return;
          getCache.update<Order[]>(ordersKey, list => res.data.reduce((current, order) => {
            const existing = current.find(item => item._id === order._id);
            return existing?.updatedAt && order.updatedAt && existing.updatedAt > order.updatedAt ? current : upsertById(current, order);
          }, list ?? []));
        }, () => {}).finally(() => { reading = false; });
      } else {
        api.get('/orders').then((res) => { if (active) getCache.set(ordersKey, res.data); }, () => {}).finally(() => { reading = false; });
      }
      if (reopened) api.get<Me>('/me').then(({ data }) => {
        if (active && data.workplace && getCache.keyOf('/orders') === ordersKey) useAuthStore.getState().setWorkplace({ settings: data.workplace.settings, permissions: data.workplace.permissions });
      }, () => {});
    };

    // The browser reopens the stream by itself when the server ends it (every few minutes), but gives up for good when
    // the connection is lost (no internet). Then it is opened again: a few seconds later, and at once when the internet
    // is back. Each reopening loads what was missed.
    let source: EventSource | undefined;
    let retry = 0;
    let opened = false;
    const connect = () => {
      source?.close();
      source = new EventSource(`${apiOrigin}/api/v1/orders/stream`, { withCredentials: true });
      source.addEventListener('order.created', handleOrder);
      source.addEventListener('order.updated', handleOrder);
      source.onopen = () => {
        if (opened || !getCache.get(ordersKey)) reload(opened);
        opened = true;
      };
      source.onerror = () => {
        if (source?.readyState !== EventSource.CLOSED) return;
        window.clearTimeout(retry);
        retry = window.setTimeout(connect, 5_000);
      };
    };
    const reconnect = () => {
      if (source?.readyState !== EventSource.OPEN) {
        window.clearTimeout(retry);
        connect();
      }
    };

    // WhatsApp messages arrive through Meta webhooks, not the orders stream.
    // Keep the shared inbox cache fresh on every page and show a gentle alert
    // while the app is focused. The service worker handles background push.
    type InboxRow = {
      phoneNumberId: string; phone: string; lastInboundAt?: string | null; unread?: boolean;
    };
    let inboxReady = false;
    let inboxReading = false;
    let lastInbound = new Map<string, string>();
    const syncInbox = async () => {
      if (document.visibilityState !== 'visible') {
        useOrderAlertStore.getState().setWhatsAppInbox({ status: 'paused' });
        return;
      }
      if (!navigator.onLine) {
        useOrderAlertStore.getState().setWhatsAppInbox({ status: 'offline' });
        return;
      }
      if (inboxReading) return;
      inboxReading = true;
      try {
        const { data } = await api.get<InboxRow[]>('/whatsapp/conversations');
        if (inboxReady && currentAddress().pathname !== '/whatsapp') {
          const hasNewMessage = data.some(thread => {
            const last = thread.lastInboundAt || '';
            const previous = lastInbound.get(`${thread.phoneNumberId}:${thread.phone}`);
            return Boolean(last && (previous === undefined || last > previous));
          });
          if (hasNewMessage) {
            const heard = useOrderAlertStore.getState().muted || playChime();
            flashTitle();
            toast.info('New WhatsApp message', heard
              ? { label: 'Open inbox', onClick: () => navigate('/whatsapp') }
              : { label: 'Turn on sound', onClick: () => playChime() });
          }
        }
        inboxReady = true;
        lastInbound = new Map(data.map(thread => [
          `${thread.phoneNumberId}:${thread.phone}`, thread.lastInboundAt || '',
        ]));
        getCache.set(inboxKey, data);
        useOrderAlertStore.getState().setWhatsAppInbox({
          status: 'live', lastSyncedAt: Date.now(), unreadCount: data.filter(thread => thread.unread).length,
        });
      } catch {
        useOrderAlertStore.getState().setWhatsAppInbox({ status: 'offline' });
        // A temporary network failure must not disrupt the order stream.
      } finally {
        inboxReading = false;
      }
    };
    const inboxTimer = window.setInterval(() => void syncInbox(), 15_000);
    const onlineInbox = () => { reconnect(); void syncInbox(); };
    const focusInbox = () => { reconnect(); reload(false); void syncInbox(); };
    const visibilityInbox = () => { if (document.visibilityState === 'visible') { reconnect(); reload(false); } void syncInbox(); };
    const offlineInbox = () => useOrderAlertStore.getState().setWhatsAppInbox({ status: 'offline' });
    void syncInbox();
    connect();
    // Reconcile missed events even if a proxy leaves an apparently open stream.
    const recovery = window.setInterval(() => { if (document.visibilityState === 'visible') reload(false); }, 15_000);
    window.addEventListener('online', onlineInbox);
    window.addEventListener('offline', offlineInbox);
    window.addEventListener('focus', focusInbox);
    document.addEventListener('visibilitychange', visibilityInbox);
    return () => {
      active = false;
      window.clearInterval(recovery);
      window.clearTimeout(retry);
      window.clearInterval(inboxTimer);
      window.removeEventListener('online', onlineInbox);
      window.removeEventListener('offline', offlineInbox);
      window.removeEventListener('focus', focusInbox);
      document.removeEventListener('visibilitychange', visibilityInbox);
      source?.close();
    };
  }, [navigate]);

  return null;
}
