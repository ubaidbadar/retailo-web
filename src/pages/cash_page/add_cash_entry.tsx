import { useState } from 'react';
import { z } from 'zod';
import AddButton from '../../components/add_button';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import Chips from '../../ui/chips';
import Input from '../../ui/input';
import Select from '../../ui/select';
import amountField from '../../utils/amount_field';
import fieldError from '../../utils/field_error';
import requiredText from '../../utils/required_text';
import toast from '../../utils/toast';

const schema = z.object({
  type: z.enum(['expense', 'in', 'out']),
  amount: amountField.refine((amount) => amount > 0, 'Enter the amount'),
  method: z.enum(PAYMENT_METHODS),
  note: requiredText('Say what it was for').pipe(z.string().max(200)),
});
const TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'in', label: 'Cash put in' },
  { value: 'out', label: 'Cash taken out' },
];

/** Money that moved without a bill. An expense lowers the profit; cash put in or taken out only changes the drawer. */
export default function AddCashEntry({ onSaved }: { onSaved: () => void }) {
  const [draft, setDraft] = useState(0);
  const [started] = useState(() => `cash-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
  return (
    <FormDrawer
      title="Add to the cash book"
      schema={schema}
      defaultValues={{ type: 'expense', amount: '', method: 'cash', note: '' }}
      onSave={(values) =>
        api.post('/cash', { ...values, clientId: `${started}-${draft}` }).then(() => {
          setDraft(draft + 1);
          toast.success('Saved in the cash book');
          onSaved();
        })
      }
      fields={({ register, errors }) => (
        <>
          <Chips register={register} name="type" label="What was it?" options={TYPES} value="expense" wrap showLabel />
          <Input label="Amount (Rs)" inputMode="numeric" required autoFocus {...register('amount')} error={fieldError(errors, 'amount')} />
          <Input label="For what" dir="auto" required placeholder="e.g. Rent, tea, owner took home" {...register('note')} error={fieldError(errors, 'note')} />
          <Select label="By" options={PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }))} {...register('method')} />
        </>
      )}
      component={({ open }) => <AddButton onClick={open}>Add entry</AddButton>}
    />
  );
}
