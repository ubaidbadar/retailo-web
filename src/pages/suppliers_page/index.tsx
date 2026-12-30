import { Truck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import AddButton from '../../components/add_button';
import AddSupplier from '../../components/add_supplier';
import Can from '../../components/can';
import EmptyState from '../../components/empty_state';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import SearchInput from '../../components/search_input';
import SkeletonList from '../../components/skeleton_list';
import useGet from '../../hooks/useGet';
import type Supplier from '../../types/supplier';
import formatPhone from '../../utils/format_phone';
import formatRs from '../../utils/format_rs';

/** Who the store buys from, and what it owes each of them. */
export default function SuppliersPage() {
  const { data, loading, get } = useGet<Supplier[]>('/suppliers');
  const [search, setSearch] = useState('');
  const owed = (data ?? []).reduce((sum, supplier) => sum + Math.max(0, supplier.balance), 0);
  const q = search.toLowerCase();
  const shown = (data ?? []).filter((supplier) => supplier.name.toLowerCase().includes(q) || (supplier.phone && (supplier.phone.includes(q) || (q.replace(/\D/g, '') && formatPhone(supplier.phone).replace('-', '').includes(q.replace(/\D/g, ''))))));

  return (
    <>
      <PageHeader title="Suppliers" subtitle={data ? `You owe ${formatRs(owed)} in all` : undefined}>
        <Can permission="purchases:manage">
          <AddSupplier component={({ open }) => <AddButton onClick={open}>Add supplier</AddButton>} />
        </Can>
      </PageHeader>
      {loading ? (
        <SkeletonList rows={6} />
      ) : !data ? (
        <LoadFailed what="the suppliers" onRetry={() => get()} />
      ) : !data.length ? (
        <EmptyState icon={Truck} title="No suppliers yet" text="Add who you buy from, with what you already owe them." />
      ) : (
        <div className="flex flex-col gap-4">
          <SearchInput label="Search suppliers" initialValue="" onSearch={setSearch} />
          <ul aria-label="Suppliers" className="flex flex-col gap-2">
            {shown.map((supplier) => (
              <li key={supplier._id}>
                <Link to={`/suppliers/${supplier._id}`} className="flex min-h-16 items-center justify-between gap-3 rounded-card bg-surface px-4 py-2.5 shadow-card -outline-offset-2 hover:bg-sunken">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink"><bdi>{supplier.name}</bdi></span>
                    {supplier.phone && <span className="block text-sm tabular-nums text-muted">{formatPhone(supplier.phone)}</span>}
                  </span>
                  <span className="shrink-0 text-end">
                    <span className={`block font-semibold tabular-nums ${supplier.balance > 0 ? 'text-warning-800' : 'text-ink'}`}>{formatRs(Math.abs(supplier.balance))}</span>
                    <span className="block text-xs text-muted">{supplier.balance > 0 ? 'You owe' : supplier.balance < 0 ? 'Advance with them' : 'Settled'}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
