import { invoke } from '@tauri-apps/api/core';
import useAuthStore from '../store/auth_store';
import type Order from '../types/order';
import type Printer from '../types/printer';
import { desktopPrintScope, listWindowsPrinters, loadPrinterAssignments } from './desktop_print_connection';
import type { ReceiptHeader } from './print_order';
import { printTarget } from './printer_calibration';
import { prepareReceiptDocument } from './receipt_document';
import receiptLogo from './receipt_logo';

interface Options {
  width?: 32 | 48;
  header?: ReceiptHeader;
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * The Windows app's own printing: the receipt goes straight to the Windows spooler, with no print dialog and no internet.
 * It goes to every printer chosen for receipts, or to the Windows default. Answers false, after `reportError`, when it
 * could not be handed over. Each call prints: the native side drops a repeat only when `key` is the same.
 */
export default async function printOnThisPc(order: Order, reportError: (message: string) => void, options?: Options, key?: string): Promise<boolean> {
  const scope = desktopPrintScope();
  const workplace = useAuthStore.getState().me?.workplace;
  const branch = workplace?.branch;
  if (!branch) {
    reportError('Open the store first.');
    return false;
  }
  const receipt = workplace.settings.receipt;
  const header: ReceiptHeader = {
    restaurant: workplace.restaurant.name,
    logo: workplace.restaurant.logo,
    branch: [branch.name, [branch.address, branch.area, branch.city].filter(Boolean).join(', ')].filter(Boolean).join(' · '),
    phone: branch.phone,
    ntn: receipt?.ntn,
    strn: receipt?.strn,
    footer: receipt?.footer,
    showVerificationQr: receipt?.showVerificationQr === true,
    ...options?.header,
  };
  const logoData = await receiptLogo(header.logo, workplace.restaurant._id).catch(() => undefined);
  const inventory = await Promise.all([loadPrinterAssignments(scope), listWindowsPrinters()]).catch((error) => {
    reportError(messageOf(error));
    return null;
  });
  if (!inventory || desktopPrintScope() !== scope) return false;
  const [assignments, printers] = inventory;
  const chosen = assignments.filter((printer) => printer.prints.includes('receipt'));
  const fallback = printers.find((printer) => printer.isDefault);
  const destinations: Pick<Printer, 'systemName' | 'width'>[] = chosen.length ? chosen : fallback ? [{ systemName: fallback.name, width: 48 }] : [];
  if (!destinations.length) {
    reportError('Choose a printer for receipts in Settings → Printing, or set a default printer in Windows.');
    return false;
  }

  const orderKey = key ?? `${order._id}~manual-${crypto.randomUUID()}`;
  const submitted: string[] = [];
  const failures: string[] = [];
  for (const { systemName, width: roll } of destinations) {
    if (desktopPrintScope() !== scope) return false;
    if (!printers.some((printer) => printer.name === systemName)) {
      failures.push(`Windows cannot find “${systemName}”. Choose another printer in Settings → Printing.`);
      continue;
    }
    try {
      const { width, calibration } = await printTarget(scope, systemName, options?.width ?? roll, assignments.find((printer) => printer.systemName === systemName)?.calibration);
      const receiptDocument = await prepareReceiptDocument(order, width, header, logoData, calibration);
      if (desktopPrintScope() !== scope) return false;
      await invoke('native_print', { request: { branchId: branch._id, orderKey, kind: 'receipt', order, printer: systemName, header, receiptDocument, width, copies: 1 } });
      submitted.push(systemName);
    } catch (error) {
      failures.push(messageOf(error));
    }
  }
  if (!failures.length) return true;
  const partial = submitted.length ? `Already submitted to ${submitted.join(', ')}. Retrying may print another copy. ` : '';
  reportError(partial + failures.join(' '));
  return false;
}
