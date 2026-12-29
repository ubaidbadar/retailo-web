import type NewItem from './new_item';
import type OrderItem from './order_item';

/** A line of the bill being made. */
export default interface CartItem extends OrderItem {
  key: string;
  menuPrice: number;
  /** What was on the shelf when it was added, to warn when more is sold. Unknown for a new product. */
  stock?: number;
  /** What one unit cost, for people who may see it: warns when it is sold below that. */
  cost?: number;
  /** Set for a product that is not saved yet. */
  newItem?: NewItem;
}
