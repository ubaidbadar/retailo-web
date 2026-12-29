import type FormComponentProps from '../types/form_component_props';
import Input from '../ui/input';
import Textarea from '../ui/textarea';
import fieldError from '../utils/field_error';

export default function SupplierFields({ register, errors, isNew = false }: Pick<FormComponentProps, 'register' | 'errors'> & { isNew?: boolean }) {
  return (
    <>
      <Input label="Name" dir="auto" required autoFocus placeholder="e.g. Lahore Sanitary Traders" {...register('name')} error={fieldError(errors, 'name')} />
      <Input label="Phone (optional)" type="tel" inputMode="tel" {...register('phone')} error={fieldError(errors, 'phone')} />
      {isNew && <Input label="You already owe them (Rs)" inputMode="numeric" placeholder="0" {...register('openingBalance')} error={fieldError(errors, 'openingBalance')} />}
      <Textarea label="Notes (optional)" dir="auto" rows={2} {...register('notes')} />
    </>
  );
}
