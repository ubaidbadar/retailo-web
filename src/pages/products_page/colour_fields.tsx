import { useEffect, useRef } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import Textarea from '../../ui/textarea';
import { readColours } from '../../utils/colours';
import fieldError from '../../utils/field_error';
import ColourRow from './colour_row';
import type { ColourValues, RowValues } from './colour_sizes';

/** The list of a product's colours or codes: the saved ones one by one, and a box to type more. */
export default function ColourFields({ label, control, register, errors }: Pick<FormComponentProps, 'control' | 'register' | 'errors'> & { label?: string }) {
  const colours = useFieldArray({ control, name: 'colours', keyName: 'fieldId' });
  const rows: RowValues[] = useWatch({ control, name: 'rows' }) ?? [];
  const count = readColours(useWatch({ control, name: 'newColours' }) ?? '').length;
  const list = useRef<HTMLDivElement>(null);
  const listError = fieldError(errors, 'newColours');
  // The message sits under a tall box, where the Save bar would cover it.
  useEffect(() => {
    if (listError) list.current?.scrollIntoView({ block: 'end' });
  }, [listError]);
  const saved = colours.fields as unknown as (ColourValues & { fieldId: string })[];

  return (
    <>
      {saved.length > 0 && (
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold text-ink">{label ?? 'Colours or codes'}</legend>
          <ul className="divide-y divide-border">
            {saved.map((colour, index) => (
              <ColourRow
                key={colour.fieldId}
                index={index}
                name={[colour.code, colour.colour].filter(Boolean).join(' ')}
                rows={rows.flatMap((row, at) => (row.colourKey === colour.key ? [{ row, at }] : []))}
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
          label={saved.length ? `Add more: ${(label ?? 'Colours or codes').toLowerCase()}` : (label ?? 'Colours or codes')}
          dir="auto"
          rows={saved.length ? 3 : 7}
          placeholder={'407 Mango Yellow\n408 Stunning Gold\nOff White'}
          {...register('newColours')}
          error={listError}
        />
        <p className="mt-1.5 text-sm text-muted">{count ? `${count} colour${count === 1 ? '' : 's'}. ` : ''}Write each one on its own line. A code, a colour, or both.</p>
      </div>
    </>
  );
}
