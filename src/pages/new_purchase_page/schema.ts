import { z } from 'zod';
import { UNIT_VALUES, allowsDecimals } from '@shared/units';
import PAYMENT_METHODS from '../../constants/payment_methods';
import amountField from '../../utils/amount_field';
import calcPurchase from '../../utils/calc_purchase';
import formatRs from '../../utils/format_rs';
import qtyField from '../../utils/qty_field';
import rateField from '../../utils/rate_field';
import requiredText from '../../utils/required_text';

const line = z
  .object({
    itemId: z.string(),
    sizeId: z.string(),
    name: z.string(),
    sizeName: z.string().optional(),
    unit: z.enum(UNIT_VALUES),
    qty: qtyField.refine((qty) => qty > 0, 'How many?'),
    cost: rateField.refine((cost) => cost > 0, 'What did one cost?'),
    price: rateField.optional(),
  })
  .refine((item) => allowsDecimals(item.unit) || Number.isInteger(item.qty), { path: ['qty'], message: 'Whole numbers' });

const purchaseSchema = z
  .object({
    supplierId: requiredText('Pick the supplier'),
    billNo: z.string().trim().max(40).default(''),
    items: z.array(line).min(1, 'Add at least one product'),
    discount: amountField.default(0),
    extra: amountField.default(0),
    paid: amountField.default(0),
    method: z.enum(PAYMENT_METHODS).default('cash'),
    note: z.string().trim().max(200).default(''),
  })
  .superRefine((purchase, ctx) => {
    const { total } = calcPurchase(purchase.items, purchase.discount, purchase.extra);
    if (purchase.paid > total) ctx.addIssue({ code: 'custom', path: ['paid'], message: `The bill is only ${formatRs(total)}` });
  });

export default purchaseSchema;
