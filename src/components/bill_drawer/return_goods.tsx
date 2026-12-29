import { Undo2 } from 'lucide-react';
import { useState } from 'react';
import { useWatch, type Control, type FieldValues } from 'react-hook-form';
import { allowsDecimals } from '@shared/units';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import type Order from '../../types/order';
import Button from '../../ui/button';
import Chips from '../../ui/chips';
import Input from '../../ui/input';
import Toggle from '../../ui/toggle';
import billChanged from '../../utils/bill_changed';
import fieldError from '../../utils/field_error';
import formatQty from '../../utils/format_qty';
import formatRs from '../../utils/format_rs';
import leftToReturn from '../../utils/left_to_return';
import returnValue from '../../utils/return_value';
import toast from '../../utils/toast';
import FormDrawer from '../form_drawer';
import returnSchema from './return_schema';

function GiveBack({ order, control }: { order: Order; control: Control<FieldValues> }) {
  const typed: unknown[] = useWatch({ control, name: 'qty' }) ?? [];
  const amount = returnValue(order, typed.map((value) => Number(value) || 0));
  return (
    <p className="flex justify-between rounded-control bg-sunken px-3 py-2.5 font-semibold text-ink">
      <span>Give back</span>
      <span className="tabular-nums">{formatRs(amount)}</span>
    </p>
  );
}

/** Goods brought back on a bill: how many of each, and how the money goes back. */
export default function ReturnGoods({ order }: { order: Order }) {
  // Names this return, so sending it again after a lost answer saves it once. The count makes the next one another.
  const [draft] = useState(() => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
  const methods = [
    ...(order.customerId ? [{ value: 'khata', label: 'Take off khata' }] : []),
    ...PAYMENT_METHODS.map((value) => ({ value: value as string, label: PAYMENT_LABELS[value] })),
  ];
  const start = order.paymentStatus === 'khata' && order.customerId ? 'khata' : 'cash';

  return (
    <FormDrawer
      title={`Return on bill #${order.dailyToken}`}
      schema={returnSchema(order)}
      defaultValues={{ qty: order.items.map(() => ''), method: start, damaged: false }}
      submitLabel="Save return"
      onSave={(values) => {
        const items = (values.qty as number[]).map((qty, line) => ({ line, qty })).filter((item) => item.qty > 0);
        return api.post<Order>(`/orders/${order._id}/return`, { items, method: values.method, restock: !values.damaged, note: values.note || undefined, clientId: `${draft}-${order.returns?.length ?? 0}` }).then((res) => {
          const back = (res.data.returnedTotal ?? 0) - (order.returnedTotal ?? 0);
          billChanged(res.data);
          toast.success(values.method === 'khata' ? `${formatRs(back)} taken off the khata` : `Give ${formatRs(back)} back to the customer`);
        });
      }}
      fields={({ register, errors, control }) => (
        <>
          <ul className="flex flex-col divide-y divide-border">
            {order.items.map((item, index) => {
              const left = leftToReturn(item);
              return (
                <li key={index} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink"><bdi>{item.name}</bdi></span>
                    <span className="block text-xs text-muted">{[item.sizeName, left ? `${formatQty(left, item.unit)} with the customer` : 'All came back'].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="w-28 shrink-0">
                    <Input aria-label={`How many ${item.name} came back`} inputMode={allowsDecimals(item.unit) ? 'decimal' : 'numeric'} placeholder="0" disabled={!left} {...register(`qty.${index}`)} error={fieldError(errors, `qty.${index}`)} />
                  </span>
                </li>
              );
            })}
          </ul>
          <GiveBack order={order} control={control} />
          <Chips register={register} name="method" label="Give the money back by" options={methods} value={start} wrap showLabel />
          <Toggle label="Damaged: do not put back in stock" {...register('damaged')} />
          <Input label="Note (optional)" dir="auto" {...register('note')} error={fieldError(errors, 'note')} />
        </>
      )}
      component={({ open }) => (
        <Button type="button" variant="outline" icon={Undo2} onClick={open}>
          Return goods
        </Button>
      )}
    />
  );
}
