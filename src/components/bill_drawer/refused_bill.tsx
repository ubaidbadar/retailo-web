import { RefreshCw, Trash2 } from 'lucide-react';
import getCache from '../../store/get_cache';
import useOutboxStore from '../../store/outbox_store';
import type Order from '../../types/order';
import Button from '../../ui/button';
import ConfirmModal from '../../ui/confirm_modal/modal';
import refreshMenu from '../../utils/refresh_menu';
import syncOutbox from '../../utils/sync_outbox';
import toast from '../../utils/toast';

/** A bill made offline that the server refused: why, and the two ways on. It is never removed by itself. */
export default function RefusedBill({ order }: { order: Order }) {
  const issue = useOutboxStore((state) => state.items.find((item) => item.id === order._id)?.syncIssue);
  if (!issue) return null;

  const tryAgain = () => {
    useOutboxStore.getState().replace(order._id, { syncIssue: undefined });
    void syncOutbox();
  };
  const remove = () => {
    useOutboxStore.getState().done(order._id);
    getCache.update<Order[]>(getCache.keyOf('/orders'), (list) => list?.filter((item) => item._id !== order._id));
    refreshMenu();
    toast.success('Bill removed from this device');
  };

  return (
    <div role="alert" className="flex flex-col gap-3 rounded-control bg-warning-50 px-3 py-2.5 text-sm text-warning-800">
      <p>
        <span className="font-semibold">Not saved yet.</span> {issue}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" icon={RefreshCw} onClick={tryAgain}>
          Try again
        </Button>
        <ConfirmModal
          title="Remove this bill?"
          description="It is only on this device. Removing it means the sale is never counted: make it again on New sale if the goods were sold."
          confirmText="Remove bill"
          confirmVariant="danger"
          onConfirm={remove}
          component={({ open }) => (
            <Button type="button" size="sm" variant="outline" icon={Trash2} onClick={open}>
              Remove
            </Button>
          )}
        />
      </div>
    </div>
  );
}
