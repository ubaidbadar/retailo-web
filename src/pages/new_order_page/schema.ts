import { z } from 'zod';
import { UNIT_VALUES, allowsDecimals } from '@shared/units';
import ORDER_TYPES from '../../constants/order_types';
import PAYMENT_METHODS from '../../constants/payment_methods';
import PAYMENT_STATUSES from '../../constants/payment_statuses';
import amountField from '../../utils/amount_field';
import optionalText from '../../utils/optional_text';

/** A line of the bill (types/cart_item). */
const line = z
  .object({
    key: z.string(),
    itemId: z.string(),
    name: z.string(),
    sizeId: z.string().optional(),
    sizeName: z.string().optional(),
    unit: z.enum(UNIT_VALUES).optional(),
    note: z.string().optional(),
    menuPrice: z.number().min(0),
    priceOverridden: z.boolean().optional(),
    price: z.number().finite().min(0),
    qty: z.number().positive(),
    newItem: z.object({ name: z.string(), sizeName: z.string(), unit: z.enum(UNIT_VALUES), barcode: z.string().optional() }).optional(),
  })
  .refine((item) => allowsDecimals(item.unit) || Number.isInteger(item.qty), { message: 'Pieces are sold whole' });

const orderSchema = z
  .object({
    customerId: z.string().optional(),
    newName: optionalText,
    /** With newName it also saves a new customer. */
    newPhone: optionalText,
    items: z.array(line, 'Add at least one product').min(1, 'Add at least one product'),
    type: z.enum(ORDER_TYPES),
    area: optionalText,
    address: optionalText,
    rider: optionalText,
    // Only registered for deliveries; an empty or missing amount is 0.
    deliveryFee: amountField.default(0),
    discount: amountField.default(0),
    paymentMethod: z.enum(PAYMENT_METHODS, 'Pick how the customer paid'),
    paymentStatus: z.enum(PAYMENT_STATUSES),
    /** On khata: what was paid now; the rest is owed. */
    paidNow: amountField.default(0),
  })
  .superRefine((order, ctx) => {
    // An emptied price box must never give goods away; something free is a discount.
    const unpriced = order.items.find((item) => !(item.price > 0));
    if (unpriced) ctx.addIssue({ code: 'custom', path: ['items'], message: `Enter the price of ${unpriced.name}` });
    if (order.type === 'delivery' && !order.address) ctx.addIssue({ code: 'custom', path: ['address'], message: 'Enter the delivery address' });
    if (order.paymentStatus === 'khata' && !order.customerId && !order.newPhone) ctx.addIssue({ code: 'custom', path: ['paymentStatus'], message: 'Khata needs a customer. Pick one below.' });
  })
  // Fields of a choice that was changed before saving must not be sent.
  .transform((order) => ({
    ...order,
    area: order.type === 'delivery' ? order.area : undefined,
    address: order.type === 'delivery' ? order.address : undefined,
    rider: order.type === 'delivery' ? order.rider : undefined,
    deliveryFee: order.type === 'delivery' ? order.deliveryFee : 0,
    paidNow: order.paymentStatus === 'khata' ? order.paidNow : 0,
  }));

export default orderSchema;
