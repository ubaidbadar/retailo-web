import { Trash2 } from 'lucide-react';
import { useFieldArray, useWatch } from 'react-hook-form';
import productTitle from '@shared/product_title';
import { allowsDecimals } from '@shared/units';
import lineTotal from '@shared/quantity';
import FormDrawer from '../../components/form_drawer';
import ProductSearch from '../../components/product_search';
import api from '../../config/api';
import useCan from '../../hooks/useCan';
import type FormComponentProps from '../../types/form_component_props';
import type Menu from '../../types/menu';
import type MenuItem from '../../types/menu_item';
import type MenuSize from '../../types/menu_size';
import IconButton from '../../ui/icon_button';
import Input from '../../ui/input';
import { hasColours } from '../../utils/colours';
import fieldError from '../../utils/field_error';
import formatRate from '../../utils/format_rate';
import formatRs from '../../utils/format_rs';
import parseRate from '../../utils/parse_rate';
import toast from '../../utils/toast';
import ProductFields from '../products_page/product_fields';
import { newProductValues } from '../products_page/product_form_values';
import productSchema from '../products_page/product_schema';

interface PurchaseLinesProps extends FormComponentProps {
  menu: Menu;
  onAdded: (product: MenuItem) => void;
}

/** The goods on the supplier's bill: how many, what one cost, and a new selling price when it should change. */
export default function PurchaseLines({ menu, onAdded, control, register, errors }: PurchaseLinesProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const lines: { qty?: string; cost?: string }[] = useWatch({ control, name: 'items' }) ?? [];
  const canEditProducts = useCan('menu:update');
  const typed = fields as unknown as { id: string; sizeId: string; name: string; sizeName?: string; unit: MenuItem['unit']; now: number }[];

  const add = (product: MenuItem, size: MenuSize) => {
    if (typed.some((line) => line.sizeId === size._id)) return toast.info(`${product.name} is already on this purchase`);
    append(
      { itemId: product._id, sizeId: size._id, name: productTitle(product), sizeName: size.name || undefined, unit: product.unit, qty: '', cost: size.cost ? String(size.cost) : '', price: '', now: size.price },
      { focusName: `items.${typed.length}.qty` },
    );
  };

  const search = (addNew?: (text: string) => void) => <ProductSearch menu={menu} onPick={add} onAddNew={addNew} />;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-heading text-ink">Products</h2>
      {canEditProducts && menu.categories.length ? (
        <FormDrawer
          title="Add product"
          schema={productSchema}
          defaultValues={newProductValues('', true)}
          submitLabel="Save and add to the purchase"
          onSave={(values) =>
            api.post<MenuItem>('/menu/items', values).then((res) => {
              onAdded(res.data);
              // Of several colours nobody knows yet which came: they are searched one by one.
              if (hasColours(res.data)) toast.success(`${res.data.name} is saved. Now search the colours or codes you bought.`);
              else add(res.data, res.data.sizes[0]!);
            })
          }
          fields={(form) => <ProductFields isNew categories={menu.categories} {...form} />}
          component={({ open }) => search(open)}
        />
      ) : (
        search()
      )}
      {!typed.length && <p className={`text-sm ${errors.items ? 'text-danger-700' : 'text-muted'}`} role={errors.items ? 'alert' : undefined}>{fieldError(errors, 'items') ?? 'Search or scan the products you bought.'}</p>}
      <ul className="flex flex-col gap-3">
        {typed.map((line, index) => (
          <li key={line.id} className="flex flex-col gap-3 rounded-card border border-border p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-sm font-medium text-ink">
                <bdi>{line.name}</bdi>
                {line.sizeName && <span className="block text-xs font-normal text-muted"><bdi>{line.sizeName}</bdi></span>}
              </p>
              <span className="flex shrink-0 items-center gap-1">
                <span className="text-sm font-semibold tabular-nums text-ink">{formatRs(lineTotal({ qty: Number(lines[index]?.qty) || 0, price: parseRate(lines[index]?.cost) }))}</span>
                <IconButton type="button" icon={Trash2} size="sm" aria-label={`Remove ${line.name}`} onClick={() => remove(index)} />
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Input label={`Quantity (${line.unit})`} inputMode={allowsDecimals(line.unit) ? 'decimal' : 'numeric'} required {...register(`items.${index}.qty`)} error={fieldError(errors, `items.${index}.qty`)} />
              <Input label={`Cost of one ${line.unit}`} inputMode="decimal" required {...register(`items.${index}.cost`)} error={fieldError(errors, `items.${index}.cost`)} />
              {canEditProducts && <Input label={`New selling price (now ${formatRate(line.now)})`} inputMode="decimal" placeholder="No change" {...register(`items.${index}.price`)} error={fieldError(errors, `items.${index}.price`)} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
