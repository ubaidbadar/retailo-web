/** Amounts are whole rupees stored as integers. Change the locale here to change grouping everywhere. */
const LOCALE = 'en-PK';

const rupees = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

/** "Rs 5,450"; below zero "−Rs 5,450". */
const formatRs = (amount: number) => `${Math.round(amount) < 0 ? '−' : ''}Rs ${rupees.format(Math.abs(Math.round(amount)))}`;

export default formatRs;
