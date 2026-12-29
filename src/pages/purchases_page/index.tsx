import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { AddLink } from '../../components/add_button';
import Can from '../../components/can';
import EmptyState from '../../components/empty_state';
import LoadFailed from '../../components/load_failed';
import PageHeader from '../../components/page_header';
import PurchaseRow from '../../components/purchase_row';
import SkeletonList from '../../components/skeleton_list';
import api from '../../config/api';
import useGet from '../../hooks/useGet';
import type Purchase from '../../types/purchase';
import Button from '../../ui/button';
import getAxiosMessage from '../../utils/get_axios_message';
import purchaseChanged from '../../utils/purchase_changed';
import toast from '../../utils/toast';

interface Answer {
  purchases: Purchase[];
  next: number | null;
}

/** Goods bought from suppliers, the latest first. */
export default function PurchasesPage() {
  const { data, loading, get, update } = useGet<Answer>('/purchases');
  const [more, setMore] = useState(false);

  const loadMore = () => {
    setMore(true);
    api
      .get<Answer>('/purchases', { params: { before: data?.next } })
      .then((res) => update((current) => current && { purchases: [...current.purchases, ...res.data.purchases], next: res.data.next }))
      .catch((err) => toast.error(getAxiosMessage(err)))
      .finally(() => setMore(false));
  };

  return (
    <>
      <PageHeader title="Purchases" subtitle="Goods bought from suppliers">
        <Can permission="purchases:manage">
          <AddLink to="/purchases/new">New purchase</AddLink>
        </Can>
      </PageHeader>
      {loading ? (
        <SkeletonList rows={6} />
      ) : !data ? (
        <LoadFailed what="the purchases" onRetry={() => get()} />
      ) : !data.purchases.length ? (
        <EmptyState icon={ShoppingBag} title="No purchases yet" text="Enter what you buy, so the stock goes up and every product knows what it cost." />
      ) : (
        <>
          <ul aria-label="Purchases" className="flex flex-col gap-2">
            {data.purchases.map((purchase) => (
              <li key={purchase._id}>
                <PurchaseRow purchase={purchase} onChanged={purchaseChanged} />
              </li>
            ))}
          </ul>
          {data.next && (
            <Button type="button" variant="outline" className="mx-auto mt-4" disabled={more} onClick={loadMore}>
              {more ? 'Loading…' : 'Load more'}
            </Button>
          )}
        </>
      )}
    </>
  );
}
