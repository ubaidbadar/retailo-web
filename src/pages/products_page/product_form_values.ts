import type MenuItem from '../../types/menu_item';

/** A product as the edit form starts: numbers as text, sizes with their ids so bills and stock keep pointing at them. */
export default function productFormValues(product: MenuItem) {
  return {
    name: product.name,
    brand: product.brand ?? '',
    categoryId: product.categoryId,
    unit: product.unit,
    photo: product.photo,
    description: product.description ?? '',
    sizes: product.sizes.map((size) => ({
      _id: size._id,
      name: size.name,
      price: String(size.price),
      minStock: size.minStock ? String(size.minStock) : '',
      barcode: size.barcode ?? '',
      ...(size.cost !== undefined && { cost: size.cost ? String(size.cost) : '' }),
    })),
    hidden: product.hidden,
  };
}
