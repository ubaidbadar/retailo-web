import UNITS from '@shared/units';
import { useWatch } from 'react-hook-form';
import type FormComponentProps from '../../types/form_component_props';
import type MenuCategory from '../../types/menu_category';
import Input from '../../ui/input';
import Select from '../../ui/select';
import Textarea from '../../ui/textarea';
import Toggle from '../../ui/toggle';
import fieldError from '../../utils/field_error';
import ColourFields from './colour_fields';
import ProductPhotoField from './product_photo_field';
import SizeRows from './size_rows';

export default function ProductFields({ categories, isNew = false, ...form }: FormComponentProps & { categories: MenuCategory[]; isNew?: boolean }) {
  const { register, errors } = form;
  const byColour = useWatch({ control: form.control, name: 'byColour' }) === true;
  return (
    <>
      <Input label="Name" dir="auto" required autoFocus placeholder="e.g. PPR Elbow" {...register('name')} error={fieldError(errors, 'name')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" required placeholder="Pick a category" options={categories.map((category) => ({ value: category._id, label: category.name }))} {...register('categoryId')} error={fieldError(errors, 'categoryId')} />
        <Select label="Sold by" options={UNITS.map(({ value, label }) => ({ value, label }))} {...register('unit')} error={fieldError(errors, 'unit')} />
      </div>
      <Input label="Company or brand (optional)" dir="auto" placeholder="e.g. Sunrise" {...register('brand')} error={fieldError(errors, 'brand')} />
      {/* A saved product stays as it was made: its stock is counted that way. */}
      {isNew && <Toggle label="Comes in colours or codes" {...register('byColour')} />}
      {byColour ? <ColourFields {...form} /> : <SizeRows {...form} />}
      {isNew && byColour && <p className="text-sm text-muted">Save it, then use Count stock to enter how many you have of each.</p>}
      <ProductPhotoField {...form} />
      <Textarea label="Notes (optional)" rows={2} maxLength={200} {...register('description')} error={fieldError(errors, 'description')} />
      {!isNew && <Toggle label="Not sold any more" {...register('hidden')} />}
    </>
  );
}
