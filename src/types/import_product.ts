import type { Unit } from '@shared/units';
import type { SizeParts } from '@shared/size_name';

/** A product as `POST /menu/bulk` takes it, with its category's name. */
export default interface ImportProduct {
  category: string;
  name: string;
  brand: string;
  unit: Unit;
  description: string;
  sizes: (SizeParts & { name: string; price: number; cost?: number; stock: number; minStock?: number; barcode?: string })[];
}
