import QRCode from 'qrcode';
import siteUrl from '../constants/site_url';
import type Order from '../types/order';

/** A receipt carries the server-issued reference only after its local changes have synced. */
export default function invoiceVerification(order: Pick<Order, 'verificationCode' | 'pendingSync'>): string {
  if (order.pendingSync) return '<p class="verify-section verify-title">Not yet synced. Online verification is unavailable.</p>';
  const code = order.verificationCode;
  if (!code || !/^[A-Za-z0-9_-]{22}$/.test(code)) return '<p class="verify-section verify-title">Online verification unavailable.</p>';
  const url = siteUrl + '/v/' + code;
  const { modules } = QRCode.create(url, { errorCorrectionLevel: 'M' });
  let path = '';
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.get(y, x)) path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
    }
  }
  return '<section class="verify-section"><div class="qr-box"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bill QR code" viewBox="0 0 ' + (modules.size + 8) + ' ' + (modules.size + 8) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="' + path + '" fill="black"/></svg></div><div class="verify-info"><p class="verify-title">Scan to check this bill</p><p class="verify-url mono">' + siteUrl.replace(/^https?:\/\//, '') + '/v/' + code + '</p></div></section>';
}
