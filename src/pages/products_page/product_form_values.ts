import type MenuItem from '../../types/menu_item';
import { coloursOf, hasColours, packsOf } from '../../utils/colours';

/** An empty form. */
export const newProductValues = (categoryId: string) => ({
  name: '',
  brand: '',
  unit: 'pc',
  description: '',
  hidden: false,
  categoryId,
  details: {},
  byColour: false,
  sizes: [{ name: '', price: '', stock: '', barcode: '' }],
  packs: [{ name: '', price: '' }],
  colours: [],
  newColours: '',
  rows: [],
});

/** A product as the edit form starts: numbers as text, sizes with their ids so bills and stock keep pointing at them. */
export default function productFormValues(product: MenuItem) {
  const byColour = hasColours(product);
  return {
    name: product.name,
    brand: product.brand ?? '',
    categoryId: product.categoryId,
    unit: product.unit,
    photo: product.photo,
    description: product.description ?? '',
    hidden: product.hidden,
    details: Object.fromEntries((product.details ?? []).map(({ key, value }) => [key, value])),
    byColour,
    ...(byColour
      ? {
          packs: packsOf(product).map((pack) => ({ key: pack.name, name: pack.name, price: String(pack.price), wasPrice: pack.price })),
          colours: coloursOf(product).map(({ key, code, colour, name }) => ({ key, code, colour: code || colour ? colour : name })),
          newColours: '',
          rows: coloursOf(product).flatMap(({ key, sizes }) => sizes.map((size) => ({ _id: size._id, colourKey: key, packKey: size.pack ?? '', price: String(size.price), barcode: size.barcode ?? '' }))),
        }
      : { sizes: product.sizes.map((size) => ({ _id: size._id, name: size.name, price: String(size.price), barcode: size.barcode ?? '' })) }),
  };
}
