/** Quantities have at most three decimals. Rounding here keeps 0.1 + 0.2 from showing as 0.30000000000000004. */
export const roundQty = (qty: number) => Math.round((qty + Number.EPSILON) * 1000) / 1000;

/** Unit prices and costs have at most two decimals. */
export const roundRate = (rate: number) => Math.round((rate + Number.EPSILON) * 100) / 100;

/** What a line comes to, in whole rupees. The one place this is worked out: server, app and slips agree on it. */
export default function lineTotal(line: { price: number; qty: number }) {
  return Math.round(Number((line.price * line.qty).toFixed(4)));
}
