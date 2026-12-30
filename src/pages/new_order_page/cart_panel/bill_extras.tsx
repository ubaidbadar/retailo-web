import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import useCan from '../../../hooks/useCan';
import type FormComponentProps from '../../../types/form_component_props';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import calcTotals from '../../../utils/calc_totals';
import fieldError from '../../../utils/field_error';
import formatRs from '../../../utils/format_rs';
import parseAmount from '../../../utils/parse_amount';
import DeliverySection from './delivery_section';

/** A discount and a delivery are the exception, so each hides behind its word until it is asked for; a bill that has one shows it. */
export default function BillExtras(props: FormComponentProps) {
  const { control, register, errors, setValue } = props;
  const canDiscount = useCan('orders:discount');
  const [discount, items, type] = useWatch({ control, name: ['discount', 'items', 'type'] });
  const entered = parseAmount(discount);
  const applied = calcTotals(items ?? [], entered, 0).discount;
  const error = fieldError(errors, 'discount');
  const [open, setOpen] = useState(false);

  const delivery = type === 'delivery';
  const expanded = open || Boolean(Number(discount)) || Boolean(error);
  const field = register('discount');
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <DeliverySection {...props} />
      {canDiscount && expanded && (
        <>
          <Input
            label="Discount (Rs)"
            inputMode="numeric"
            autoFocus={open}
            {...field}
            // Left empty, it folds back to the link.
            onBlur={(event) => {
              void field.onBlur(event);
              if (!event.target.value.trim()) setOpen(false);
            }}
            error={error}
          />
          {entered > applied && (
            <p role="status" className="text-xs text-muted">
              Only {formatRs(applied)} can be applied; discounts cannot exceed the subtotal.
            </p>
          )}
        </>
      )}
      {((canDiscount && !expanded) || !delivery) && (
        <div className="flex min-h-control flex-wrap items-center gap-x-5">
          {canDiscount && !expanded && <Button type="button" variant="primaryLink" icon={Plus} className="text-sm" onClick={() => setOpen(true)}>Discount</Button>}
          {!delivery && <Button type="button" variant="primaryLink" icon={Plus} className="text-sm" onClick={() => setValue('type', 'delivery', { shouldDirty: true })}>Delivery</Button>}
        </div>
      )}
    </div>
  );
}
