import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import AddSupplier from '../../components/add_supplier';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import SkeletonList from '../../components/skeleton_list';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import PAYMENT_METHODS from '../../constants/payment_methods';
import useCan from '../../hooks/useCan';
import useGet from '../../hooks/useGet';
import type FormComponentProps from '../../types/form_component_props';
import type Menu from '../../types/menu';
import type Purchase from '../../types/purchase';
import type Supplier from '../../types/supplier';
import Button from '../../ui/button';
import Chips from '../../ui/chips';
import Form from '../../ui/form';
import Input from '../../ui/input';
import Select from '../../ui/select';
import calcPurchase from '../../utils/calc_purchase';
import fieldError from '../../utils/field_error';
import formatRs from '../../utils/format_rs';
import parseAmount from '../../utils/parse_amount';
import purchaseChanged from '../../utils/purchase_changed';
import toast from '../../utils/toast';
import upsertById from '../../utils/upsert_by_id';
import PurchaseLines from './purchase_lines';
import purchaseSchema from './schema';

function Totals({ control }: Pick<FormComponentProps, 'control'>) {
  const [items, discount, extra, paid] = useWatch({ control, name: ['items', 'discount', 'extra', 'paid'] });
  const { total } = calcPurchase(items ?? [], discount, extra);
  return (
    <dl className="grid grid-cols-2 gap-y-1.5 text-sm">
      <dt className="text-lg font-semibold text-ink">Total</dt>
      <dd className="text-end text-lg font-semibold tabular-nums text-ink">{formatRs(total)}</dd>
      <dt className="text-muted">Goes on their khata</dt>
      <dd className="text-end tabular-nums text-body">{formatRs(Math.max(0, total - parseAmount(paid)))}</dd>
    </dl>
  );
}

/** Entering a supplier's bill: the goods go on the shelf and what is not paid goes on the supplier's khata. */
export default function NewPurchasePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const menu = useGet<Menu>('/menu');
  const suppliers = useGet<Supplier[]>('/suppliers');
  const canPay = useCan('purchases:pay');
  // Names this purchase, so sending it again after a lost answer saves it once.
  const [clientId] = useState(() => `purchase-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

  if (!menu.data || !suppliers.data) {
    if (menu.loading || suppliers.loading) return <SkeletonList rows={6} />;
    return <LoadFailed what="the products and suppliers" onRetry={() => { menu.get(); suppliers.get(); }} />;
  }
  const products = menu.data;
  const list = suppliers.data;

  return (
    <>
      <PageHeader title="New purchase" backTo="/purchases" backLabel="Back to purchases" />
      <Form
        className="grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"
        schema={purchaseSchema}
        defaultValues={{ supplierId: params.get('supplier') ?? '', billNo: '', items: [], discount: '', extra: '', paid: '', method: 'cash', note: '' }}
        noValidate
        onSubmit={({ data, onSuccess, onError }) =>
          api
            .post<Purchase>('/purchases', { ...data, items: data.items.map(({ itemId, sizeId, qty, cost, price }: { itemId: string; sizeId: string; qty: number; cost: number; price?: number }) => ({ itemId, sizeId, qty, cost, ...(price ? { price } : {}) })), clientId })
            .then((res) => {
              onSuccess('');
              purchaseChanged();
              toast.success(`Purchase #${res.data.number} saved. The stock is updated.`);
              navigate('/purchases', { replace: true });
            })
            .catch(onError)
        }
        component={(props) => (
          <>
            <div className="flex min-w-0 flex-col gap-5 rounded-card bg-surface p-4 shadow-card sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col items-start gap-1">
                  <div className="w-full">
                    <Select key={list.length} label="Supplier" required placeholder="Pick the supplier" options={list.map((supplier) => ({ value: supplier._id, label: supplier.name }))} {...props.register('supplierId')} error={fieldError(props.errors, 'supplierId')} />
                  </div>
                  <AddSupplier
                    onAdded={(supplier) => window.setTimeout(() => props.setValue('supplierId', supplier._id, { shouldValidate: true }))}
                    component={({ open }) => <Button type="button" variant="ghost" size="sm" icon={Plus} onClick={open}>New supplier</Button>}
                  />
                </div>
                <Input label="Their bill number (optional)" {...props.register('billNo')} error={fieldError(props.errors, 'billNo')} />
              </div>
              <PurchaseLines {...props} menu={products} onAdded={(product) => menu.update((current) => current && { ...current, items: upsertById(current.items, product) })} />
            </div>
            <div className="flex flex-col gap-4 rounded-card bg-surface p-4 shadow-card sm:p-5 lg:sticky lg:top-5">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Discount (Rs)" inputMode="numeric" placeholder="0" {...props.register('discount')} error={fieldError(props.errors, 'discount')} />
                <Input label="Carriage (Rs)" inputMode="numeric" placeholder="0" {...props.register('extra')} error={fieldError(props.errors, 'extra')} />
              </div>
              <p className="-mt-2 text-xs text-muted">Both are shared over the products, so each one shows what it really cost.</p>
              {canPay && (
                <>
                  <Input label="Paid now (Rs)" inputMode="numeric" placeholder="0" {...props.register('paid')} error={fieldError(props.errors, 'paid')} />
                  <Chips register={props.register} name="method" label="Paid by" options={PAYMENT_METHODS.map((value) => ({ value, label: PAYMENT_LABELS[value] }))} value="cash" wrap showLabel />
                </>
              )}
              <Input label="Note (optional)" dir="auto" {...props.register('note')} error={fieldError(props.errors, 'note')} />
              <Totals control={props.control} />
              {props.error && <p role="alert" className="text-sm font-medium text-danger-700">{props.error}</p>}
              <Button type="submit" size="lg" disabled={props.loading} aria-busy={props.loading}>{props.loading ? 'Saving…' : 'Save purchase'}</Button>
            </div>
          </>
        )}
      />
    </>
  );
}
