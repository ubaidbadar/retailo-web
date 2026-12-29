import api from '../config/api';
import getCache from '../store/get_cache';
import type Menu from '../types/menu';

let timer = 0;
let running = false;

/** Brings the saved product list up to date with only what changed since it was loaded (stock after a sale, new prices). */
async function load(key: string) {
  const saved = getCache.get(key) as Menu | undefined;
  if (!saved || running || !navigator.onLine) return;
  running = true;
  try {
    const { data } = await api.get<Menu>('/menu', { params: saved.now ? { since: saved.now } : undefined });
    getCache.update<Menu>(key, (current) => {
      if (!current || !saved.now) return data;
      const changed = new Map(data.items.map((item) => [item._id, item]));
      // A product quick added here is now on the server under its own id.
      const kept = current.items.filter((item) => !item.newItem && !changed.has(item._id));
      return { categories: data.categories, items: [...kept, ...data.items].sort((a, b) => a.name.localeCompare(b.name)), now: data.now };
    });
  } catch {
    // Offline or signed out: the next change asks again.
  } finally {
    running = false;
  }
}

/** Called after every bill, here or on another device; a burst of them asks once. */
export default function refreshMenu(delay = 800) {
  const key = getCache.keyOf('/menu');
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void load(key), delay);
}
