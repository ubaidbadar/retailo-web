import { ClipboardCheck } from 'lucide-react';
import { z } from 'zod';
import { allowsDecimals } from '@shared/units';
import FormDrawer from '../../components/form_drawer';
import api from '../../config/api';
import type MenuItem from '../../types/menu_item';
import Button from '../../ui/button';
import Input from '../../ui/input';
import fieldError from '../../utils/field_error';
import formatQty from '../../utils/format_qty';
import qtyField from '../../utils/qty_field';
import toast from '../../utils/toast';
import { hasColours } from '../../utils/colours';
import CountColours from './count_colours';

interface CountStockProps {
  product: MenuItem;
  onSaved: (product: MenuItem) => void;
}

const schema = (product: MenuItem) =>
  z.object({
    counted: z.array(z.union([z.literal('').transform(() => null), qtyField])).superRefine((values, ctx) =>
      values.forEach((value, index) => {
        if (value !== null && !allowsDecimals(product.unit) && !Number.isInteger(value)) ctx.addIssue({ code: 'custom', path: [index], message: 'Whole numbers only' });
      }),
    ),
    note: z.string().trim().max(200).optional(),
  });

/** Sets the stock to what is really on the shelf. A size left empty is not changed. */
export default function CountStock({ product, onSaved }: CountStockProps) {
  return (
    <FormDrawer
      title={`Count ${product.name}`}
      schema={schema(product)}
      defaultValues={{ counted: product.sizes.map(() => ''), note: '' }}
      submitLabel="Save the count"
      onSave={async (values) => {
        const counts = (values.counted as (number | null)[]).flatMap((counted, index) => (counted === null ? [] : [{ itemId: product._id, sizeId: product.sizes[index]!._id, counted }]));
        if (!counts.length) return;
        const { data } = await api.post<{ items: MenuItem[]; changed: number }>('/menu/stock/count', { counts, note: values.note || undefined });
        if (data.items[0]) onSaved(data.items[0]);
        toast.success(data.changed ? 'Stock corrected' : 'The count matches the stock');
      }}
      fields={({ register, errors }) => (
        <>
          <p className="text-sm text-muted">Type how many are on the shelf. Leave a size empty if you did not count it.</p>
          {hasColours(product) ? <CountColours product={product} register={register} errors={errors} /> : product.sizes.map((size, index) => (
            <Input
              key={size._id}
              label={`${size.name || 'On the shelf'} (now ${formatQty(size.stock, product.unit)})`}
              inputMode={allowsDecimals(product.unit) ? 'decimal' : 'numeric'}
              autoFocus={index === 0}
              {...register(`counted.${index}`)}
              error={fieldError(errors, `counted.${index}`)}
            />
          ))}
          <Input label="Why it was different (optional)" dir="auto" placeholder="e.g. two were broken" {...register('note')} error={fieldError(errors, 'note')} />
        </>
      )}
      component={({ open }) => (
        <Button type="button" variant="outline" icon={ClipboardCheck} onClick={open}>
          Count stock
        </Button>
      )}
    />
  );
}
