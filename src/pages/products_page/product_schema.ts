import { z } from 'zod';
import { UNIT_VALUES } from '@shared/units';
import { readColours } from '../../utils/colours';
import qtyField from '../../utils/qty_field';
import rateField from '../../utils/rate_field';
import requiredText from '../../utils/required_text';
import colourSizes, { type RowValues } from './colour_sizes';

// A product needs a price: a blank box is an error, not Rs 0.
const price = z.union([z.number(), z.string().trim().min(1, 'Enter the price')]).pipe(rateField);

const sizeRow = z.object({
  _id: z.string().optional(),
  name: z.string().trim().max(90),
  price,
  /** Only for a size that is new. */
  stock: qtyField.optional(),
  barcode: z.string().trim().max(60).optional(),
});

const fields = {
  name: requiredText('Enter the product name').pipe(z.string().max(80)),
  brand: z.string().trim().max(60).default(''),
  categoryId: requiredText('Pick a category'),
  unit: z.enum(UNIT_VALUES),
  photo: z.string().nullish(),
  description: z.string().trim().max(200).default(''),
  hidden: z.boolean().default(false),
  /** What it says for the owner's own filters; an empty one is left out. */
  details: z
    .record(z.string(), z.string().trim().max(40, 'Use a shorter one'))
    .default({})
    .transform((values) => Object.entries(values).flatMap(([key, value]) => (value ? [{ key, value }] : []))),
};

/** Only sizes. One size needs no name; several need one each, and no two names or barcodes the same. */
const inSizes = z.object({
  ...fields,
  byColour: z.literal(false),
  sizes: z
    .array(sizeRow)
    .min(1, 'Add a price')
    .superRefine((sizes, ctx) => {
      const names = new Set<string>();
      const codes = new Set<string>();
      sizes.forEach((size, index) => {
        const name = size.name.toLowerCase();
        if (sizes.length > 1 && !name) ctx.addIssue({ code: 'custom', path: [index, 'name'], message: 'Name this size' });
        else if (names.has(name)) ctx.addIssue({ code: 'custom', path: [index, 'name'], message: 'Two sizes have this name' });
        if (size.barcode && codes.has(size.barcode)) ctx.addIssue({ code: 'custom', path: [index, 'barcode'], message: 'Used above' });
        names.add(name);
        if (size.barcode) codes.add(size.barcode);
      });
    }),
});

const MOST_SIZES = 500;

/** Colours or codes, each in every pack. It is saved as sizes too, one for each colour and pack. */
const inColours = z
  .object({
    ...fields,
    byColour: z.literal(true),
    packs: z.array(
      z.object({
        key: z.string().optional(),
        name: z.string().trim().max(20),
        price,
        wasPrice: z.number().optional(),
      }),
    ),
    colours: z.array(z.object({ key: z.string().optional(), code: z.string().trim().max(20, 'Use a shorter code'), colour: z.string().trim().max(40, 'Use a shorter name') })),
    newColours: z.string().default(''),
    rows: z.custom<RowValues[]>(),
  })
  .transform(({ byColour: _by, packs, colours: saved, newColours, rows, ...product }, ctx) => {
    const issue = (message: string, ...path: (string | number)[]) => ctx.addIssue({ code: 'custom', path, message });
    const packNames = new Set<string>();
    packs.forEach((pack, index) => {
      const name = pack.name.toLowerCase();
      if (packs.length > 1 && !name) issue('Name this size', 'packs', index, 'name');
      else if (packNames.has(name)) issue('Two sizes have this name', 'packs', index, 'name');
      packNames.add(name);
    });

    const added = readColours(newColours);
    const colours = [...saved, ...added];
    if (!colours.length) issue('Type at least one colour or code', 'newColours');
    else if (colours.length * packs.length > MOST_SIZES) issue(`That is ${colours.length * packs.length} colours and sizes. One product can have ${MOST_SIZES}.`, 'newColours');
    const long = added.find((entry) => entry.code.length > 20 || entry.colour.length > 40);
    if (long) issue(`“${[long.code, long.colour].filter(Boolean).join(' ')}” is too long`, 'newColours');
    const seen = new Set<string>();
    colours.forEach(({ code, colour }, index) => {
      const own = index < saved.length;
      const at: (string | number)[] = own ? ['colours', index, 'code'] : ['newColours'];
      if (!code && !colour) return issue('Type a code or a colour', ...at);
      // A code is one colour; without one, the colour itself is.
      const id = (code || colour).toLowerCase();
      if (seen.has(id)) issue(own ? 'Used above' : `${code ? `Code ${code}` : colour} is there twice`, ...at);
      seen.add(id);
    });
    return { ...product, sizes: colourSizes({ packs, colours, rows: rows ?? [] }) };
  });

const productSchema = z.discriminatedUnion('byColour', [inSizes, inColours]);

export default productSchema;
