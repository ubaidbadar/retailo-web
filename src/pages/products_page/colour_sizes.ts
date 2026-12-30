import parseRate from '../../utils/parse_rate';

export interface PackValues {
  /** What it was called when the form opened; not set for a new one. */
  key?: string;
  name: string;
  price: number;
  /** What most colours sold for when the form opened. */
  wasPrice?: number;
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
  barcode: string;
}

/**
 * The sizes to save: every colour in every pack. A colour follows its pack's price until it has its own, and keeps its
 * id, so bills and stock go on pointing at it when it is renamed.
 */
export default function colourSizes({ packs, colours, rows }: { packs: PackValues[]; colours: ColourValues[]; rows: RowValues[] }) {
  return colours.flatMap(({ key, code, colour }) =>
    packs.map((pack) => {
      const row = key === undefined || pack.key === undefined ? undefined : rows.find((entry) => entry.colourKey === key && entry.packKey === pack.key);
      const size = { name: '', code, colour, pack: pack.name, price: pack.price };
      if (!row) return size;
      const own = parseRate(row.price);
      return { ...size, _id: row._id, price: own === pack.wasPrice ? pack.price : own, barcode: row.barcode.trim() };
    }),
  );
}
