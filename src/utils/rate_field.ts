import { z } from 'zod';
import parseRate from './parse_rate';

/** The price or cost of one unit: zero or more, up to two decimals. */
const rateField = z
  .union([z.string(), z.number()])
  .refine((value) => !String(value).trim().startsWith('-'), 'Enter 0 or more')
  .transform(parseRate);

export default rateField;
