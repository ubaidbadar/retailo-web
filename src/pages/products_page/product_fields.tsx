import UNITS from '@shared/units';
import type FormComponentProps from '../../types/form_component_props';
import type MenuCategory from '../../types/menu_category';
import Input from '../../ui/input';
import Select from '../../ui/select';
import Textarea from '../../ui/textarea';
import Toggle from '../../ui/toggle';
import fieldError from '../../utils/field_error';
import ProductPhotoField from './product_photo_field';
import SizeRows from './size_rows';

export default function ProductFields({ categories, isNew = false, ...form }: FormComponentProps & { categories: MenuCategory[]; isNew?: boolean }) {
  const { register, errors } = form;
  return (
    <>
      <Input label="Name" dir="auto" required autoFocus placeholder="e.g. PPR Elbow" {...register('name')} error={fieldError(errors, 'name')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" required placeholder="Pick a category" options={categories.map((category) => ({ value: category._id, label: category.name }))} {...register('categoryId')} error={fieldError(errors, 'categoryId')} />
        <Select label="Sold by" options={UNITS.map(({ value, label }) => ({ value, label }))} {...register('unit')} error={fieldError(errors, 'unit')} />
      </div>
      <Input label="Brand (optional)" dir="auto" {...register('brand')} error={fieldError(errors, 'brand')} />
      <SizeRows {...form} />
      <ProductPhotoField {...form} />
      <Textarea label="Notes (optional)" rows={2} maxLength={200} {...register('description')} error={fieldError(errors, 'description')} />
      {!isNew && <Toggle label="Not sold any more" {...register('hidden')} />}
    </>
  );
}
