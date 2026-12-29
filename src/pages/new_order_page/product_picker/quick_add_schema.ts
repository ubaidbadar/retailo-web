import { z } from 'zod';
import { UNIT_VALUES } from '@shared/units';
import rateField from '../../../utils/rate_field';
import requiredText from '../../../utils/required_text';

/** The least a sale needs to know about a product; the owner adds the rest later. */
const quickAddSchema = z.object({
  name: requiredText('Enter the product name').pipe(z.string().max(80)),
  sizeName: z.string().trim().max(40).default(''),
  unit: z.enum(UNIT_VALUES),
  price: rateField.refine((price) => price > 0, 'Enter the price'),
  barcode: z.string().trim().max(60).optional(),
});

export default quickAddSchema;
