// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import useAuthStore from '../store/auth_store';
import sampleMe from '../test/sample_me';
import offlineBill, { offlineNumber } from './offline_bill';

const sale = { items: [{ price: 33, qty: 2.5, unit: 'ft', name: 'Wire' }], type: 'takeaway', discount: 3, deliveryFee: 0, paymentMethod: 'cash', paymentStatus: 'paid', paidNow: 0 };

describe('a bill made offline', () => {
  beforeEach(() => {
    localStorage.clear();
    const me = sampleMe();
    me.workplace!.settings.taxByPaymentMethod.cash = 0;
    useAuthStore.getState().setMe(me);
  });
  it('charges whole rupees for a line and is paid in full', () => {
    expect(offlineBill(sale, 'x1', 'AB-1')).toMatchObject({ subtotal: 83, total: 80, paymentStatus: 'paid', payments: undefined, pendingSync: true });
  });
  it('splits what was paid now from what goes on khata, and never owes less than nothing', () => {
    const khata = { ...sale, paymentStatus: 'khata', newName: 'Ali', newPhone: '+923001234567' };
    expect(offlineBill({ ...khata, paidNow: 30 }, 'x2', 'AB-2')).toMatchObject({ paymentStatus: 'khata', payments: [{ method: 'cash', amount: 30 }, { method: 'khata', amount: 50 }] });
    expect(offlineBill({ ...khata, paidNow: 500 }, 'x3', 'AB-3')).toMatchObject({ paymentStatus: 'paid' });
  });
  it('counts its own numbers on this device', () => {
    const [first, second] = [offlineNumber(), offlineNumber()];
    expect(first).toMatch(/^[A-Z]{2}-1$/);
    expect(second).toBe(first.replace('-1', '-2'));
  });
});
