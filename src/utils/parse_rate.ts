import { roundRate } from '@shared/quantity';

/** Reads a typed price for one unit ("1,250", "35.5"), with at most two decimals. */
const parseRate = (input: unknown) => roundRate(Number(String(input ?? '').replace(/^[^\d.]+/, '').replace(/[^\d.]/g, '')) || 0);

export default parseRate;
