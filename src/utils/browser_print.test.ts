// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { getBrowserPaperWidth, setBrowserPaperWidth } from './browser_paper_width';
import printOrder, { portraitHeightMm } from './print_order';
import type Order from '../types/order';

afterEach(() => { localStorage.clear(); document.body.replaceChildren(); });

it.each(['58', '80'] as const)('uses the %s mm roll and keeps a short receipt upright', async width => {
  expect(getBrowserPaperWidth()).toBe('80');
  setBrowserPaperWidth(width);
  const order = { dailyToken: 3, type: 'takeaway', createdAt: '2026-12-09T12:00:00Z', items: [] } as unknown as Order;
  printOrder(order);
  const frame = document.querySelector('iframe')!;
  const doc = frame.contentDocument!;
  const win = frame.contentWindow!;
  expect(frame.style.width).toBe(width + 'mm');
  Object.defineProperty(doc, 'fonts', { value: { ready: Promise.resolve() } });
  // jsdom has no layout engine. A 96px receipt is 25.4mm.
  vi.spyOn(doc.body, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 180, 96));
  const print = vi.spyOn(win, 'print').mockImplementation(() => {});
  frame.dispatchEvent(new Event('load'));
  await vi.waitFor(() => expect(print).toHaveBeenCalledTimes(1));
  expect(doc.head.textContent).toContain('@page { size: ' + width + 'mm ' + (Number(width) + 1) + 'mm;');
  expect(frame.style.height).toBe(Number(width) + 1 + 'mm');
  expect(doc.getElementById('store-print-page')?.textContent).toContain('body { margin:0; }');
  win.dispatchEvent(new Event('afterprint'));
  expect(document.querySelector('iframe')).toBeNull();
});

it('never makes a page wider than it is tall, and never lengthens a longer receipt', () => {
  expect(portraitHeightMm(74.9, '80')).toBe(81);
  expect(portraitHeightMm(80, '80')).toBe(81);
  expect(portraitHeightMm(77.9, '58')).toBe(77.9);
  expect(portraitHeightMm(180.9, '80')).toBe(180.9);
});
