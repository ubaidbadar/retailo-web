import api from '../../config/api';
import Can from '../../components/can';
import FormDrawer from '../../components/form_drawer';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import getCache from '../../store/get_cache';
import type ButtonProps from '../../types/button_props';
import type Customer from '../../types/customer';
import type KhataEntry from '../../types/khata_entry';
import Button from '../../ui/button';
import Input from '../../ui/input';
import Select from '../../ui/select';
import fieldError from '../../utils/field_error';
import formatRs from '../../utils/format_rs';
import toast from '../../utils/toast';
import paymentSchema from './payment_schema';

export default function RecordPayment({ customer, variant = 'primary' }: { customer: Customer; variant?: ButtonProps['variant'] }) {
  const owes = customer.khataBalance > 0;
  return (
    <Can permission="customers:khata">
      <FormDrawer
        title={`Payment from ${customer.name}`}
        schema={paymentSchema}
        defaultValues={{ amount: owes ? customer.khataBalance : '', method: 'cash' }}
        submitLabel="Record payment"
        onSave={(values) =>
          api
            .post(`/customers/${customer._id}/khata`, {
              type: 'payment',
              amount: Number(values.amount),
              method: values.method,
              note: values.note,
            })
            .then((res) => {
              const { customer: saved, ...entry } = res.data;
              toast.success(`${formatRs(Number(values.amount))} received from ${customer.name}`);
              // The Khata tab shows the payment at once, on top, without loading the list again.
              getCache.update<KhataEntry[]>(getCache.keyOf(`/customers/${customer._id}/khata`), (list) => (list ? [entry, ...list] : list));
              getCache.forget('/dashboard', '/cash');
              const balance = saved?.khataBalance ?? customer.khataBalance - Number(values.amount);
              getCache.update<Customer>(getCache.keyOf(`/customers/${customer._id}`), current => current && { ...current, khataBalance: balance });
              getCache.update<Customer[]>(getCache.keyOf('/customers'), list => list?.map(row => row._id === customer._id ? { ...row, khataBalance: balance } : row));
            })
        }
        fields={({ register, errors }) => (
          <>
            <Input label="Amount received (Rs)" inputMode="numeric" autoFocus required {...register('amount')} error={fieldError(errors, 'amount')} />
            <Select label="Paid by" options={PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }))} {...register('method')} />
            <Input label="Note (optional)" dir="auto" {...register('note')} error={fieldError(errors, 'note')} />
          </>
        )}
        component={({ open }) => <Button variant={owes ? variant : 'ghost'} className="shrink-0" onClick={open}>Record payment</Button>}
      />
    </Can>
  );
}
