import { Plus, X } from 'lucide-react';
import { useId } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';

const columns = 'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] gap-2';

interface PriceRowsProps extends Pick<FormComponentProps, 'control' | 'register' | 'errors'> {
  name: 'sizes' | 'packs';
  /** What this category calls a size ("Watt"), or nothing when its products have none. */
  sizeLabel?: string;
  /** Sizes its other products have. */
  known: string[];
}

/** What each size costs the customer, one line for each. A product with one price needs no size. */
export default function PriceRows({ name, sizeLabel, known, control, register, errors }: PriceRowsProps) {
  const listId = useId();
  const { fields, append, remove } = useFieldArray({ control, name, keyName: 'fieldId' });
  const typed: { name?: string }[] = useWatch({ control, name }) ?? [];
  const several = fields.length > 1;

  // Nothing to tell apart: only a price. A size it was saved with stays in sight.
  if (!sizeLabel && !several && !typed[0]?.name) {
    return <Input label="Price (Rs)" inputMode="decimal" required {...register(`${name}.0.price`)} error={fieldError(errors, `${name}.0.price`)} />;
  }

  const label = sizeLabel ?? 'Size';
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="sr-only">{label} and price</legend>
      <div aria-hidden="true" className={`${columns} text-sm font-medium text-ink`}>
        <span className="truncate">{label}</span>
        <span>Price (Rs)</span>
      </div>
      <datalist id={listId}>{known.map((value) => <option key={value} value={value} />)}</datalist>
      {(fields as unknown as { fieldId: string }[]).map((field, index) => {
        const at = (key: string) => ({ ...register(`${name}.${index}.${key}`), error: fieldError(errors, `${name}.${index}.${key}`) });
        const which = several ? ` ${index + 1}` : '';
        return (
          <div key={field.fieldId} className={`${columns} items-start`}>
            <Input aria-label={`${label}${which}`} dir="auto" list={listId} autoComplete="off" placeholder={several ? '' : 'Optional'} {...at('name')} />
            <Input aria-label={`Price${which}`} inputMode="decimal" aria-required {...at('price')} />
            {several && <IconButton type="button" icon={X} className="w-8!" aria-label={`Remove ${label.toLowerCase()} ${index + 1}`} onClick={() => remove(index)} />}
          </div>
        );
      })}
      <Button type="button" variant="ghost" size="sm" icon={Plus} className="self-start" onClick={() => append({ name: '', price: '', ...(name === 'sizes' && { stock: '', barcode: '' }) })}>
        Add another {label.toLowerCase()}
      </Button>
    </fieldset>
  );
}
