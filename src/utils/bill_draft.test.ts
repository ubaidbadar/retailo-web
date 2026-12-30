// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type CartItem from '../types/cart_item';
import type Me from '@shared/me';
import type Menu from '../types/menu';
import useAuthStore from '../store/auth_store';
import { clearDraft, forgetDrafts, freshLines, openDraft, saveDraft } from './bill_draft';

const signIn = (user: string) => useAuthStore.setState({ me: { user: { id: user }, workplace: { restaurant: { _id: 'store' } } } as unknown as Me });
const line = (more: Partial<CartItem> = {}): CartItem => ({ key: 'a|s', itemId: 'a', sizeId: 's', name: 'Thinner', unit: 'litre', menuPrice: 420, price: 420, qty: 2, ...more }) as CartItem;
const newTab = () => sessionStorage.clear();

describe('an unfinished bill', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    newTab();
    signIn('bilal');
  });
  afterEach(() => vi.useRealTimers());

  it('comes back after a refresh, and not after it was saved or cleared', () => {
    saveDraft({ items: [line()], discount: '50' });
    expect(openDraft()).toMatchObject({ discount: '50', items: [{ name: 'Thinner', qty: 2 }] });
    clearDraft();
    expect(openDraft()).toBeUndefined();
  });

  it('is not taken by a second tab while the first is open, but is picked up once, when that tab is gone', () => {
    saveDraft({ items: [line()] });
    newTab();
    expect(openDraft()).toBeUndefined();
    vi.advanceTimersByTime(60_000);
    expect(openDraft()?.items).toHaveLength(1);
    newTab();
    expect(openDraft()).toBeUndefined();
  });

  it('is never shown to another person, and is gone after signing out', () => {
    saveDraft({ items: [line()] });
    vi.advanceTimersByTime(60_000);
    signIn('waqas');
    expect(openDraft()).toBeUndefined();
    signIn('bilal');
    expect(openDraft()).toBeDefined();
    forgetDrafts();
    expect(openDraft()).toBeUndefined();
  });

  it('gets the prices of today, but keeps a bargained one', () => {
    const menu = { categories: [], items: [{ _id: 'a', sizes: [{ _id: 's', price: 450, stock: 7 }] }] } as unknown as Menu;
    expect(freshLines([line()], menu)[0]).toMatchObject({ price: 450, menuPrice: 450, stock: 7 });
    expect(freshLines([line({ price: 400, priceOverridden: true })], menu)[0]).toMatchObject({ price: 400, menuPrice: 450 });
  });
});
