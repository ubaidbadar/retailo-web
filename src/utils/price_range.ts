import type MenuSize from '../types/menu_size';
import formatRate from './format_rate';

/** "Rs 450", or "Rs 1,250–2,300" for a product with sizes. */
export default function priceRange(sizes: Pick<MenuSize, 'price'>[]) {
  const prices = sizes.map((size) => size.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? formatRate(low) : `${formatRate(low)}–${formatRate(high).replace(/^Rs\s?/, '')}`;
}
