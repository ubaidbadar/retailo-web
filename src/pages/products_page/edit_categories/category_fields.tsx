import { Plus } from 'lucide-react';
import { useFieldArray, useWatch } from 'react-hook-form';
import type FormComponentProps from '../../../types/form_component_props';
import type { CategoryFilter } from '../../../types/menu_category';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import Toggle from '../../../ui/toggle';
import fieldError from '../../../utils/field_error';

interface CategoryFieldsProps extends FormComponentProps {
  maxPriority: number;
}

const MOST = 12;

/** A category's name, place and filters: what tells its products apart, in the words the store uses for them. */
export default function CategoryFields({ register, errors, control, maxPriority }: CategoryFieldsProps) {
  const { fields, append } = useFieldArray({ control, name: 'filters', keyName: 'fieldId' });
  const filters: CategoryFilter[] = useWatch({ control, name: 'filters' }) ?? [];
  const asked = ['Name', ...filters.filter((filter) => filter.on && filter.label?.trim()).map((filter) => filter.label.trim()), 'Price'];

  return (
    <>
      <Input label="Name" required autoFocus placeholder="e.g. Pipes" {...register('name')} error={fieldError(errors, 'name')} />
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="text-sm font-semibold text-ink">Filters</legend>
        <p className="mt-1 text-sm text-muted">Turn on what tells these products apart. Rename one to suit them, like Size to Watt.</p>
        {fields.map((field, index) => (
          <div key={field.fieldId} className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <Input aria-label={`Filter ${index + 1}`} dir="auto" placeholder="e.g. Holder" {...register(`filters.${index}.label`)} error={fieldError(errors, `filters.${index}.label`)} />
            </div>
            <Toggle className="py-2.5" aria-label={`Use ${filters[index]?.label || 'this filter'}`} {...register(`filters.${index}.on`)} />
          </div>
        ))}
        {fields.length < MOST && (
          <Button type="button" variant="ghost" size="sm" icon={Plus} className="self-start" onClick={() => append({ key: `x${Math.random().toString(36).slice(2, 10)}`, label: '', on: true }, { focusName: `filters.${fields.length}.label` })}>
            Add your own filter
          </Button>
        )}
        <p className="rounded-control bg-sunken px-3.5 py-3 text-sm text-body">
          <span className="block font-medium text-ink">Adding a product here will ask for</span>
          {asked.join(', ')}
        </p>
      </fieldset>
      <Input label="Display priority" type="number" min={1} max={maxPriority} step={1} required {...register('priority')} error={fieldError(errors, 'priority')} />
      <p className="-mt-2 text-sm text-muted">Lower numbers come first.</p>
    </>
  );
}
