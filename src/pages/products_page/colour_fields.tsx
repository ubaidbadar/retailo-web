import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import useCan from '../../hooks/useCan';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import Textarea from '../../ui/textarea';
import { readColours } from '../../utils/colours';
import fieldError from '../../utils/field_error';
import ColourRow from './colour_row';
import type { ColourValues, RowValues } from './colour_sizes';

/** A product in colours or codes: each size priced once for all of them, then the list of colours. */
export default function ColourFields({ control, register, errors }: Pick<FormComponentProps, 'control' | 'register' | 'errors'>) {
  const seesCost = useCan('menu:cost');
  const packs = useFieldArray({ control, name: 'packs', keyName: 'fieldId' });
  const colours = useFieldArray({ control, name: 'colours', keyName: 'fieldId' });
  const rows: RowValues[] = useWatch({ control, name: 'rows' }) ?? [];
  const count = readColours(useWatch({ control, name: 'newColours' }) ?? '').length;
  const several = packs.fields.length > 1;
  const list = useRef<HTMLDivElement>(null);
  const listError = fieldError(errors, 'newColours');
  // The message sits under a tall box, where the Save bar would cover it.
  useEffect(() => {
    if (listError) list.current?.scrollIntoView({ block: 'end' });
  }, [listError]);
  const saved = colours.fields as unknown as (ColourValues & { fieldId: string })[];

  return (
    <>
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 text-sm font-semibold text-ink">{several ? 'Sizes and prices' : 'Price'}</legend>
        {(packs.fields as unknown as { fieldId: string; key?: string; uncosted?: boolean }[]).map((field, index) => {
          const at = (name: string) => ({ ...register(`packs.${index}.${name}`), error: fieldError(errors, `packs.${index}.${name}`) });
          return (
            <div key={field.fieldId} className={several ? 'flex flex-col gap-3 rounded-card border border-border p-3' : 'flex flex-col gap-3'}>
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <Input label={several ? `Size ${index + 1}` : 'Size (optional)'} dir="auto" placeholder="e.g. Small, Gallon, 1/2 inch" {...at('name')} />
                </div>
                {several && <IconButton type="button" icon={Trash2} aria-label={`Remove size ${index + 1}`} onClick={() => packs.remove(index)} />}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Price (Rs)" inputMode="decimal" required {...at('price')} />
                {seesCost && (field.key === undefined || field.uncosted) && <Input label={field.uncosted ? 'Cost, where it has none' : 'Cost (Rs)'} inputMode="decimal" {...at('cost')} />}
                <Input label="Low when it reaches" inputMode="decimal" placeholder="Not watched" {...at('minStock')} />
              </div>
            </div>
          );
        })}
        <Button type="button" variant="ghost" size="sm" icon={Plus} className="self-start" onClick={() => packs.append({ name: '', price: '', minStock: '', ...(seesCost && { cost: '' }) })}>
          Add another size
        </Button>
      </fieldset>

      {saved.length > 0 && (
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold text-ink">Colours or codes</legend>
          <ul className="divide-y divide-border">
            {saved.map((colour, index) => (
              <ColourRow
                key={colour.fieldId}
                index={index}
                name={[colour.code, colour.colour].filter(Boolean).join(' ')}
                rows={rows.flatMap((row, at) => (row.colourKey === colour.key ? [{ row, at }] : []))}
                seesCost={seesCost}
                onRemove={() => colours.remove(index)}
                register={register}
                errors={errors}
              />
            ))}
          </ul>
        </fieldset>
      )}
      <div ref={list} className="scroll-mb-24">
        <Textarea
          label={saved.length ? 'Add more colours or codes' : 'Colours or codes'}
          dir="auto"
          rows={saved.length ? 3 : 7}
          placeholder={'407 Mango Yellow\n408 Stunning Gold\nOff White'}
          {...register('newColours')}
          error={listError}
        />
        <p className="mt-1.5 text-sm text-muted">{count ? `${count} colour${count === 1 ? '' : 's'}. ` : ''}Write each one on its own line. Only a code or only a colour is fine too.</p>
      </div>
    </>
  );
}
