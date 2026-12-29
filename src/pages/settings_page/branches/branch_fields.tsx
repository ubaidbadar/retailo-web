import type FormComponentProps from '../../../types/form_component_props';
import Input from '../../../ui/input';
import fieldError from '../../../utils/field_error';

type BranchFieldsProps = Pick<FormComponentProps, 'register' | 'errors'>;

export default function BranchFields({ register, errors }: BranchFieldsProps) {
  return (
    <>
      <Input label="Shop or market" dir="auto" required placeholder="e.g. Main shop, Katchery Bazar" {...register('name')} error={fieldError(errors, 'name')} />
      <Input label="Street address" dir="auto" placeholder="e.g. Shop 12, Katchery Road" {...register('address')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Area" dir="auto" placeholder="e.g. Satellite Town" {...register('area')} />
        <Input label="City" dir="auto" placeholder="e.g. Sargodha" {...register('city')} />
      </div>
      <Input label="Phone (optional)" type="tel" inputMode="tel" {...register('phone')} error={fieldError(errors, 'phone')} />
    </>
  );
}
