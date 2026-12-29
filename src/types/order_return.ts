import type PaymentMethod from './payment_method';

/** Goods brought back on a bill. */
export default interface OrderReturn {
  _id: string;
  at: string;
  dayKey: string;
  items: { line: number; name: string; sizeName?: string; qty: number; amount: number }[];
  amount: number;
  method: PaymentMethod | 'khata';
  /** False for goods too damaged to go back on the shelf. */
  restocked: boolean;
  note?: string;
  byName?: string;
}
