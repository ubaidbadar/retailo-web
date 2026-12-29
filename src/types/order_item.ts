import type { Unit } from '@shared/units';

/** One line of a bill. `price` is what was charged for one unit; `menuPrice` is the product's price at that moment. */
export default interface OrderItem {
  itemId: string;
  name: string;
  sizeId?: string;
  sizeName?: string;
  unit?: Unit;
  note?: string;
  menuPrice?: number;
  /** Set when staff charged another price on this bill. */
  priceOverridden?: boolean;
  price: number;
  /** Up to three decimals for measured units (2.5 ft). */
  qty: number;
  /** How many came back later. */
  returnedQty?: number;
}
