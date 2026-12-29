import PurchaseDetails from '../pages/purchases_page/purchase_details';
import type Purchase from '../types/purchase';
import Badge from '../ui/badge';
import Drawer from '../ui/drawer/modal';
import formatDate from '../utils/format_date';
import formatRs from '../utils/format_rs';

/** One purchase on one line; a tap opens it. */
export default function PurchaseRow({ purchase, onChanged }: { purchase: Purchase; onChanged: (purchase: Purchase) => void }) {
  const owed = purchase.total - purchase.paid;
  return (
    <Drawer
      title={`Purchase #${purchase.number}`}
      component={({ open }) => (
        <button type="button" onClick={open} className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-card bg-surface px-4 py-2.5 text-start shadow-card -outline-offset-2 hover:bg-sunken">
          <span className="w-12 shrink-0 font-semibold tabular-nums text-ink">#{purchase.number}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-ink"><bdi>{purchase.supplierName}</bdi></span>
            <span className="block truncate text-sm text-muted">{[formatDate(purchase.createdAt), purchase.items.length === 1 ? purchase.items[0]!.name : `${purchase.items.length} products`].join(' · ')}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className={`font-semibold tabular-nums ${purchase.cancelledAt ? 'text-muted line-through' : 'text-ink'}`}>{formatRs(purchase.total)}</span>
            {purchase.cancelledAt ? <Badge variant="error">Cancelled</Badge> : owed > 0 ? <Badge variant="warning">{purchase.paid ? `${formatRs(owed)} on khata` : 'On khata'}</Badge> : <Badge variant="success">Paid</Badge>}
          </span>
        </button>
      )}
    >
      <PurchaseDetails purchase={purchase} onChanged={onChanged} />
    </Drawer>
  );
}
