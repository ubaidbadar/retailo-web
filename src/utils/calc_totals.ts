import lineTotal from '@shared/quantity';
import type Totals from '../types/totals';

/** `taxRate` is a percentage (16 means 16%). Each line is in whole rupees; tax applies after the discount, not to the delivery fee. */
export default function calcTotals(items: { price: number; qty: number }[], discount: number, taxRate: number, deliveryFee = 0): Totals {
  const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const applied = Math.min(Math.max(0, discount), subtotal);
  const net = subtotal - applied;
  const tax = Math.round((net * taxRate) / 100);
  return { subtotal, discount: applied, tax, total: net + tax + deliveryFee };
}
