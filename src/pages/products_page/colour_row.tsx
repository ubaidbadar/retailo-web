import { ChevronDown, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';
import type { RowValues } from './colour_sizes';

interface ColourRowProps extends Pick<FormComponentProps, 'register' | 'errors'> {
  index: number;
  name: string;
  /** This colour's saved sizes, with their place in the form. */
  rows: { row: RowValues; at: number }[];
  seesCost: boolean;
  onRemove: () => void;
}

/** One saved colour: its code and name, and, when asked for, a price, cost, low mark or barcode of its own. */
export default function ColourRow({ index, name, rows, seesCost, onRemove, register, errors }: ColourRowProps) {
  const [open, setOpen] = useState(false);
  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex items-start gap-2">
        <div className="w-24 shrink-0">
          <Input aria-label={`Code of ${name}`} placeholder="Code" {...register(`colours.${index}.code`)} error={fieldError(errors, `colours.${index}.code`)} />
        </div>
        <div className="min-w-0 flex-1">
          <Input aria-label={`Colour of ${name}`} placeholder="Colour" dir="auto" {...register(`colours.${index}.colour`)} error={fieldError(errors, `colours.${index}.colour`)} />
        </div>
        <IconButton type="button" icon={Trash2} aria-label={`Remove ${name}`} onClick={onRemove} />
      </div>
      <Button type="button" variant="ghost" size="sm" icon={ChevronDown} aria-expanded={open} className="self-start" onClick={() => setOpen(!open)}>
        Only for this colour
      </Button>
      {open &&
        rows.map(({ row, at }) => (
          <div key={row._id} className="flex flex-col gap-2 rounded-card border border-border p-3">
            {row.packKey && <p className="text-sm font-medium text-ink"><bdi>{row.packKey}</bdi></p>}
            <div className="grid grid-cols-2 gap-3">
              <Input label="Price (Rs)" inputMode="decimal" {...register(`rows.${at}.price`)} />
              {seesCost && <Input label="Cost (Rs)" inputMode="decimal" {...register(`rows.${at}.cost`)} />}
              <Input label="Low when it reaches" inputMode="decimal" placeholder="Not watched" {...register(`rows.${at}.minStock`)} />
            </div>
            <Input label="Barcode" placeholder="Scan or type it" onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} {...register(`rows.${at}.barcode`)} />
          </div>
        ))}
    </li>
  );
}
