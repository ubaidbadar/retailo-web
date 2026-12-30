import productTitle from '@shared/product_title';
import type CartItem from '../types/cart_item';
import type MenuItem from '../types/menu_item';
import type MenuSize from '../types/menu_size';

/** One line of a bill for a product and size, at the product's price. */
export default function cartItemOf(product: MenuItem, size: MenuSize, qty = 1): CartItem {
  return {
    key: `${product._id}|${size._id}`,
    itemId: product._id,
    name: productTitle(product),
    sizeId: size._id,
    ...(size.name && { sizeName: size.name }),
    unit: product.unit,
    menuPrice: size.price,
    priceOverridden: false,
    price: size.price,
    qty,
    ...(product.newItem ? { newItem: product.newItem } : { stock: size.stock }),
    ...(size.cost !== undefined && size.cost > 0 && { cost: size.cost }),
  };
}
