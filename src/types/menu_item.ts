import type { Unit } from '@shared/units';
import type MenuSize from './menu_size';
import type NewItem from './new_item';
import type PhotoSizes from './photo_sizes';

/** A product. */
export default interface MenuItem {
  _id: string;
  categoryId: string;
  name: string;
  brand?: string;
  unit: Unit;
  description?: string;
  /** Photo URL, when one was uploaded. */
  photo?: string;
  photoSizes?: PhotoSizes;
  sizes: MenuSize[];
  /** What it says for the owner's own filters of its category: Holder is Pin. */
  details?: { key: string; value: string }[];
  /** Not sold any more. */
  hidden: boolean;
  /** Quick added on this device and not on the server yet. */
  newItem?: NewItem;
}
