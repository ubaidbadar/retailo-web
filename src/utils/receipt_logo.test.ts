// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import receiptLogo from './receipt_logo';
import { invoke } from '@tauri-apps/api/core';
vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }));
vi.mock('../constants/api_origin', () => ({ default: 'https://store.test' }));
vi.mock('./offline_db', () => ({ default: { get: vi.fn(async () => undefined), set: vi.fn(async () => undefined) } }));
describe('receipt logo', () => {
  it('loads uploaded image data without internet', async () => {
    expect(await receiptLogo('data:image/png;base64,AQID', 'r1')).toEqual([1, 2, 3]);
  });
  it('resolves backend uploads and recovers from browser CORS using native HTTPS', async () => {
    Object.defineProperty(window, '__STORE_DESKTOP__', { value: true, configurable: true });
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    vi.mocked(invoke).mockResolvedValue([1, 2, 3]);
    try {
      expect(await receiptLogo('/uploads/r_1__logos__logo.png', 'r1')).toEqual([1, 2, 3]);
      expect(fetchMock).toHaveBeenCalledWith('https://store.test/uploads/r_1__logos__logo.png', expect.anything());
      expect(invoke).toHaveBeenCalledWith('native_receipt_logo', { url: 'https://store.test/uploads/r_1__logos__logo.png' });
    } finally {
      vi.unstubAllGlobals();
      delete (window as Window & { __STORE_DESKTOP__?: boolean }).__STORE_DESKTOP__;
    }
  });
  it('rejects invalid, oversized and non-image sources', async () => {
    expect(await receiptLogo('data:image/png;base64,!!!', 'r1')).toBeUndefined();
    expect(await receiptLogo('data:image/svg+xml;base64,AQID', 'r1')).toBeUndefined();
    expect(await receiptLogo('http://localhost/image.png', 'r1')).toBeUndefined();
  });
});
