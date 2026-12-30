import { Pencil } from 'lucide-react';
import { useParams } from 'react-router';
import { AddLink } from '../../components/add_button';
import Can from '../../components/can';
import FormDrawer from '../../components/form_drawer';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import PurchaseRow from '../../components/purchase_row';
import SkeletonList from '../../components/skeleton_list';
import SupplierFields from '../../components/supplier_fields';
import api from '../../config/api';
import PAYMENT_LABELS from '../../constants/payment_labels';
import supplierSchema from '../../constants/supplier_schema';
import useGet from '../../hooks/useGet';
import type Purchase from '../../types/purchase';
import type Supplier from '../../types/supplier';
import type SupplierEntry from '../../types/supplier_entry';
import IconButton from '../../ui/icon_button';
import formatPhone from '../../utils/format_phone';
import formatDate from '../../utils/format_date';
import formatRs from '../../utils/format_rs';
import purchaseChanged from '../../utils/purchase_changed';
import PaySupplier from './pay_supplier';

const LABELS: Record<SupplierEntry['type'], string> = { opening: 'Owed at the start', purchase: 'Purchase', payment: 'Paid', adjustment: 'Correction', reversal: 'Purchase cancelled' };

const labelOf = (entry: SupplierEntry) =>
  entry.type === 'purchase' ? `Purchase #${entry.purchaseNumber}` : entry.type === 'payment' && entry.method ? `Paid by ${PAYMENT_LABELS[entry.method]}` : LABELS[entry.type];

/** One supplier: what is owed, their khata line by line, and what was bought from them. */
export default function SupplierPage() {
  const { id = '' } = useParams();
  const { data: supplier, loading, get } = useGet<Supplier & { entries: SupplierEntry[] }>(`/suppliers/${id}`);
  const purchases = useGet<{ purchases: Purchase[] }>('/purchases', { params: { supplierId: id } });

  if (loading) return <SkeletonList rows={6} />;
  if (!supplier) return <LoadFailed what="this supplier" onRetry={() => get()} />;

  return (
    <>
      <PageHeader title={supplier.name} subtitle={supplier.phone && formatPhone(supplier.phone)} backTo="/suppliers" backLabel="Back to suppliers">
        <Can permission="purchases:manage">
          <FormDrawer
            title="Edit supplier"
            schema={supplierSchema.omit({ openingBalance: true })}
            defaultValues={{ name: supplier.name, phone: supplier.phone ?? '', notes: supplier.notes ?? '' }}
            onSave={(values) => api.patch(`/suppliers/${id}`, values).then(purchaseChanged)}
            fields={(form) => <SupplierFields {...form} />}
            component={({ open }) => <IconButton icon={Pencil} variant="outline" aria-label="Edit supplier" onClick={open} />}
          />
          <AddLink to={`/purchases/new?supplier=${id}`}>New purchase</AddLink>
        </Can>
      </PageHeader>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <section className="rounded-card bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <p>
              <span className="block text-sm text-muted">{supplier.balance < 0 ? 'Your advance with them' : 'You owe them'}</span>
              <span className="text-metric tabular-nums text-ink">{formatRs(Math.abs(supplier.balance))}</span>
            </p>
            <Can permission="purchases:pay">
              <PaySupplier supplier={supplier} />
            </Can>
          </div>
          {supplier.notes && <p dir="auto" className="border-b border-border py-3 text-sm text-body">{supplier.notes}</p>}
          {!supplier.entries.length && <p className="pt-4 text-sm text-muted">Nothing on their khata yet.</p>}
          <ul className="divide-y divide-border">
            {supplier.entries.map((entry) => (
              <li key={entry._id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block font-medium text-ink">{labelOf(entry)}</span>
                  <span className="block text-muted">{[formatDate(entry.createdAt), entry.by?.name, entry.note].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="shrink-0 text-end tabular-nums">
                  <span className={`block font-semibold ${entry.amount > 0 ? 'text-warning-800' : 'text-success-700'}`}>{entry.amount > 0 ? '+' : '−'}{formatRs(Math.abs(entry.amount))}</span>
                  <span className="block text-xs text-muted">Balance {formatRs(entry.balanceAfter)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-heading text-ink">Purchases</h2>
          {purchases.loading ? (
            <SkeletonList rows={3} />
          ) : purchases.data?.purchases.length ? (
            <ul className="flex flex-col gap-2">
              {purchases.data.purchases.map((purchase) => (
                <li key={purchase._id}>
                  <PurchaseRow purchase={purchase} onChanged={purchaseChanged} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nothing bought from them yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
