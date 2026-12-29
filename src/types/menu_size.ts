/** One size or colour of a product: what is priced, counted and scanned. A plain product has one, with an empty name. */
export default interface MenuSize {
  _id: string;
  name: string;
  price: number;
  /** On the shelf now; may be below zero when it was not counted. */
  stock: number;
  /** At or below this it is low; 0 is not watched. */
  minStock: number;
  barcode?: string;
  /** Average cost of one unit. Only sent to people who may see costs; 0 is not known yet. */
  cost?: number;
}
