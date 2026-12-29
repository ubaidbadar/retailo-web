import LogoField from '../../components/logo_field';
import type FormComponentProps from '../../types/form_component_props';
import Input from '../../ui/input';
import Toggle from '../../ui/toggle';
import fieldError from '../../utils/field_error';

export default function RestaurantFields(props: FormComponentProps) {
  const { register, errors } = props;
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <LogoField {...props} />
      <Input label="Store name" dir="auto" required {...register('restaurantName')} error={fieldError(errors, 'restaurantName')} />
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <Toggle label="Allow bargained prices" {...register('orderActions.customPrices')} />
        <p className="text-sm text-muted">People who may give discounts can change the price of a product on a bill.</p>
      </div>
    </div>
  );
}
