import { ChevronDown, ChevronUp } from 'lucide-react';
import { useId, useState } from 'react';
import { useWatch } from 'react-hook-form';
import UNITS from '@shared/units';
import type FormComponentProps from '../../types/form_component_props';
import getCache from '../../store/get_cache';
import type Menu from '../../types/menu';
import type MenuCategory from '../../types/menu_category';
import Button from '../../ui/button';
import Input from '../../ui/input';
import Select from '../../ui/select';
import Textarea from '../../ui/textarea';
import Toggle from '../../ui/toggle';
import { filtersOf, isOwn, labelOf } from '../../utils/category_filters';
import fieldError from '../../utils/field_error';
import knownValues from '../../utils/known_values';
import ColourFields from './colour_fields';
import PriceRows from './price_rows';
import ProductPhotoField from './product_photo_field';

/**
 * What most products need fits on one screen; the rest waits under "More details". It asks for what tells the products of
 * the picked category apart, in the owner's words: a bulb has a Watt and a Holder, a paint colours and sizes.
 */
export default function ProductFields({ categories, isNew = false, ...form }: FormComponentProps & { categories: MenuCategory[]; isNew?: boolean }) {
  const { register, errors, control } = form;
  const [open, setOpen] = useState(false);
  const byColour = useWatch({ control, name: 'byColour' }) === true;
  const sizes: { _id?: string; name?: string }[] = useWatch({ control, name: 'sizes' }) ?? [];
  const listId = useId();
  const categoryId: string = useWatch({ control, name: 'categoryId' }) ?? '';
  const category = categories.find((entry) => entry._id === categoryId);
  const brand: string = useWatch({ control, name: 'brand' }) ?? '';
  const items = (getCache.get(getCache.keyOf('/menu')) as Menu | undefined)?.items ?? [];
  const companyLabel = labelOf(category, 'company');
  const colourLabel = labelOf(category, 'colour');
  const own = filtersOf(category).filter((filter) => isOwn(filter.key));
  // An error must never hide in a closed part.
  const more = open || sizes.some((_, index) => fieldError(errors, `sizes.${index}.stock`) || fieldError(errors, `sizes.${index}.barcode`)) || Boolean(errors.description);

  return (
    <>
      <Input label="Name" dir="auto" required autoFocus placeholder="e.g. PPR Elbow" {...register('name')} error={fieldError(errors, 'name')} />
      {/* The category first: it decides what else is asked. */}
      <div className="grid grid-cols-2 gap-3">
        <Select label="Category" required placeholder="Pick one" options={categories.map((entry) => ({ value: entry._id, label: entry.name }))} {...register('categoryId')} error={fieldError(errors, 'categoryId')} />
        {/* What was typed before this category stopped asking for it stays in sight. */}
        {(companyLabel || brand) && (
          <div>
            <Input label={companyLabel ?? 'Company'} dir="auto" list={`${listId}-company`} autoComplete="off" placeholder="Optional" {...register('brand')} error={fieldError(errors, 'brand')} />
            <datalist id={`${listId}-company`}>{knownValues(items, categoryId, 'company').map((value) => <option key={value} value={value} />)}</datalist>
          </div>
        )}
        {own.map(({ key, label }) => (
          <div key={key}>
            <Input label={label} dir="auto" list={`${listId}-${key}`} autoComplete="off" placeholder="Optional" {...register(`details.${key}`)} error={fieldError(errors, `details.${key}`)} />
            <datalist id={`${listId}-${key}`}>{knownValues(items, categoryId, key).map((value) => <option key={value} value={value} />)}</datalist>
          </div>
        ))}
      </div>
      {/* A saved product stays as it was made: its stock is counted that way. */}
      {isNew && (colourLabel || byColour) && <Toggle label={!colourLabel || colourLabel === 'Colour' ? 'Comes in colours or codes' : `Comes in more than one ${colourLabel.toLowerCase()}`} {...register('byColour')} />}
      <PriceRows key={byColour ? 'packs' : 'sizes'} name={byColour ? 'packs' : 'sizes'} sizeLabel={category ? labelOf(category, 'size') : 'Size'} known={knownValues(items, categoryId, 'size')} control={control} register={register} errors={errors} />
      {byColour && <ColourFields {...form} label={!colourLabel || colourLabel === 'Colour' ? undefined : colourLabel} />}
      <Button type="button" variant="ghost" size="sm" icon={more ? ChevronUp : ChevronDown} aria-expanded={more} className="-ms-3 self-start" onClick={() => setOpen(!more)}>
        More details
      </Button>
      {more && (
        <>
          <Select label="Sold by" options={UNITS.map(({ value, label }) => ({ value, label }))} {...register('unit')} error={fieldError(errors, 'unit')} />
          {!byColour &&
            sizes.map((size, index) => (
              <div key={index} className="grid auto-cols-fr grid-flow-col gap-3">
                {/* After the first save, stock changes by selling, buying and counting. */}
                {!size._id && <Input label={size.name ? `${size.name}, in stock` : 'In stock now'} inputMode="decimal" placeholder="0" {...register(`sizes.${index}.stock`)} error={fieldError(errors, `sizes.${index}.stock`)} />}
                <Input label={size.name && size._id ? `${size.name}, barcode` : 'Barcode'} placeholder="Optional" onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} {...register(`sizes.${index}.barcode`)} error={fieldError(errors, `sizes.${index}.barcode`)} />
              </div>
            ))}
          <ProductPhotoField {...form} />
          <Textarea label="Notes (optional)" rows={2} maxLength={200} {...register('description')} error={fieldError(errors, 'description')} />
          {!isNew && <Toggle label="Not sold any more" {...register('hidden')} />}
        </>
      )}
      {isNew && byColour && <p className="text-sm text-muted">Save it, then use Count stock to enter how many you have of each.</p>}
    </>
  );
}
