import { FileSpreadsheet } from 'lucide-react';
import type { ChangeEvent } from 'react';
import type ParsedSheet from '../types/parsed_sheet';
import Button from '../ui/button';
import readSheet from '../utils/read_sheet';
import toast from '../utils/toast';

interface SheetButtonProps {
  onRead: (sheet: ParsedSheet) => void;
  keepBlank?: boolean;
}

/** Picks a list to import. It is read here in the browser; nothing is sent yet. */
export default function SheetButton({ onRead, keepBlank }: SheetButtonProps) {
  const read = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) readSheet(file, { keepBlank }).then(onRead, (error: Error) => toast.error(error.message));
  };

  return (
    <Button as="label" size="lg" icon={FileSpreadsheet} className="cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
      Choose a CSV or Excel file
      <input type="file" accept=".csv,.xlsx,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={read} />
    </Button>
  );
}
