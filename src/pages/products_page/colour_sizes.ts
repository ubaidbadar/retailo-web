import parseRate from '../../utils/parse_rate';

export interface PackValues {
  /** What it was called when the form opened; not set for a new one. */
  key?: string;
  name: string;
  price: number;
  cost?: number;
  minStock: number;
  /** What most colours had when the form opened. */
  wasPrice?: number;
  wasMinStock?: number;
}
export interface ColourValues {
  key?: string;
  code: string;
  colour: string;
}
/** A saved colour in one pack, as typed. */
export interface RowValues {
  _id: string;
  colourKey: string;
  packKey: string;
  price: string;
  cost?: string;
  wasCost?: number;
  minStock: string;
  barcode: string;
}

/**
 * The sizes to save: every colour in every pack. A colour follows its pack's price and low mark until it has its own, and
 * keeps its id, so bills and stock go on pointing at it when it is renamed. Its cost comes from purchases: it is only
 * sent when it was typed here, or had none.
 */
export default function colourSizes({ packs, colours, rows }: { packs: PackValues[]; colours: ColourValues[]; rows: RowValues[] }) {
  return colours.flatMap(({ key, code, colour }) =>
    packs.map((pack) => {
      const row = key === undefined || pack.key === undefined ? undefined : rows.find((entry) => entry.colourKey === key && entry.packKey === pack.key);
      const parts = { name: '', code, colour, pack: pack.name };
      if (!row) return { ...parts, price: pack.price, minStock: pack.minStock, ...(pack.cost && { cost: pack.cost }) };
      const typed = parseRate(row.price);
      const low = parseRate(row.minStock);
      const cost = parseRate(row.cost);
      const costed = cost !== (row.wasCost ?? 0) ? cost : cost ? undefined : pack.cost || undefined;
      return {
        ...parts,
        _id: row._id,
        price: typed === pack.wasPrice ? pack.price : typed,
        minStock: low === pack.wasMinStock ? pack.minStock : low,
        barcode: row.barcode.trim(),
        ...(costed !== undefined && { cost: costed }),
      };
    }),
  );
}
