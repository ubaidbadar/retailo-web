import { z } from 'zod';
import amountField from '../utils/amount_field';
import requiredText from '../utils/required_text';

const supplierSchema = z.object({
  name: requiredText('Enter the supplier name').pipe(z.string().max(80)),
  phone: z.string().trim().max(30).default(''),
  notes: z.string().trim().max(300).default(''),
  openingBalance: amountField.optional(),
});

export default supplierSchema;
