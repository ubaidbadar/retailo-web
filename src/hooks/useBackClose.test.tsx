// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useBackClose from './useBackClose';

function Overlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  useBackClose(open, onClose);
  return null;
}

const depth = () => (window.history.state as { overlay?: number } | null)?.overlay ?? 0;
// History moves are answered a moment later, both ours and the browser's.
const settle = () => act(() => new Promise<void>((done) => window.setTimeout(done, 50)));
const back = async () => {
  window.history.back();
  await settle();
};

describe('useBackClose', () => {
  beforeEach(() => window.history.replaceState({ idx: 0 }, '', '/products'));
  afterEach(async () => {
    cleanup();
    await settle();
  });

  it('closes only the top overlay on Back, without leaving the page', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const router = vi.fn();
    window.addEventListener('popstate', router);
    render(<><Overlay open onClose={first} /><Overlay open onClose={second} /></>);
    await settle();
    expect(depth()).toBe(2);

    await back();
    expect(second).toHaveBeenCalledOnce();
    expect(first).not.toHaveBeenCalled();
    expect(depth()).toBe(1);
    expect(window.location.pathname).toBe('/products');
    // The router never hears about it.
    expect(router).not.toHaveBeenCalled();
    window.removeEventListener('popstate', router);
  });

  it('takes its entry out when closed another way', async () => {
    const onClose = vi.fn();
    const view = render(<Overlay open onClose={onClose} />);
    await settle();
    view.rerender(<Overlay open={false} onClose={onClose} />);
    await settle();
    expect(depth()).toBe(0);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('uses the CloseWatcher on Android, and leaves history alone', async () => {
    const watchers: { onclose: (() => void) | null; destroy: () => void }[] = [];
    const destroy = vi.fn();
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 15)');
    vi.stubGlobal('CloseWatcher', class {
      onclose = null;
      destroy = destroy;
      constructor() {
        watchers.push(this);
      }
    });
    const onClose = vi.fn();
    const view = render(<Overlay open onClose={onClose} />);
    await settle();
    expect(depth()).toBe(0);

    act(() => watchers[0]!.onclose!());
    expect(onClose).toHaveBeenCalledOnce();
    view.rerender(<Overlay open={false} onClose={onClose} />);
    expect(destroy).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});
