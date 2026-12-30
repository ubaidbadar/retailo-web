/** What tells one size of a product from another: its maker's code, its colour and its size. A plain size has only a name. */
export interface SizeParts {
  /** The maker's code for the colour or model, e.g. 407. Two companies may use the same one. */
  code?: string;
  colour?: string;
  /** e.g. Large, Gallon or 3/29. */
  pack?: string;
}

/** "407 Mango Yellow". */
export const colourName = ({ code, colour }: SizeParts) => [code, colour].filter(Boolean).join(' ');

/** "407 Mango Yellow · Large", the way bills, receipts and stock history write it. */
export default function sizeName(parts: SizeParts) {
  return [colourName(parts), parts.pack].filter(Boolean).join(' · ');
}
