import { roundQty } from '@shared/quantity';
import type OrderItem from '../types/order_item';

/** How many of a bill line are still with the customer. */
const leftToReturn = (item: OrderItem) => roundQty(item.qty - (item.returnedQty ?? 0));

export default leftToReturn;
