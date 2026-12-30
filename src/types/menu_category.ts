/** What tells a category's products apart. `company`, `colour` and `size` are built in and may be renamed ("Watt"); any other key is the owner's own. */
export interface CategoryFilter {
  key: string;
  label: string;
  on: boolean;
}

export default interface MenuCategory {
  _id: string;
  name: string;
  sortOrder: number;
  /** Not set until the owner chooses: then company, colour and size are used. */
  filters?: CategoryFilter[];
}
