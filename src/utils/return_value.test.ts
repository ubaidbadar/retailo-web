import { describe, expect, it } from 'vitest';
import type Order from '../types/order';
import returnValue from './return_value';

/** Two lines of Rs 1,000 with Rs 100 off, and Rs 200 for delivery. */
const bill = (over: Partial<Order> = {}) =>
  ({ subtotal: 2000, discount: 100, tax: 0, deliveryFee: 200, total: 2100, items: [{ price: 500, qty: 2 }, { price: 100, qty: 10 }], ...over }) as Order;

describe('returnValue', () => {
  it('shares the discount and keeps the delivery charge', () => {
    expect(returnValue(bill(), [1, 0])).toBe(475);
    expect(returnValue(bill(), [2, 10])).toBe(1900);
  });
  it('gives back exactly what is left with the last goods', () => {
    const rest = bill({ returnedTotal: 634, items: [{ price: 500, qty: 2, returnedQty: 1 }, { price: 100, qty: 10, returnedQty: 3 }] as Order['items'] });
    expect(returnValue(rest, [1, 7])).toBe(1266);
  });
  it('is nothing on a bill given away free', () => {
    expect(returnValue(bill({ subtotal: 0, discount: 0, total: 0, deliveryFee: 0, items: [{ price: 0, qty: 1 }] as Order['items'] }), [1])).toBe(0);
  });
});
