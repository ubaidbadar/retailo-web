import { z } from 'zod';
import PAYMENT_METHODS from '../../constants/payment_methods';
import amountField from '../../utils/amount_field';

const paymentSchema = z.object({ amount: amountField.refine((value) => value > 0, 'Enter the amount received'), method: z.enum(PAYMENT_METHODS), note: z.string().trim().max(200).optional() });

export default paymentSchema;
