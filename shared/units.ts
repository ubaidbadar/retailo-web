/** How a product is sold. Units that are measured (feet, kg, litres…) may be sold in parts like 2.5. */
const UNITS = [
  { value: 'pc', label: 'Piece', decimals: false },
  { value: 'set', label: 'Set', decimals: false },
  { value: 'pair', label: 'Pair', decimals: false },
  { value: 'box', label: 'Box', decimals: false },
  { value: 'packet', label: 'Packet', decimals: false },
  { value: 'dozen', label: 'Dozen', decimals: true },
  { value: 'bucket', label: 'Bucket', decimals: false },
  { value: 'gallon', label: 'Gallon', decimals: true },
  { value: 'litre', label: 'Litre', decimals: true },
  { value: 'kg', label: 'Kilogram', decimals: true },
  { value: 'bag', label: 'Bag', decimals: false },
  { value: 'ft', label: 'Foot', decimals: true },
  { value: 'm', label: 'Metre', decimals: true },
  { value: 'length', label: 'Length (pipe)', decimals: true },
  { value: 'roll', label: 'Roll', decimals: false },
] as const;

export type Unit = (typeof UNITS)[number]['value'];

export const UNIT_VALUES = UNITS.map((unit) => unit.value) as [Unit, ...Unit[]];

/** May this unit be sold in parts (2.5 ft)? Pieces, boxes and the like are always whole. */
export const allowsDecimals = (unit: string | undefined) => UNITS.find((entry) => entry.value === unit)?.decimals ?? false;

export default UNITS;
