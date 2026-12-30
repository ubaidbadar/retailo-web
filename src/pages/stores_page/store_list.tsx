import type Me from '@shared/me';
import { Plus } from 'lucide-react';
import ListRow from '../../ui/list_row';
import StoreRow from './store_row';

interface StoreListProps {
  stores: Me['restaurants'];
}

export default function StoreList({ stores }: StoreListProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface" aria-label="Stores">
      {stores.map((store) => (
        <StoreRow key={store._id} store={store} />
      ))}
      <ListRow
        to="/onboarding"
        leading={<span className="grid size-10 place-items-center rounded-pill border border-dashed border-border-strong text-body"><Plus aria-hidden className="size-5" /></span>}
        title="Create a store"
      />
    </ul>
  );
}
