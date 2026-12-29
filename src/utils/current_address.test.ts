// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import currentAddress from './current_address';

afterEach(() => { delete (window as Window & { __STORE_DESKTOP__?: boolean }).__STORE_DESKTOP__; window.location.hash = ''; });

it('reads the page from the # in the Windows app and from the path in a browser', () => {
  window.location.hash = '#/orders?q=ali';
  expect(currentAddress()).toMatchObject({ pathname: '/', search: '' });
  Object.defineProperty(window, '__STORE_DESKTOP__', { value: true, configurable: true });
  expect(currentAddress()).toEqual({ pathname: '/orders', search: 'q=ali' });
  window.location.hash = '';
  expect(currentAddress()).toEqual({ pathname: '/', search: '' });
});
