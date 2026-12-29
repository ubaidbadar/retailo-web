export default interface Supplier {
  _id: string;
  name: string;
  phone?: string;
  notes?: string;
  /** What the store owes them; below zero they hold an advance. */
  balance: number;
}
