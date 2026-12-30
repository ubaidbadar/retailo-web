import type { FieldValues } from 'react-hook-form';
import useAuthStore from '../store/auth_store';
import type CartItem from '../types/cart_item';
import type Menu from '../types/menu';

/**
 * The bill being made, kept on this device until it is saved or cleared, so a refresh, a power cut or a look at another
 * page does not lose it. Each browser tab keeps its own (two tabs serve two customers), and says every few seconds that
 * it is still open; a bill whose tab is gone is picked up by the next one.
 */
interface Draft {
  at: number;
  values: FieldValues;
}

const PREFIX = 'store-bill-draft:';
/** How often an open bill says it is still open, and after how long without that its tab is taken to be gone. */
export const DRAFT_BEAT_MS = 2000;
const GONE_MS = 3 * DRAFT_BEAT_MS;

const makeId = () => Math.random().toString(36).slice(2, 10);

function tabId() {
  const saved = sessionStorage.getItem('store-tab');
  if (saved) return saved;
  const id = makeId();
  sessionStorage.setItem('store-tab', id);
  return id;
}

/** Drafts belong to one person in one store: a shared counter never shows one person's bill to the next. */
function scope() {
  const me = useAuthStore.getState().me;
  return me?.workplace ? `${PREFIX}${me.user.id}:${me.workplace.restaurant._id}:` : null;
}

const read = (key: string): Draft | null => {
  const draft = JSON.parse(localStorage.getItem(key) ?? 'null') as Draft | null;
  return draft?.values?.items?.length ? draft : null;
};

export function saveDraft(values: FieldValues) {
  try {
    const place = scope();
    if (!place) return;
    if (!values.items?.length) localStorage.removeItem(place + tabId());
    else localStorage.setItem(place + tabId(), JSON.stringify({ at: Date.now(), values } satisfies Draft));
  } catch {
    // Private mode or a full disk: the bill is only kept on screen.
  }
}

export const clearDraft = () => saveDraft({});

/** Products change while a bill waits: its lines get today's price, cost and stock. A bargained price stays. */
export function freshLines(items: CartItem[], menu: Menu | undefined): CartItem[] {
  return items.map((line) => {
    const size = !line.newItem && menu?.items.find((item) => item._id === line.itemId)?.sizes.find((entry) => entry._id === line.sizeId);
    if (!size) return line;
    return { ...line, menuPrice: size.price, price: line.priceOverridden ? line.price : size.price, stock: size.stock, ...(line.cost !== undefined && size.cost ? { cost: size.cost } : {}) };
  });
}

/** This tab's unfinished bill, or one left behind by a tab that is gone. */
export function openDraft(): FieldValues | undefined {
  try {
    const place = scope();
    if (!place) return undefined;
    const own = place + tabId();
    const mine = read(own);
    if (mine) return mine.values;
    const left = Object.keys(localStorage)
      .filter((key) => key.startsWith(place) && key !== own)
      .map((key) => ({ key, draft: read(key) }))
      .filter(({ draft }) => draft && Date.now() - draft.at > GONE_MS)
      .sort((a, b) => b.draft!.at - a.draft!.at)[0];
    if (!left) return undefined;
    localStorage.removeItem(left.key);
    localStorage.setItem(own, JSON.stringify({ ...left.draft, at: Date.now() }));
    return left.draft!.values;
  } catch {
    return undefined;
  }
}

/** Signing out leaves no customer's bill on the device: one person's, or everyone's. */
export function forgetDrafts(userId?: string) {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(userId ? `${PREFIX}${userId}:` : PREFIX)) localStorage.removeItem(key);
  } catch {
    // Nothing was kept.
  }
}
