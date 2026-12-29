import { z } from 'zod';
import { roundQty } from '@shared/quantity';

/** A quantity as typed: zero or more, up to three decimals; empty is 0. */
const qtyField = z
  .union([z.string(), z.number()])
  .transform((value) => Number(String(value).replace(/,/g, '').trim() || 0))
  .pipe(z.number('Enter a number').min(0, 'Enter 0 or more').max(1_000_000))
  .transform(roundQty);

export default qtyField;
