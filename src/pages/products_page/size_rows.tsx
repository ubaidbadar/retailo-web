import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useWatch } from 'react-hook-form';
import useCan from '../../hooks/useCan';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';

/**
 * What is priced and counted: one row for a plain product, more for sizes or colours. Stock is typed only for a new row;
 * after that it changes by selling, buying and counting.
 */
export default function SizeRows({ control, register, errors }: Pick<FormComponentProps, 'control' | 'register' | 'errors'>) {
  const seesCost = useCan('menu:cost');
  const { fields, append, remove } = useFieldArray({ control, name: 'sizes' });
  const unit = useWatch({ control, name: 'unit' }) ?? 'pc';
  const saved: { _id?: string }[] = useWatch({ control, name: 'sizes' }) ?? [];
  const several = fields.length > 1;

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold text-ink">{several ? 'Sizes or colours' : 'Price and stock'}</legend>
      {fields.map((field, index) => {
        const isNew = !saved[index]?._id;
        const at = (name: string) => ({ ...register(`sizes.${index}.${name}`), error: fieldError(errors, `sizes.${index}.${name}`) });
        return (
          <div key={field.id} className={several ? 'flex flex-col gap-3 rounded-card border border-border p-3' : 'flex flex-col gap-3'}>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Input label={several ? `Size or colour ${index + 1}` : 'Size or colour (optional)'} dir="auto" placeholder="e.g. 1/2 inch, White" {...at('name')} />
              </div>
              {several && <IconButton type="button" icon={Trash2} aria-label={`Remove size ${index + 1}`} onClick={() => remove(index)} />}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label={`Price per ${unit} (Rs)`} inputMode="decimal" required {...at('price')} />
              {seesCost && <Input label={`Cost per ${unit} (Rs)`} inputMode="decimal" {...at('cost')} />}
              {isNew && <Input label="In stock now" inputMode="decimal" placeholder="0" {...at('stock')} />}
              <Input label="Low when it reaches" inputMode="decimal" placeholder="Not watched" {...at('minStock')} />
            </div>
            <Input label="Barcode" placeholder="Scan or type it" onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} {...at('barcode')} />
          </div>
        );
      })}
      <Button type="button" variant="ghost" size="sm" icon={Plus} className="self-start" onClick={() => append({ name: '', price: '', stock: '', minStock: '', barcode: '', ...(seesCost && { cost: '' }) })}>
        Add another size or colour
      </Button>
      {typeof errors.sizes?.message === 'string' && <p className="text-sm text-danger-700">{errors.sizes.message}</p>}
    </fieldset>
  );
}
