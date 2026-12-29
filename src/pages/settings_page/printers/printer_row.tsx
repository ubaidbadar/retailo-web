import { Pencil } from 'lucide-react';
import FormDrawer from '../../../components/form_drawer';
import api from '../../../config/api';
import type PrintAgent from '../../../types/print_agent';
import type Printer from '../../../types/printer';
import Badge from '../../../ui/badge';
import IconButton from '../../../ui/icon_button';
import toast from '../../../utils/toast';
import PrinterFields from './printer_fields';
import printerHealth from './printer_health';
import printerSchema from './printer_schema';

interface PrinterRowProps {
  agent: PrintAgent;
  now: number;
  printer: Printer;
  onSaved: (agent: PrintAgent) => void;
}

/** "Receipts · 80 mm". */
const summary = (printer: Printer) => [printer.prints.length ? 'Receipts' : 'Not used yet', printer.width === 32 ? '58 mm' : '80 mm'].join(' · ');

export default function PrinterRow({ agent, now, printer, onSaved }: PrinterRowProps) {
  const health = printerHealth(printer, agent.printerStatuses, now);
  return (
    <li className="flex min-h-14 items-center justify-between gap-2 py-2 ps-5 pe-3 sm:ps-6 sm:pe-4">
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <bdi className="truncate font-medium text-ink">{printer.label || printer.systemName}</bdi>
          {health && <Badge variant={health.variant}>{health.label}</Badge>}
        </span>
        {printer.label && printer.label !== printer.systemName && <bdi className="block break-all text-sm text-muted">{printer.systemName}</bdi>}
        <span className="block truncate text-sm text-muted">{summary(printer)}</span>
      </span>
      <FormDrawer
        title={printer.systemName}
        schema={printerSchema}
        defaultValues={{ calibration: printer.calibration ?? { darkerText: true }, label: printer.label, width: printer.width, prints: printer.prints }}
        onSave={(values) =>
          api.patch<PrintAgent>(`/print-agents/${agent._id}/printers/${encodeURIComponent(printer.systemName)}`, { ...printerSchema.parse(values), copies: printer.copies }).then((res) => {
            if (!res.data.printers.find(p => p.systemName === printer.systemName)?.calibration) {
              throw Error('Printer layout could not be saved. Try again after the server updates.');
            }
            onSaved(res.data);
            toast.success('Printer saved');
          })
        }
        fields={(form) => <PrinterFields {...form} />}
        component={({ open }) => <IconButton icon={Pencil} aria-label={`Edit ${printer.label || printer.systemName}`} onClick={open} />}
      />
    </li>
  );
}
