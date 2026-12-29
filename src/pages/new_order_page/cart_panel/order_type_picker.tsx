import { useWatch } from 'react-hook-form';
import ORDER_TYPE_LABELS from '../../../constants/order_type_labels';
import ORDER_TYPES from '../../../constants/order_types';
import type FormComponentProps from '../../../types/form_component_props';
import Tabs from '../../../ui/tabs';
import DeliveryFields from './delivery_fields';

const TYPES = ORDER_TYPES.map((value) => ({ value, label: ORDER_TYPE_LABELS[value] }));

/** Sold over the counter, or sent to the customer with an address and a fee. */
export default function OrderTypePicker(props: FormComponentProps) {
  const type = useWatch({ control: props.control, name: 'type', defaultValue: 'takeaway' });
  return (
    <section aria-label="Counter or delivery" className="flex flex-col gap-3">
      <Tabs register={props.register} name="type" label="Counter or delivery" options={TYPES} value={type} fill />
      {type === 'delivery' && <DeliveryFields {...props} />}
    </section>
  );
}
