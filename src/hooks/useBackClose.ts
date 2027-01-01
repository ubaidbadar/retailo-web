import { useEffect, useEffectEvent } from 'react';

/**
 * Back closes the open overlay instead of leaving the page.
 *
 * Android says so itself, through a CloseWatcher: history is not touched and nothing looks like going back. Elsewhere a
 * page only hears of Back through history, so each open overlay gets an entry of its own at the same address, which the
 * router never hears about. Closing it any other way takes the entry out again.
 */
interface CloseWatcher {
  onclose: (() => void) | null;
  destroy: () => void;
}

// Only on Android: a computer has CloseWatcher too, but its Back button does not use it.
const androidCloseWatcher = () =>
  /Android/i.test(navigator.userAgent) ? (window as Window & { CloseWatcher?: new () => CloseWatcher }).CloseWatcher : undefined;

interface Layer {
  close: () => void;
}

// Open overlays, topmost last, and how many of them have their history entry.
const layers: Layer[] = [];
let pushed = 0;
/** The router's number for the page under those entries. */
let page = 0;
/** Set while we are moving through history ourselves: what to do on arrival. */
let arriving: (() => void) | null = null;
let timer: number | undefined;
const waiting: (() => void)[] = [];

const entry = () => (window.history.state ?? {}) as { idx?: number; overlay?: number };

function travel(steps: number, arrive: () => void) {
  arriving = arrive;
  window.history.go(steps);
}

// The browser must not scroll the page about while we remove entries.
const restoreScrolling = () => {
  if (!pushed) window.history.scrollRestoration = 'auto';
};

/** Makes history match what is open. */
function sync() {
  timer = undefined;
  // No window: a test run has already taken its page away.
  if (arriving || typeof window === 'undefined') return;
  const state = entry();
  const depth = state.overlay ?? 0;
  if (pushed && depth !== pushed) {
    // The app changed the address while something was open: keep the new address and drop the entries under it.
    const url = window.location.href;
    const moved = (state.idx ?? 0) - page;
    travel(-(pushed + moved), () => {
      if (moved > 0) window.history.pushState(state, '', url);
      else window.history.replaceState(state, '', url);
      pushed = 0;
      restoreScrolling();
    });
  } else if (!pushed && depth) {
    // An entry left from before a reload.
    travel(-depth, () => {});
  } else if (layers.length > pushed) {
    if (!pushed) {
      page = state.idx ?? 0;
      window.history.scrollRestoration = 'manual';
    }
    while (pushed < layers.length) window.history.pushState({ ...window.history.state, overlay: ++pushed }, '');
  } else if (layers.length < pushed) {
    const keep = layers.length;
    travel(keep - pushed, () => {
      pushed = keep;
      restoreScrolling();
    });
  }
  if (!arriving) waiting.splice(0).forEach((run) => run());
}

// Later, not now: one overlay often closes as another opens, and a navigation may be on its way.
export function syncOverlayHistory() {
  timer ??= window.setTimeout(sync);
}

/** Runs once history is back in step, for code about to move through history itself. */
export function afterOverlayHistory(run: () => void) {
  waiting.push(run);
  syncOverlayHistory();
}

const closeFrom = (index: number) => layers.splice(index).reverse().forEach((layer) => layer.close());

// Capture: this runs before the router's own listener, so it can keep our entries from it.
window.addEventListener(
  'popstate',
  (event) => {
    if (arriving) {
      event.stopImmediatePropagation();
      const arrive = arriving;
      arriving = null;
      arrive();
      syncOverlayHistory();
      return;
    }
    const state = entry();
    const depth = state.overlay ?? 0;
    if (pushed && state.idx === page && depth < pushed) {
      // Back was pressed with something open.
      event.stopImmediatePropagation();
      pushed = depth;
      restoreScrolling();
      closeFrom(depth);
    } else if (!pushed && depth) {
      // Forward, onto an overlay that is closed by now.
      event.stopImmediatePropagation();
      travel(-depth, () => {});
    } else if (pushed) {
      // Back by several steps at once: let the router go there.
      pushed = 0;
      restoreScrolling();
      closeFrom(0);
    }
  },
  true,
);

/** While `active`, the browser's or phone's Back calls `onClose`. */
export default function useBackClose(active: boolean, onClose: () => void) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!active) return;
    const Watcher = androidCloseWatcher();
    if (Watcher) {
      const watcher = new Watcher();
      watcher.onclose = () => close();
      return () => watcher.destroy();
    }
    const layer = { close: () => close() };
    layers.push(layer);
    syncOverlayHistory();
    return () => {
      const index = layers.indexOf(layer);
      if (index >= 0) layers.splice(index, 1);
      syncOverlayHistory();
    };
  }, [active]);
}
