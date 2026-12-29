import type PaymentMethod from './payment_method';

/** One line of a supplier's khata: + adds to what the store owes, − is a payment or a reversal. */
export default interface SupplierEntry {
  _id: string;
  type: 'opening' | 'purchase' | 'payment' | 'adjustment' | 'reversal';
  amount: number;
  method?: PaymentMethod;
  purchaseId?: string;
  purchaseNumber?: number;
  note?: string;
  by?: { name: string };
  balanceAfter: number;
  createdAt: string;
}
