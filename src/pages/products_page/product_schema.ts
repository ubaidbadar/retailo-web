import { z } from 'zod';
import { UNIT_VALUES } from '@shared/units';
import qtyField from '../../utils/qty_field';
import rateField from '../../utils/rate_field';
import requiredText from '../../utils/required_text';

// A product needs a price: a blank box is an error, not Rs 0.
const price = z.union([z.number(), z.string().trim().min(1, 'Enter the price')]).pipe(rateField);

const sizeRow = z.object({
  _id: z.string().optional(),
  name: z.string().trim().max(40),
  price,
  /** Only on the form of people who may see costs. */
  cost: rateField.optional(),
  /** Only for a size that is new. */
  stock: qtyField.optional(),
  minStock: qtyField.default(0),
  barcode: z.string().trim().max(60).optional(),
});

/** One size needs no name; several need one each, and no two names or barcodes the same. */
const productSchema = z.object({
  name: requiredText('Enter the product name').pipe(z.string().max(80)),
  brand: z.string().trim().max(60).default(''),
  categoryId: requiredText('Pick a category'),
  unit: z.enum(UNIT_VALUES),
  photo: z.string().nullish(),
  description: z.string().trim().max(200).default(''),
  sizes: z
    .array(sizeRow)
    .min(1, 'Add a price')
    .superRefine((sizes, ctx) => {
      const names = new Set<string>();
      const codes = new Set<string>();
      sizes.forEach((size, index) => {
        const name = size.name.toLowerCase();
        if (sizes.length > 1 && !name) ctx.addIssue({ code: 'custom', path: [index, 'name'], message: 'Name this size' });
        else if (names.has(name)) ctx.addIssue({ code: 'custom', path: [index, 'name'], message: 'Two sizes have this name' });
        if (size.barcode && codes.has(size.barcode)) ctx.addIssue({ code: 'custom', path: [index, 'barcode'], message: 'Used above' });
        names.add(name);
        if (size.barcode) codes.add(size.barcode);
      });
    }),
  hidden: z.boolean().default(false),
});

export default productSchema;
