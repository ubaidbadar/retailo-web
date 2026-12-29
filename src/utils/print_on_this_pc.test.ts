// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { invoke } from '@tauri-apps/api/core';
import useAuthStore from '../store/auth_store';
import sampleMe from '../test/sample_me';
import type Order from '../types/order';
import { listWindowsPrinters, loadPrinterAssignments } from './desktop_print_connection';
import printOnThisPc from './print_on_this_pc';
import { prepareReceiptDocument } from './receipt_document';

// jsdom has no layout engine; the document itself is looked at in a real browser.
vi.mock('./receipt_document', () => ({ prepareReceiptDocument: vi.fn() }));
vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }));
vi.mock('./desktop_print_connection', () => ({ desktopPrintScope: () => 'test-scope', loadPrinterAssignments: vi.fn(), listWindowsPrinters: vi.fn() }));
vi.mock('./offline_db', () => ({ default: { get: vi.fn(async () => undefined), set: vi.fn(async () => undefined) } }));

const order = { _id: 'k1', dailyToken: 'A-3', type: 'takeaway', items: [{ itemId: 'm1', name: 'Wire', unit: 'ft', qty: 2.5, price: 33 }] } as unknown as Order;
const counter = { systemName: 'Counter roll', label: 'Counter', prints: ['receipt' as const], present: true, width: 48 as const, copies: 1 };
const jobs = () => vi.mocked(invoke).mock.calls.filter(([command]) => command === 'native_print').map(([, args]) => (args as { request: Record<string, unknown> }).request);

describe('receipts in the Windows app', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    vi.mocked(invoke).mockImplementation(async (command) => (command === 'native_printer_geometry' ? { paperWidthMm: 58, printableWidthMm: 48, leftMm: 5 } : { printed: true }));
    vi.mocked(loadPrinterAssignments).mockResolvedValue([counter]);
    vi.mocked(listWindowsPrinters).mockResolvedValue([{ name: 'Counter roll', isDefault: false }, { name: 'Office', isDefault: true }]);
    vi.mocked(prepareReceiptDocument).mockResolvedValue({ html: '<html>Receipt</html>', heightMm: 120 });
    useAuthStore.getState().setMe(sampleMe());
  });

  it('prints on the chosen printer, at the width Windows reports', async () => {
    const report = vi.fn();
    expect(await printOnThisPc(order, report)).toBe(true);
    expect(prepareReceiptDocument).toHaveBeenCalledWith(order, 32, expect.objectContaining({ restaurant: 'Test Store' }), undefined, expect.objectContaining({ darkerText: true }));
    expect(jobs()).toEqual([expect.objectContaining({ printer: 'Counter roll', kind: 'receipt', width: 32, copies: 1, order })]);
    expect(report).not.toHaveBeenCalled();
  });
  it('uses the Windows default until a printer is chosen, and says so when there is none', async () => {
    vi.mocked(loadPrinterAssignments).mockResolvedValue([]);
    expect(await printOnThisPc(order, vi.fn())).toBe(true);
    expect(jobs()[0]?.printer).toBe('Office');
    vi.mocked(listWindowsPrinters).mockResolvedValue([]);
    const report = vi.fn();
    expect(await printOnThisPc(order, report)).toBe(false);
    expect(report).toHaveBeenCalledWith(expect.stringContaining('Choose a printer for receipts'));
  });
  it('prints every tap again, but a repeat with the same key only once on the native side', async () => {
    await printOnThisPc(order, vi.fn());
    await printOnThisPc(order, vi.fn());
    await printOnThisPc(order, vi.fn(), undefined, 'same');
    const keys = jobs().map((job) => job.orderKey);
    expect(keys[0]).not.toBe(keys[1]);
    expect(keys[2]).toBe('same');
  });
  it('names what already printed when a second printer fails', async () => {
    vi.mocked(loadPrinterAssignments).mockResolvedValue([counter, { ...counter, systemName: 'Removed printer' }]);
    const report = vi.fn();
    expect(await printOnThisPc(order, report)).toBe(false);
    expect(report).toHaveBeenCalledWith(expect.stringMatching(/Already submitted to Counter roll.*Removed printer/));
    expect(jobs()).toHaveLength(1);
  });
  it('sends nothing when the receipt cannot be drawn or Windows gives no paper size', async () => {
    vi.mocked(prepareReceiptDocument).mockRejectedValueOnce(new Error('Rendering failed'));
    const report = vi.fn();
    expect(await printOnThisPc(order, report)).toBe(false);
    expect(report).toHaveBeenCalledWith('Rendering failed');
    vi.mocked(invoke).mockResolvedValue(null);
    expect(await printOnThisPc(order, report)).toBe(false);
    expect(report).toHaveBeenLastCalledWith(expect.stringContaining('Windows paper settings'));
    expect(jobs()).toHaveLength(0);
  });
});
