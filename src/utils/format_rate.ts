const rate = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 });

/** The price of one unit, with paisas only when it has some: "Rs 35.5". Totals use formatRs. */
const formatRate = (amount: number) => `Rs ${rate.format(amount)}`;

export default formatRate;
