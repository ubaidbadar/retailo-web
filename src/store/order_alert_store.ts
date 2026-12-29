import type OrderAlertState from '../types/order_alert_state';
import createStore from './create_store';

const MUTED_KEY = 'store-sound-off';

const readMuted = () => {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
};

/** The state of the WhatsApp inbox, and whether this browser chimes for new messages (kept per browser). */
const useOrderAlertStore = createStore<OrderAlertState>((set, get) => ({
  muted: readMuted(),
  whatsappInbox: { status: 'checking', lastSyncedAt: null, unreadCount: 0 },
  setWhatsAppInbox: (patch) => set({ whatsappInbox: { ...get().whatsappInbox, ...patch } }),
  setMuted: (muted) => {
    try {
      localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
    } catch {
      // Private mode: it holds until the page reloads.
    }
    set({ muted });
  },
}));

export default useOrderAlertStore;
