import type PaymentMethod from './payment_method';

/** One line of a customer's khata: + adds to what they owe, − is a payment. */
export default interface KhataEntry {
  _id: string;
  type: 'order' | 'adjustment' | 'payment' | 'reversal' | 'opening' | 'merge' | 'return';
  amount: number;
  /** How a payment was taken. */
  method?: PaymentMethod;
  orderToken?: number;
  reversedAt?: string;
  note?: string;
  by?: { name: string };
  balanceAfter: number;
  createdAt: string;
}
