import { getReceiptLayout } from './browser_paper_width';
import api from '../config/api';
import type Order from '../types/order';
import useOutboxStore from '../store/outbox_store';
import isDesktop from './is_desktop';
import printOnThisPc from './print_on_this_pc';
import printOrder from './print_order';
import toast from './toast';

/** In the Windows app: straight to this PC's printer. The print dialog is offered when that fails. */
async function printHere(order: Order) {
  let failure = '';
  const sent = await printOnThisPc(order, (message) => { failure = message; }).catch((error) => {
    failure = error instanceof Error ? error.message : String(error);
    return false;
  });
  const dialog = { label: 'Print dialog', onClick: () => printOrder(order) };
  if (sent) toast.info('Receipt sent to the printer', dialog);
  else toast.error(`Could not print: ${failure.slice(0, 300) || 'check the printer in Windows'}`, dialog);
}

/** Prints a bill's receipt: on the counter's Windows app when one is connected, else through the browser's print dialog. */
export default async function printSlip(order: Order) {
  if (isDesktop()) return printHere(order);
  if (order.pendingSync || !navigator.onLine || !useOutboxStore.getState().online) {
    printOrder(order);
    return;
  }
  let accepted = false;
  try {
    const { data } = await api.post<{ queued: number; jobIds?: string[] }>('/print-jobs', { orderId: order._id, kind: 'receipt', layout: getReceiptLayout() });
    if (data.queued > 0) {
      accepted = true;
      toast.info('Queued · Waiting for the printer PC');
      if (!data.jobIds?.length) {
        toast.warning('Desktop confirmation unavailable. Check the printer before reprinting.');
        return;
      }
      for (const delay of [2500, 3500, 5000]) {
        await new Promise(resolve => setTimeout(resolve, delay));
        const result = await api.get<{ status: string }>('/print-jobs/status', {
          params: { ids: data.jobIds.join(',') }, timeout: 4000,
        });
        if (result.data.status === 'submitted') {
          toast.success('Submitted to Windows. Check printer output.');
          return;
        }
        if (result.data.status === 'failed') break;
      }
      toast.warning('Desktop printing unconfirmed. Check the printer first to avoid a duplicate.', {
        label: 'Print in browser', onClick: () => printOrder(order),
      });
      return;
    }
    printOrder(order);
  } catch (error) {
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (!accepted && status === 409) {
      toast.warning('No online desktop printer available. Opening browser printing.');
      printOrder(order);
      return;
    }
    // A lost HTTP response can mean the job WAS queued. Do not automatically print twice.
    toast.warning('Could not confirm whether the desktop received this slip. Check the printer before reprinting.', {
      label: 'Print in browser', onClick: () => printOrder(order),
    });
  }
}
