import type Order from './order';

/** A bill as a list shows it (GET /orders/history): the facts of one line, not its products. */
type OrderRow = Pick<Order, '_id' | 'dailyToken' | 'dayKey' | 'createdAt' | 'type' | 'status' | 'paymentStatus' | 'total' | 'returnedTotal' | 'pendingSync'> & {
  customer?: { name: string };
  /** How many different lines are on it. */
  itemCount: number;
};

export default OrderRow;
