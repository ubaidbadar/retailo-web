import { Download } from 'lucide-react';
import SectionCard from '../../components/section_card';
import SheetButton from '../../components/sheet_button';
import PRODUCT_COLUMNS from '../../constants/product_columns';
import type ParsedSheet from '../../types/parsed_sheet';
import Button from '../../ui/button';
import { downloadCsv } from '../../utils/products_csv';
import toast from '../../utils/toast';

const EXAMPLE = [
  PRODUCT_COLUMNS.map((column) => column.title),
  ['Emulsion paint', 'Matt Emulsion', 'Your Paint Company', 'Piece', '401', 'Off White', 'Quarter', '1150', '900', '6', '2', '', ''],
  ['Emulsion paint', 'Matt Emulsion', 'Your Paint Company', 'Piece', '401', 'Off White', 'Gallon', '3600', '3000', '4', '1', '', ''],
  ['Pipes', 'PPRC Pipe', 'Your Pipe Company', 'Length', '', '', '20 mm', '420', '350', '65', '10', '', ''],
  ['Taps', 'Basin Mixer', '', 'Piece', '', '', '', '7850', '6500', '4', '1', '', ''],
];

/** Where the list comes from, and how it should look. */
export default function ListPicker({ onRead }: { onRead: (sheet: ParsedSheet) => void }) {
  return (
    <SectionCard title="Pick your product list" description="One row for each size or colour. New categories are made for you.">
      <div className="flex flex-wrap gap-3">
        <SheetButton keepBlank onRead={onRead} />
        <Button size="lg" variant="outline" icon={Download} onClick={() => downloadCsv('products-example.csv', EXAMPLE).catch(() => toast.error('Could not make the file. Try again.'))}>
          Get an example file
        </Button>
      </div>
      <p className="mt-4 text-sm text-muted">Must have: Category, Product, Price. Can have: Company, Unit, Code, Colour, Size, Cost, Stock, Low stock at, Barcode, Description.</p>
    </SectionCard>
  );
}
