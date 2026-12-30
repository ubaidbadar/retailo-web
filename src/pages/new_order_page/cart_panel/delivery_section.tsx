import { useWatch } from 'react-hook-form';
import type FormComponentProps from '../../../types/form_component_props';
import Button from '../../../ui/button';
import DeliveryFields from './delivery_fields';

/** The address, rider and fee of a bill that is sent to the customer. Most are sold over the counter and have none. */
export default function DeliverySection(props: FormComponentProps) {
  const type = useWatch({ control: props.control, name: 'type', defaultValue: 'takeaway' });
  if (type !== 'delivery') return null;
  return (
    <section aria-label="Delivery" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Delivery</h3>
        <Button type="button" variant="ghost" size="sm" className="-me-3" onClick={() => props.setValue('type', 'takeaway', { shouldDirty: true })}>Remove</Button>
      </div>
      <DeliveryFields {...props} />
    </section>
  );
}
