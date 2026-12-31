/** `POST /menu/bulk`: what happened to the products sent. */
export default interface ProductsImportAnswer {
  added: number;
  updated: number;
  /** Already in the store and left as they were. */
  unchanged: number;
  skipped: { name: string; reason: string }[];
}
