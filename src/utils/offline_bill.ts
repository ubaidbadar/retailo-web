import type { FieldValues } from 'react-hook-form';
import getCache from '../store/get_cache';
import useAuthStore from '../store/auth_store';
import type Customer from '../types/customer';
import type Order from '../types/order';
import calcTotals from './calc_totals';
import dayKey from './day_key';

/**
 * The number a bill made offline shows until the server gives it one: this device's letters and a count for the day,
 * e.g. "KT-7". Each device keeps its own letters, so two offline counters do not hand out the same number.
 */
export function offlineNumber() {
  try {
    let letters = localStorage.getItem('store-device-letters');
    if (!letters) {
      const letter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
      localStorage.setItem('store-device-letters', (letters = letter() + letter()));
    }
    const key = `store-offline-count-${dayKey()}`;
    const count = Number(localStorage.getItem(key) ?? 0) + 1;
    localStorage.setItem(key, String(count));
    return `${letters}-${count}`;
  } catch {
    return `X-${Date.now() % 10_000}`;
  }
}

/** The bill as the lists and the receipt show it while it waits to sync, worked out here the way the server will. */
export default function offlineBill(data: FieldValues, clientId: string, number: string): Order {
  const me = useAuthStore.getState().me!;
  const taxRate = me.workplace!.settings.taxByPaymentMethod[data.paymentMethod as 'cash'] ?? 0;
  const totals = calcTotals(data.items, data.discount, taxRate, data.deliveryFee);
  const saved = (getCache.get(getCache.keyOf('/customers')) as Customer[] | undefined)?.find((customer) => customer._id === data.customerId);
  const name = data.newName?.trim() || saved?.name;
  const phone = saved?.phone ?? data.newPhone;
  const paidNow = data.paymentStatus === 'khata' ? Math.min(data.paidNow, totals.total) : totals.total;
  const owed = totals.total - paidNow;
  return {
    _id: clientId,
    clientId,
    dailyToken: number,
    branchId: me.workplace!.branch?._id ?? '',
    customerId: data.customerId,
    customer: name ? { ...(data.customerId ? { _id: data.customerId } : {}), name, ...(phone ? { phone } : {}) } : undefined,
    type: data.type,
    status: 'completed',
    items: data.items,
    ...totals,
    taxRate,
    deliveryFee: data.deliveryFee,
    paymentMethod: data.paymentMethod,
    paymentStatus: owed > 0 ? 'khata' : 'paid',
    khataPaid: data.paymentStatus === 'khata' ? data.paidNow - paidNow || undefined : undefined,
    payments: owed > 0 && paidNow > 0 ? [{ method: data.paymentMethod, amount: paidNow }, { method: 'khata', amount: owed }] : undefined,
    area: data.area,
    address: data.address,
    rider: data.rider,
    takenBy: me.user.name,
    dayKey: dayKey(),
    createdAt: new Date().toISOString(),
    pendingSync: true,
  };
}
