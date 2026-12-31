import { Trash2 } from 'lucide-react';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import Input from '../../ui/input';
import ListRow from '../../ui/list_row';
import Modal from '../../ui/modal/modal';
import Swatch from '../../ui/swatch';
import fieldError from '../../utils/field_error';
import formatRate from '../../utils/format_rate';
import parseRate from '../../utils/parse_rate';
import type { PackValues, RowValues } from './colour_sizes';

interface ColourRowProps extends Pick<FormComponentProps, 'register' | 'errors'> {
  index: number;
  name: string;
  packs: PackValues[];
  /** This colour's saved sizes, with their place in the form. */
  rows: { row: RowValues; at: number }[];
  onRemove: () => void;
}

/** One saved colour on one line, with a price of its own if it has one. A tap opens its code, name, prices and barcodes. */
export default function ColourRow({ index, name, packs, rows, onRemove, register, errors }: ColourRowProps) {
  const wrong = fieldError(errors, `colours.${index}.code`) ?? fieldError(errors, `colours.${index}.colour`);
  const own = rows.flatMap(({ row }) => {
    const price = parseRate(row.price);
    const usual = packs.find((pack) => pack.key === row.packKey)?.wasPrice;
    return usual === undefined || price === usual ? [] : [[row.packKey, formatRate(price)].filter(Boolean).join(' ')];
  });

  return (
    <Modal
      title={name || 'Colour'}
      component={({ open }) => (
        <ListRow
          leading={<Swatch name={name} />}
          title={<bdi>{name || 'No name'}</bdi>}
          subtitle={wrong ? <span className="text-danger-700">{wrong}</span> : own.length ? own.join(' · ') : undefined}
          onClick={open}
        />
      )}
      footer={(close) => (
        <>
          <Button type="button" variant="ghost" icon={Trash2} className="me-auto text-danger-700!" onClick={() => { close(); onRemove(); }}>Remove</Button>
          <Button type="button" onClick={close}>Done</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
          <Input label="Code" {...register(`colours.${index}.code`)} error={fieldError(errors, `colours.${index}.code`)} />
          <Input label="Colour" dir="auto" {...register(`colours.${index}.colour`)} error={fieldError(errors, `colours.${index}.colour`)} />
        </div>
        {rows.map(({ row, at }) => (
          <div key={row._id} className="grid grid-cols-2 gap-3">
            <Input label={row.packKey ? `${row.packKey}, Rs` : 'Price (Rs)'} inputMode="decimal" {...register(`rows.${at}.price`)} />
            <Input label="Barcode" aria-label={`${row.packKey} barcode`.trim()} placeholder="Optional" onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} {...register(`rows.${at}.barcode`)} />
          </div>
        ))}
      </div>
    </Modal>
  );
}
