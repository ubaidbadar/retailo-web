import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import siteUrl from '../constants/site_url';
import invoiceVerification from './invoice_verification';

describe('invoice verification on receipts', () => {
  const code = 'AbCdEf0123456789_-abcd';
  it('prints the server reference and exact QR matrix with four quiet modules', () => {
    const html = invoiceVerification({ verificationCode: code });
    const { modules } = QRCode.create(siteUrl + '/v/' + code, { errorCorrectionLevel: 'M' });
    expect(html).toContain('/v/' + code + '</p>');
    expect(html).toContain('viewBox="0 0 ' + (modules.size + 8) + ' ' + (modules.size + 8) + '"');
    const darkModules = Array.from({ length: modules.size }, (_, y) => Array.from({ length: modules.size }, (_, x) => modules.get(y, x)).filter(Boolean).length).reduce((a,b) => a+b, 0);
    expect(html.match(/h1v1h-1z/g)).toHaveLength(darkModules);
    expect(invoiceVerification({ verificationCode: code })).toBe(html);
  });
  it('never prints a QR for locally changed orders or untrusted references', () => {
    for (const value of [
      { verificationCode: code, pendingSync: true },
      { verificationCode: '<script>alert(1)</script>' },
      {},
    ]) {
      const html = invoiceVerification(value);
      expect(html).not.toContain('<svg');
      expect(html).toMatch(/unavailable/i);
    }
  });
});
