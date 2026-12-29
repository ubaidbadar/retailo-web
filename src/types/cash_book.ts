import type PaymentMethod from './payment_method';

type ByMethod = Partial<Record<PaymentMethod | 'khata', number>>;

/** `GET /cash`: what moved on the picked days, by how it was paid, and what the drawer should hold. */
export default interface CashBook {
  bills: ByMethod;
  khata: ByMethod;
  putIn: ByMethod;
  returns: ByMethod;
  suppliers: ByMethod;
  expenses: ByMethod;
  takenOut: ByMethod;
  net: Record<PaymentMethod, number>;
  drawer: { opening: number; closing: number };
  entries: { _id: string; type: 'expense' | 'in' | 'out'; amount: number; method: PaymentMethod; note: string; by?: { name: string }; dayKey: string; createdAt: string }[];
}
