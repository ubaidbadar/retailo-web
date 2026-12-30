import { History, MoreVertical, Undo2, X } from 'lucide-react';
import useCan from '../../hooks/useCan';
import useOutboxStore from '../../store/outbox_store';
import type Order from '../../types/order';
import Drawer from '../../ui/drawer/modal';
import DrawerActions from '../../ui/drawer_actions';
import DropdownMenu from '../../ui/dropdown_menu';
import IconButton from '../../ui/icon_button';
import dayKey from '../../utils/day_key';
import leftToReturn from '../../utils/left_to_return';
import toast from '../../utils/toast';
import OrderTimeline from '../order_timeline';
import CancelBill from './cancel_bill';
import ReturnGoods from './return_goods';

/** The ⋮ of an open bill: take goods back, see what happened to it, or cancel it. */
export default function BillMenu({ order }: { order: Order }) {
  const online = useOutboxStore((state) => state.online);
  const mayReturn = useCan('orders:return');
  const mayCancel = useCan('orders:cancel');
  const stands = order.status !== 'cancelled' && !order.pendingSync;
  const canReturn = mayReturn && stands && order.items.some((item) => leftToReturn(item) > 0);
  const canCancel = mayCancel && stands && !order.returns?.length && order.dayKey === dayKey();
  // Both move stock and money, so they need the internet.
  const whenOnline = (open: () => void) => (online ? open : () => toast.info('This needs the internet. Try again when you are back online.'));

  return (
    <DrawerActions>
      <ReturnGoods order={order} component={({ open: takeBack }) => (
        <CancelBill order={order} component={({ open: cancel }) => (
          <Drawer title={`History of bill #${order.dailyToken}`} component={({ open: history }) => (
            <DropdownMenu
              trigger={<IconButton icon={MoreVertical} aria-label={`More for bill #${order.dailyToken}`} aria-haspopup="menu" />}
              items={[
                ...(canReturn ? [{ label: 'Return goods', icon: Undo2, onClick: whenOnline(takeBack) }] : []),
                { label: 'History', icon: History, onClick: history },
                ...(canCancel ? [{ label: 'Cancel bill', icon: X, danger: true, onClick: whenOnline(cancel) }] : []),
              ]}
            />
          )}>
            <OrderTimeline order={order} />
          </Drawer>
        )} />
      )} />
    </DrawerActions>
  );
}
