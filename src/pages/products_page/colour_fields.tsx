import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import Button from '../../ui/button';
import Input from '../../ui/input';
import Textarea from '../../ui/textarea';
import { readColours } from '../../utils/colours';
import fieldError from '../../utils/field_error';
import ColourRow from './colour_row';
import type { ColourValues, PackValues, RowValues } from './colour_sizes';

/** A long list gets a search box. */
const LONG = 12;
const nameOf = ({ code, colour }: ColourValues) => [code, colour].filter(Boolean).join(' ');

/** A product's colours or codes: a box to type more, and the saved ones one line each. The saved ones wait closed, a paint has dozens. */
export default function ColourFields({ label, control, register, errors }: Pick<FormComponentProps, 'control' | 'register' | 'errors'> & { label?: string }) {
  const { fields, remove } = useFieldArray({ control, name: 'colours', keyName: 'fieldId' });
  const [colours, rows, packs, typed]: [ColourValues[] | undefined, RowValues[] | undefined, PackValues[] | undefined, string | undefined] = useWatch({ control, name: ['colours', 'rows', 'packs', 'newColours'] }) as never;
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState('');
  const [asked, setAsked] = useState(false);
  const count = readColours(typed ?? '').length;
  const box = useRef<HTMLDivElement>(null);
  const listError = fieldError(errors, 'newColours');
  // The message sits under a tall box, where the Save bar would cover it.
  useEffect(() => {
    if (listError) box.current?.scrollIntoView({ block: 'end' });
  }, [listError]);
  const saved = fields as unknown as (ColourValues & { fieldId: string })[];
  // An error must never hide in a closed part.
  const open = opened || !saved.length || Boolean(listError || errors.colours);
  const adding = asked || !saved.length || count > 0 || Boolean(listError);
  const wanted = search.trim().toLowerCase();

  return (
    <>
      {saved.length > 0 && (
        <Button type="button" variant="ghost" size="sm" icon={open ? ChevronUp : ChevronDown} aria-expanded={open} className="-ms-3 self-start" onClick={() => setOpened(!open)}>
          {[label ? `${label}: ${saved.length}` : saved.length === 1 ? '1 colour' : `${saved.length} colours`, count > 0 && `${count} new`].filter(Boolean).join(', ')}
        </Button>
      )}
      {open && (
        <>
          {!adding && (
            <Button type="button" variant="ghost" size="sm" icon={Plus} className="-ms-3 self-start" onClick={() => setAsked(true)}>
              Add {label ? label.toLowerCase() : 'colours'}
            </Button>
          )}
          {adding && <div ref={box} className="scroll-mb-24">
            <Textarea
              label={saved.length ? `Add more: ${(label ?? 'Colours or codes').toLowerCase()}` : (label ?? 'Colours or codes')}
              dir="auto"
              autoFocus={asked}
              rows={saved.length ? 3 : 7}
              placeholder={'407 Mango Yellow\n408 Stunning Gold\nOff White'}
              {...register('newColours')}
              error={listError}
            />
            <p className="mt-1.5 text-sm text-muted">{count ? `${count} colour${count === 1 ? '' : 's'}. ` : ''}Write each one on its own line. A code, a colour, or both.</p>
          </div>}
          {saved.length > LONG && (
            <Input type="search" aria-label="Search colours" placeholder="Code or colour" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} />
          )}
          {saved.length > 0 && (
            <ul aria-label={label ?? 'Colours or codes'} className="shrink-0 divide-y divide-border overflow-hidden rounded-card bg-surface shadow-card">
              {saved.map((field, index) => {
                // As typed now, not as it was when the form opened.
                const name = nameOf(colours?.[index] ?? field);
                if (wanted && !name.toLowerCase().includes(wanted)) return null;
                return (
                  <ColourRow
                    key={field.fieldId}
                    index={index}
                    name={name}
                    packs={packs ?? []}
                    rows={(rows ?? []).flatMap((row, at) => (row.colourKey === field.key ? [{ row, at }] : []))}
                    onRemove={() => remove(index)}
                    register={register}
                    errors={errors}
                  />
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}
