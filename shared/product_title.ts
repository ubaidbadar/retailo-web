/** A product as bills and receipts write it: two companies can make a "Plastic Emulsion", so the company comes first. */
export default function productTitle({ name, brand }: { name: string; brand?: string }) {
  return !brand || ` ${name.toLowerCase()} `.includes(` ${brand.toLowerCase()} `) ? name : `${brand} ${name}`;
}
