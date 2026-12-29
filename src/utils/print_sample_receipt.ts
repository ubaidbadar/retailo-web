import type Order from '../types/order';
import type { BrowserPaperWidth } from './browser_paper_width';
import isDesktop from './is_desktop';
import printOnThisPc from './print_on_this_pc';
import { printDocument, type ReceiptHeader } from './print_order';
import toast from './toast';

interface SampleReceipt {
  html: string;
  paper: BrowserPaperWidth;
  order: Order;
  header: ReceiptHeader;
}

/** The sample from Settings › Receipt: straight to the printer in the Windows app, else the browser's print dialog. */
export default async function printSampleReceipt({ html, paper, order, header }: SampleReceipt) {
  const openDialog = () => printDocument(html, paper);
  if (!isDesktop()) return openDialog();
  let failure = '';
  const sent = await printOnThisPc(order, (message) => { failure = message; }, { width: paper === '80' ? 48 : 32, header });
  if (sent) toast.success('Sample sent to the printer');
  else toast.warning(failure, { label: 'Print dialog', onClick: openDialog });
}
