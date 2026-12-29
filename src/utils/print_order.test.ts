// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import useAuthStore from '../store/auth_store';
import sampleMe from '../test/sample_me';
import type Order from '../types/order';
import { buildPrintHtml } from './print_order';

const order = { _id: 'qa', dailyToken: 9, type: 'takeaway', items: [{ itemId: 'd1', name: 'Basin tap', qty: 1, price: 999 }], subtotal: 999, total: 999, tax: 0, taxRate: 0, paymentStatus: 'paid', paymentMethod: 'cash', createdAt: '2026-12-07T12:00:00Z', verificationCode: 'AbCdEf0123456789_-abcd' } as Order;
describe('compact receipt', () => {
  it('prints the paid part and remaining Khata separately without a paid stamp', () => {
    useAuthStore.getState().setMe(sampleMe());
    const partial: Order = { ...order, paymentStatus: 'khata', payments: [{ method: 'cash', amount: 500 }, { method: 'khata', amount: 499 }] };
    for (const width of [32, 48] as const) {
      const doc = new DOMParser().parseFromString(buildPrintHtml(partial, width), 'text/html');
      expect(doc.body.textContent).toContain('CashRs 500');
      expect(doc.body.textContent).toContain('Khata balanceRs 499');
      expect(doc.querySelector('.paid-stamp-title')).toBeNull();
    }
  });

  it('prints QR only when explicitly enabled', () => {
    for (const enabled of [undefined, false, true]) {
      const me = sampleMe();
      me.workplace!.settings.receipt = { showVerificationQr: enabled };
      useAuthStore.getState().setMe(me);
      const html = buildPrintHtml(order);
      expect(html.includes('aria-label="Bill QR code"')).toBe(enabled === true);
    }
  });
  it('keeps the paid stamp out of normal layout and preserves divider spacing', () => {
    const paid = new DOMParser().parseFromString(buildPrintHtml(order), 'text/html');
        const breakdown = paid.querySelector('.totals-section')!;
    expect(breakdown.querySelector('.paid-stamp-title')?.textContent).toBe('PAID');
    expect(breakdown.querySelector('.paid-stamp-method')?.textContent).toBe('CASH');
    const css = paid.querySelector('style')?.textContent ?? '';
    expect(css).toMatch(/\.paid-stamp-overlay\s*\{\s*position: absolute/);
    expect(css).toContain('rotate(-12deg)');
    expect(css).toContain('padding: 3.5mm;');
    expect(css).toContain('padding: 6mm 3.5mm;');
    expect(css).not.toContain('fonts.googleapis.com');
  });
  it('renders both approved invoice layouts from the same receipt data', () => {
    const light = new DOMParser().parseFromString(
      buildPrintHtml(order, 48, { layout: 'light', showVerificationQr: true }),
      'text/html',
    );
    const professional = new DOMParser().parseFromString(
      buildPrintHtml(order, 48, { layout: 'professional', showVerificationQr: true }),
      'text/html',
    );
    expect(light.body.classList.contains('light')).toBe(true);
    expect(light.querySelector('.meta-primary')?.textContent).toContain('#9');
    expect(light.querySelector('.verify-info')?.textContent).toContain('Scan to check this bill');
    expect(professional.body.classList.contains('professional')).toBe(true);
    expect(Array.from(professional.querySelectorAll('.meta-label'), part => part.textContent)).toEqual(['BILL', 'DATE', 'SALE', 'TIME']);
    expect(professional.querySelector('.verify-info')?.textContent).toContain('Scan to check this bill');
    expect(professional.querySelector('.total-row')?.textContent).toContain('TOTAL');
  });

  it('leaves the paid stamp off a khata bill and prints what came back', () => {
    const khata = new DOMParser().parseFromString(buildPrintHtml({ ...order, paymentStatus: 'khata', returnedTotal: 200 }), 'text/html');
    expect(khata.querySelector('.paid-stamp-overlay')).toBeNull();
    expect(khata.querySelector('.status')?.textContent).toBe('ON ACCOUNT (KHATA)');
    expect(khata.querySelector('.totals-section')?.textContent).toContain('Returned− Rs 200');
  });
  it('prints measured goods with their unit and whole-rupee amounts', () => {
    const wire: Order = { ...order, items: [{ ...order.items[0]!, name: 'Wire', qty: 2.5, unit: 'ft', price: 33 }] };
    const cells = [...new DOMParser().parseFromString(buildPrintHtml(wire), 'text/html').querySelectorAll('tbody td')].map((cell) => cell.textContent);
    expect(cells).toEqual(['Wire', '2.5 ft', '33', '83']);
  });
  it('suppresses paid stamp on cancelled receipts', () => {
    for (const update of [{ status: 'cancelled' as const }]) {
      expect(buildPrintHtml({ ...order, ...update })).not.toContain('<div class="paid-stamp-overlay"');
    }
  });
});

describe.each(['light', 'professional'] as const)('%s sold by', layout => {
  it.each([32, 48] as const)('keeps the staff name in order details and out of the footer at width %i', width => {
    const staff = '  A & B <Shift>  ';
    const render = (takenBy?: string) => new DOMParser().parseFromString(
      buildPrintHtml({ ...order, takenBy }, width, { layout }), 'text/html',
    );
    const doc = render(staff);
    expect(doc.querySelector('.meta-section')?.textContent).toContain('Sold by' + staff.trim());
    expect(doc.querySelector('.footer')?.textContent).not.toContain('Sold by');
    expect(doc.querySelector('.print-meta')?.textContent).toMatch(layout === 'light'
      ? /^\d{1,2}:\d{2} [AP]M$/
      : /^Printed \d{1,2}:\d{2} [AP]M$/);
    for (const blank of [undefined, '   ']) expect(render(blank).body.textContent).not.toContain('Sold by');
  });
});
