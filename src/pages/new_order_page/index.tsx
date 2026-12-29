import { useState, type KeyboardEvent } from 'react';
import type { FieldValues } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import BackButton from '../../components/back_button';
import api from '../../config/api';
import ORDER_FORM from '../../constants/order_form';
import useBreakpoint from '../../hooks/useBreakpoint';
import useGet from '../../hooks/useGet';
import useRestaurantSettings from '../../hooks/useRestaurantSettings';
import useAuthStore from '../../store/auth_store';
import getCache from '../../store/get_cache';
import useOutboxStore from '../../store/outbox_store';
import type CartItem from '../../types/cart_item';
import type Customer from '../../types/customer';
import type FormComponentProps from '../../types/form_component_props';
import type Menu from '../../types/menu';
import type Order from '../../types/order';
import DockedSheet from '../../ui/docked_sheet';
import Form from '../../ui/form';
import lockTerminal from '../../utils/lock_terminal';
import offlineBill, { offlineNumber } from '../../utils/offline_bill';
import { wantsReceipt } from '../../utils/print_receipt_choice';
import printSlip from '../../utils/print_slip';
import refreshMenu from '../../utils/refresh_menu';
import syncOutbox from '../../utils/sync_outbox';
import takeFromStock from '../../utils/take_from_stock';
import toast from '../../utils/toast';
import upsertById from '../../utils/upsert_by_id';
import CartBar from './cart_bar';
import CartPanel from './cart_panel';
import CartLines from './cart_panel/cart_lines';
import PlaceOrderBar from './place_order_bar';
import ProductPicker from './product_picker';
import orderSchema from './schema';

/** Enter in a box of the bill never saves it. In a window opened over the bill (a size, a quick add) it still does its job. */
const keepEnterInInputs = (event: KeyboardEvent<HTMLFormElement>) => {
  if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.form === event.currentTarget) event.preventDefault();
};

/** The customer whose profile the bill was started from (`?customer=<id>`): already loaded by that page. */
const startingCustomer = (id: string | null) => (id ? (getCache.get(getCache.keyOf(`/customers/${id}`)) as Customer | undefined) : undefined);

type MenuAnswer = Pick<ReturnType<typeof useGet<Menu>>, 'data' | 'loading' | 'get'>;

function Main({ customer, menu, ...props }: FormComponentProps & { customer?: Customer; menu: MenuAnswer }) {
  const { taxByPaymentMethod } = useRestaurantSettings();
  const { xl } = useBreakpoint();

  return (
    <div className="flex min-h-0 min-w-0 flex-1 xl:pe-[42.5rem]">
      <div className={`flex min-w-0 flex-1 flex-col ${xl ? 'overflow-y-auto px-6 py-5' : 'pb-20 lg:overflow-y-auto lg:px-6 lg:py-5'}`}>
        <header className="mb-5 flex items-center gap-3">
          <BackButton className="-ms-2" iconOnly to="/orders" />
          <h1 className="h2 text-ink">New sale</h1>
        </header>
        <ProductPicker {...props} menu={menu} />
      </div>

      {xl ? (
        <div className="fixed inset-y-0 inset-e-0 z-30 flex w-170 border-s border-border bg-surface">
          <section aria-label="Bill" className="flex min-h-0 w-80 shrink-0 flex-col overflow-hidden border-e border-border">
            <h2 className="border-b border-border p-5 text-heading text-ink">Bill</h2>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5">
              <CartLines {...props} centerEmpty />
            </div>
          </section>
          <aside aria-label="Payment" className="flex min-h-0 min-w-0 flex-1 flex-col">
            <CartPanel {...props} taxByPaymentMethod={taxByPaymentMethod} heading="Payment" picked={customer} />
            <PlaceOrderBar {...props} taxByPaymentMethod={taxByPaymentMethod} />
          </aside>
        </div>
      ) : (
        <DockedSheet label="Bill" component={({ open }) => <CartBar control={props.control} taxByPaymentMethod={taxByPaymentMethod} onOpen={open} />}>
          <CartPanel {...props} taxByPaymentMethod={taxByPaymentMethod} picked={customer} />
          <PlaceOrderBar {...props} taxByPaymentMethod={taxByPaymentMethod} />
        </DockedSheet>
      )}
    </div>
  );
}

/** What the server is told of a line: the product (or the new one), how many, and the price the customer was told. */
const lineBody = ({ itemId, sizeId, newItem, note, qty, price }: CartItem) => ({ ...(newItem ? { newItem } : { itemId, sizeId }), note, qty, price });

/** The counter: find or scan products, take the payment, save. Then an empty bill for the next customer. */
export default function NewOrderPage() {
  const [params, setParams] = useSearchParams();
  const customer = startingCustomer(params.get('customer'));
  // Asked for here, once: the form below starts again for every customer.
  const menu = useGet<Menu>('/menu');
  // Each saved bill starts a new, empty form.
  const [bill, setBill] = useState(0);

  const finish = (message: string, saved: Order, lines: CartItem[]) => {
    takeFromStock(lines);
    const print = () => void printSlip(saved);
    if (wantsReceipt()) print();
    toast.success(message, { label: 'Print receipt', onClick: print });
    // A terminal set to lock after every bill hands over to the next person.
    if (useAuthStore.getState().me?.device?.settings.lockAfterOrder) return void lockTerminal();
    if (params.has('customer')) setParams({}, { replace: true });
    setBill((count) => count + 1);
  };

  return (
    <Form
      key={bill}
      className="flex min-h-0 flex-1"
      id={ORDER_FORM}
      component={(props) => <Main {...props} menu={menu} customer={bill ? undefined : customer} />}
      schema={orderSchema}
      defaultValues={{
        items: [], type: 'takeaway', paymentStatus: 'paid', paymentMethod: 'cash',
        ...(!bill && customer && { customerId: customer._id, newName: customer.name }),
      }}
      noValidate
      onKeyDown={keepEnterInInputs}
      onSubmit={({ data, onSuccess, onError }) => {
        const lines = data.items as CartItem[];
        // Made here, so the bill is saved once however many times it is sent (offline, or a retry).
        const clientId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        const body: FieldValues = { ...data, items: lines.map(lineBody), clientId, placedAt: new Date().toISOString() };

        // No internet: the bill waits in the outbox with a device number, shows in the list, and is sent later.
        const saveOffline = () => {
          const number = offlineNumber();
          const preview = offlineBill(data, clientId, number);
          useOutboxStore.getState().add({ id: clientId, method: 'post', url: '/orders', body, label: `Bill ${number}`, createdAt: body.placedAt, preview });
          onSuccess('');
          finish(`No internet. Bill ${number} is saved on this device.`, preview, lines);
        };
        if (!useOutboxStore.getState().online) return saveOffline();
        // Answered with a promise, so the button stays off while it saves.
        return api
          .post<Order>('/orders', body)
          .then((res) => {
            // The list may already have it, sent live by the server.
            getCache.update<Order[]>(getCache.keyOf('/orders'), (list) => (list ? upsertById(list, res.data) : list));
            onSuccess('');
            finish(`Bill #${res.data.dailyToken} saved`, res.data, lines);
            refreshMenu();
          })
          .catch((err) => {
            if (err.response) {
              // A changed price or a product taken off: show what is true now.
              refreshMenu(0);
              return onError(err);
            }
            saveOffline();
            void syncOutbox();
          });
      }}
    />
  );
}
