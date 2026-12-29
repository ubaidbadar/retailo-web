import type OrderRow from './order_row';

/** GET /orders/history: a page of rows, and on the first page the days' counts (whichever tab is picked). */
export default interface OrderHistory {
  summary?: {
    count: number;
    /** Without cancelled bills and what came back. */
    sales: number;
    returned: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    byPayment: Record<string, number>;
  };
  orders: OrderRow[];
  /** Asks for the page after this one; null on the last. */
  next: string | null;
}
