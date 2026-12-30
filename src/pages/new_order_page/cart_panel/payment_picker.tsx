import type { ReactNode } from 'react';
import { useWatch } from 'react-hook-form';
import PAYMENT_LABELS from '../../../constants/payment_labels';
import PAYMENT_METHODS from '../../../constants/payment_methods';
import type FormComponentProps from '../../../types/form_component_props';
import Input from '../../../ui/input';
import Select from '../../../ui/select';
import Tabs from '../../../ui/tabs';
import fieldError from '../../../utils/field_error';
import parseAmount from '../../../utils/parse_amount';

const METHODS = PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }));
const STATUSES = [
  { value: 'paid', label: 'Paid' },
  { value: 'khata', label: 'Khata' },
];

/**
 * Paid in full by one way, or on the customer's khata with as much as they pay now. Cash is picked to start with.
 * Only a khata needs to know who it is, so the customer is asked for there; one the sale was started for shows either way.
 */
export default function PaymentPicker({ customer, ...props }: FormComponentProps & { customer: ReactNode }) {
  const [status, paidNow, customerId, newPhone] = useWatch({ control: props.control, name: ['paymentStatus', 'paidNow', 'customerId', 'newPhone'] });
  const khata = status === 'khata';
  const known = Boolean(customerId || newPhone);
  // Goes as soon as the customer is picked, not only at the next Save bill.
  const error = (known ? undefined : fieldError(props.errors, 'paymentStatus')) ?? fieldError(props.errors, 'paymentMethod');

  return (
    <section aria-label="Payment" className="flex flex-col gap-4">
      <Tabs register={props.register} name="paymentStatus" label="Payment" options={STATUSES} value={status ?? 'paid'} fill />
      {(khata || known) && customer}
      {error && <p role="alert" className="text-sm font-medium text-danger-700">{error}</p>}
      {khata && <Input label="Paid now (Rs)" inputMode="numeric" placeholder="0" {...props.register('paidNow')} error={fieldError(props.errors, 'paidNow')} />}
      {(!khata || parseAmount(paidNow) > 0) && (
        <Select label="Paid by" options={METHODS} {...props.register('paymentMethod')} />
      )}
    </section>
  );
}
