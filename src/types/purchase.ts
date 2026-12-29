import type { Unit } from '@shared/units';
import type PaymentMethod from './payment_method';

export default interface Purchase {
  _id: string;
  number: number;
  supplierId: string;
  supplierName: string;
  /** The number on the supplier's own bill. */
  billNo?: string;
  items: { itemId: string; sizeId: string; name: string; sizeName?: string; unit?: Unit; qty: number; cost: number }[];
  subtotal: number;
  discount: number;
  extra: number;
  total: number;
  paid: number;
  method?: PaymentMethod;
  note?: string;
  byName?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  createdAt: string;
}
