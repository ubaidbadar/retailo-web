import { useWatch } from 'react-hook-form';
import PAYMENT_LABELS from '../../../constants/payment_labels';
import PAYMENT_METHODS from '../../../constants/payment_methods';
import type FormComponentProps from '../../../types/form_component_props';
import Chips from '../../../ui/chips';
import Input from '../../../ui/input';
import Tabs from '../../../ui/tabs';
import fieldError from '../../../utils/field_error';
import parseAmount from '../../../utils/parse_amount';

const METHODS = PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }));
const STATUSES = [
  { value: 'paid', label: 'Paid' },
  { value: 'khata', label: 'Khata' },
];

/** Paid in full by one way, or on the customer's khata with as much as they pay now. Cash is picked to start with. */
export default function PaymentPicker(props: FormComponentProps) {
  const [status, method, paidNow] = useWatch({ control: props.control, name: ['paymentStatus', 'paymentMethod', 'paidNow'] });
  const khata = status === 'khata';
  const error = fieldError(props.errors, 'paymentStatus') ?? fieldError(props.errors, 'paymentMethod');

  return (
    <section aria-label="Payment" className="flex flex-col gap-3">
      <Tabs register={props.register} name="paymentStatus" label="Payment" options={STATUSES} value={status ?? 'paid'} fill showLabel />
      {khata && <Input label="Paid now (Rs)" inputMode="numeric" placeholder="0" {...props.register('paidNow')} error={fieldError(props.errors, 'paidNow')} />}
      {(!khata || parseAmount(paidNow) > 0) && (
        <Chips register={props.register} name="paymentMethod" label="Paid by" options={METHODS} value={method ?? 'cash'} wrap showLabel />
      )}
      {error && <p role="alert" className="text-sm font-medium text-danger-700">{error}</p>}
    </section>
  );
}
