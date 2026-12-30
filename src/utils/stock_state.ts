import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';

/** How one size stands: `out` at or below zero, `low` at or below its own mark, else fine. */
export const sizeState = (size: MenuSize) => (size.stock <= 0 ? 'out' : size.minStock > 0 && size.stock <= size.minStock ? 'low' : 'ok');

/** The worst of a product's sizes that is worth a look: any that ran out and is watched, then any that is low. */
export default function stockState(product: Pick<MenuItem, 'sizes'>): 'out' | 'low' | 'ok' {
  if (product.sizes.every((size) => size.stock <= 0)) return 'out';
  return product.sizes.some((size) => size.minStock > 0 && size.stock <= size.minStock) ? 'low' : 'ok';
}
