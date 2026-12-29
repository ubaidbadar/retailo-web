import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { PrinterPreviewContext } from '../../../hooks/usePreviewCalibration';
import type FormComponentProps from '../../../types/form_component_props';
import { buildPrintHtml } from '../../../utils/print_order';
import { printerCalibrationSchema, type printTarget } from '../../../utils/printer_calibration';
import ReceiptPreview, { EXAMPLE } from '../receipt_preview';

type Props = Pick<FormComponentProps, 'control'> & {
  target: Awaited<ReturnType<typeof printTarget>> | null | undefined;
  selected: 32 | 48;
};

/** A sample receipt as this Windows printer will print it, with the margins being edited. */
export default function PrinterPreview({ control, target, selected }: Props) {
  const [openedAt] = useState(() => new Date().toISOString());
  const calibration = useWatch({ control, name: 'calibration' });
  const draft = printerCalibrationSchema.safeParse(calibration);
  if (target === undefined) return <p className="text-sm text-muted">Checking Windows paper settings…</p>;
  if (!draft.success) return <p className="text-sm text-muted">Correct the margins to see the preview.</p>;

  const { printableMm, printableLeftMm } = target?.calibration ?? {};
  const width = target && printableMm !== undefined ? target.width : selected;
  const paper = width === 32 ? '58' : '80';

  return (
    <section className="flex min-w-0 flex-col gap-3 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-heading text-ink">Print preview</h3>
        <span className="text-sm text-muted">{printableMm ? 'Windows roll' : 'Sample width'} · {paper} mm</span>
      </div>
      {printableMm !== undefined && width !== selected && <p className="text-sm text-muted">The Windows roll width takes priority over the selected paper width.</p>}
      {!target && <p className="text-sm text-muted">Windows paper settings unavailable. This preview uses estimated margins.</p>}
      <div className="mx-auto w-full max-w-xs">
        <PrinterPreviewContext.Provider value={{ ...draft.data, printableMm, printableLeftMm }}>
          <ReceiptPreview html={buildPrintHtml({ ...EXAMPLE, createdAt: openedAt }, width)} paper={paper} />
        </PrinterPreviewContext.Provider>
      </div>
    </section>
  );
}
