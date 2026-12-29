import { z } from 'zod';
import { allowsDecimals } from '@shared/units';
import PAYMENT_METHODS from '../../constants/payment_methods';
import type Order from '../../types/order';
import leftToReturn from '../../utils/left_to_return';
import qtyField from '../../utils/qty_field';

/** What came back, line by line: at least something, and never more than is still with the customer. */
const returnSchema = (order: Order) =>
  z.object({
    qty: z.array(qtyField).superRefine((quantities, ctx) => {
      quantities.forEach((qty, index) => {
        const item = order.items[index]!;
        if (qty > leftToReturn(item)) ctx.addIssue({ code: 'custom', path: [index], message: `Only ${leftToReturn(item)} left to return` });
        else if (!allowsDecimals(item.unit) && !Number.isInteger(qty)) ctx.addIssue({ code: 'custom', path: [index], message: 'Whole numbers only' });
      });
      if (!quantities.some((qty) => qty > 0)) ctx.addIssue({ code: 'custom', path: [0], message: 'Enter how many came back' });
    }),
    method: z.enum([...PAYMENT_METHODS, 'khata']),
    damaged: z.boolean().default(false),
    note: z.string().trim().max(200).optional(),
  });

export default returnSchema;
