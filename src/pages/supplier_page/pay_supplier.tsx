import { Banknote } from 'lucide-react';
import { z } from 'zod';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import type Supplier from '../../types/supplier';
import Button from '../../ui/button';
import Chips from '../../ui/chips';
import Input from '../../ui/input';
import amountField from '../../utils/amount_field';
import fieldError from '../../utils/field_error';
import formatRs from '../../utils/format_rs';
import purchaseChanged from '../../utils/purchase_changed';
import toast from '../../utils/toast';

const schema = z.object({
  amount: amountField.refine((amount) => amount > 0, 'Enter the amount'),
  method: z.enum(PAYMENT_METHODS),
  note: z.string().trim().max(200).optional(),
});

/** Money given to a supplier: off their khata and out of the cash book. */
export default function PaySupplier({ supplier }: { supplier: Supplier }) {
  return (
    <FormDrawer
      title={`Pay ${supplier.name}`}
      schema={schema}
      defaultValues={{ amount: supplier.balance > 0 ? supplier.balance : '', method: 'cash', note: '' }}
      submitLabel="Record payment"
      onSave={(values) =>
        api.post(`/suppliers/${supplier._id}/khata`, { type: 'payment', ...values }).then(() => {
          purchaseChanged();
          toast.success(`${formatRs(values.amount)} paid to ${supplier.name}`);
        })
      }
      fields={({ register, errors }) => (
        <>
          <Input label="Amount (Rs)" inputMode="numeric" required autoFocus {...register('amount')} error={fieldError(errors, 'amount')} />
          <Chips register={register} name="method" label="Paid by" options={PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }))} value="cash" wrap showLabel />
          <Input label="Note (optional)" dir="auto" {...register('note')} error={fieldError(errors, 'note')} />
        </>
      )}
      component={({ open }) => <Button icon={Banknote} onClick={open}>Pay</Button>}
    />
  );
}
