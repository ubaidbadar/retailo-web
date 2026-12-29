import { X } from 'lucide-react';
import api from '../../config/api';
import CANCEL_REASON_LABELS from '../../constants/cancel_reason_labels';
import type Order from '../../types/order';
import Button from '../../ui/button';
import Chips from '../../ui/chips';
import FieldError from '../../ui/field_error';
import Textarea from '../../ui/textarea';
import billChanged from '../../utils/bill_changed';
import toast from '../../utils/toast';
import FormDrawer from '../form_drawer';
import cancelSchema from './cancel_schema';

const REASONS = Object.entries(CANCEL_REASON_LABELS).map(([value, label]) => ({ value, label }));

/** Undoes a bill made by mistake today: the goods go back on the shelf and the khata is corrected. */
export default function CancelBill({ order }: { order: Order }) {
  return (
    <FormDrawer
      title={`Cancel bill #${order.dailyToken}?`}
      schema={cancelSchema}
      submitLabel="Cancel this bill"
      busyLabel="Cancelling…"
      onSave={(values) =>
        api.post<Order>(`/orders/${order._id}/cancel`, { reason: values.reason, note: values.note || undefined }).then((res) => {
          billChanged(res.data);
          toast.success(`Bill #${order.dailyToken} cancelled`);
        })
      }
      fields={({ register, errors }) => (
        <>
          <p className="text-sm text-body">Its goods go back into stock and it is not counted in sales. If the customer paid, give the money back. For goods that come back later, use Return instead.</p>
          <div className="flex flex-col gap-1.5">
            <Chips register={register} name="reason" label="Why?" options={REASONS} value="" wrap showLabel />
            <FieldError>{errors.reason?.message as string | undefined}</FieldError>
          </div>
          <Textarea label="Note" placeholder="Anything worth remembering" maxLength={200} className="min-h-20" {...register('note')} error={errors.note?.message as string | undefined} />
        </>
      )}
      component={({ open }) => (
        <Button type="button" variant="danger" icon={X} onClick={open}>
          Cancel bill
        </Button>
      )}
    />
  );
}
