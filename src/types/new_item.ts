import type { Unit } from '@shared/units';

/** A product typed in while billing, saved on the server together with the bill. */
export default interface NewItem {
  name: string;
  sizeName: string;
  unit: Unit;
  barcode?: string;
}
