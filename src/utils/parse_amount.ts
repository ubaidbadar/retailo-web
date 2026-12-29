/** Reads what a cashier typed ("1,250", "Rs 1250", "99.50") as whole rupees. */
const parseAmount = (input: unknown) => Math.round(Number(String(input ?? '').replace(/^\D+/, '').replace(/[^\d.]/g, ''))) || 0;

export default parseAmount;
