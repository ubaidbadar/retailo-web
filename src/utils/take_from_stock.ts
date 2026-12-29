import { roundQty } from '@shared/quantity';
import getCache from '../store/get_cache';
import type CartItem from '../types/cart_item';
import type Menu from '../types/menu';

/** Takes a bill's goods off this device's copy of the stock at once; the server's numbers follow when it answers. */
export default function takeFromStock(lines: CartItem[]) {
  const sold = new Map<string, number>();
  for (const line of lines) if (line.sizeId) sold.set(line.sizeId, (sold.get(line.sizeId) ?? 0) + line.qty);
  getCache.update<Menu>(getCache.keyOf('/menu'), (menu) =>
    menu && {
      ...menu,
      items: menu.items.map((item) =>
        item.sizes.some((size) => sold.has(size._id)) ? { ...item, sizes: item.sizes.map((size) => ({ ...size, stock: roundQty(size.stock - (sold.get(size._id) ?? 0)) })) } : item,
      ),
    },
  );
}
