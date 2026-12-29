/** One change of a product's stock (`GET /menu/items/:id/history`). */
export default interface StockMove {
  _id: string;
  sizeId: string;
  sizeName?: string;
  type: 'opening' | 'sale' | 'return' | 'cancel' | 'purchase' | 'purchase_cancel' | 'count';
  /** + came in, − went out. */
  qty: number;
  stockAfter: number;
  /** "Bill #12", "Purchase #3". */
  ref?: string;
  note?: string;
  by?: { name: string };
  createdAt: string;
}
