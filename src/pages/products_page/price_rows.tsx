import { Plus, X } from 'lucide-react';
import { useFieldArray } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';

const columns = 'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] gap-2';

/** What each size costs the customer, one line for each. A product with one price needs no size. */
export default function PriceRows({ name, control, register, errors }: Pick<FormComponentProps, 'control' | 'register' | 'errors'> & { name: 'sizes' | 'packs' }) {
  const { fields, append, remove } = useFieldArray({ control, name, keyName: 'fieldId' });
  const several = fields.length > 1;
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="sr-only">Sizes and prices</legend>
      <div aria-hidden="true" className={`${columns} text-sm font-medium text-ink`}>
        <span>Size</span>
        <span>Price (Rs)</span>
      </div>
      {(fields as unknown as { fieldId: string }[]).map((field, index) => {
        const at = (key: string) => ({ ...register(`${name}.${index}.${key}`), error: fieldError(errors, `${name}.${index}.${key}`) });
        const which = several ? ` ${index + 1}` : '';
        return (
          <div key={field.fieldId} className={`${columns} items-start`}>
            <Input aria-label={`Size${which}`} dir="auto" placeholder={several ? 'e.g. Large' : 'Optional'} {...at('name')} />
            <Input aria-label={`Price${which}`} inputMode="decimal" aria-required {...at('price')} />
            {several && <IconButton type="button" icon={X} className="w-8!" aria-label={`Remove size ${index + 1}`} onClick={() => remove(index)} />}
          </div>
        );
      })}
      <Button type="button" variant="ghost" size="sm" icon={Plus} className="self-start" onClick={() => append({ name: '', price: '', ...(name === 'sizes' && { stock: '', barcode: '' }) })}>
        Add another size
      </Button>
    </fieldset>
  );
}
