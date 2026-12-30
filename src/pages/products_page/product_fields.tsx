import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import UNITS from '@shared/units';
import type FormComponentProps from '../../types/form_component_props';
import type MenuCategory from '../../types/menu_category';
import Button from '../../ui/button';
import Input from '../../ui/input';
import Select from '../../ui/select';
import Textarea from '../../ui/textarea';
import Toggle from '../../ui/toggle';
import fieldError from '../../utils/field_error';
import ColourFields from './colour_fields';
import PriceRows from './price_rows';
import ProductPhotoField from './product_photo_field';

/** What most products need fits on one screen; the rest waits under "More details". */
export default function ProductFields({ categories, isNew = false, ...form }: FormComponentProps & { categories: MenuCategory[]; isNew?: boolean }) {
  const { register, errors, control } = form;
  const [open, setOpen] = useState(false);
  const byColour = useWatch({ control, name: 'byColour' }) === true;
  const sizes: { _id?: string; name?: string }[] = useWatch({ control, name: 'sizes' }) ?? [];
  // An error must never hide in a closed part.
  const more = open || sizes.some((_, index) => fieldError(errors, `sizes.${index}.stock`) || fieldError(errors, `sizes.${index}.barcode`)) || Boolean(errors.description);

  return (
    <>
      <Input label="Name" dir="auto" required autoFocus placeholder="e.g. PPR Elbow" {...register('name')} error={fieldError(errors, 'name')} />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Company" dir="auto" placeholder="Optional" {...register('brand')} error={fieldError(errors, 'brand')} />
        <Select label="Category" required placeholder="Pick one" options={categories.map((category) => ({ value: category._id, label: category.name }))} {...register('categoryId')} error={fieldError(errors, 'categoryId')} />
      </div>
      {/* A saved product stays as it was made: its stock is counted that way. */}
      {isNew && <Toggle label="Comes in colours or codes" {...register('byColour')} />}
      <PriceRows key={byColour ? 'packs' : 'sizes'} name={byColour ? 'packs' : 'sizes'} control={control} register={register} errors={errors} />
      {byColour && <ColourFields {...form} />}
      <Button type="button" variant="ghost" size="sm" icon={more ? ChevronUp : ChevronDown} aria-expanded={more} className="self-start" onClick={() => setOpen(!more)}>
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
