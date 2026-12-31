// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { effectiveCalibration, syncedCalibration, calibratedReceiptHtml, fitPrinterCalibration, loadPrinterCalibration, savePrinterCalibration } from './printer_calibration';

beforeEach(() => localStorage.clear());

describe('per-printer thermal calibration', () => {
  it('keeps independent offline preferences for each printer and branch', () => {
    const defaults = loadPrinterCalibration('branch', 'office');
    savePrinterCalibration('branch', 'office', { ...defaults, darkerText: false });
    expect(loadPrinterCalibration('branch', 'office')).toEqual({ ...defaults, darkerText: false });
    expect(loadPrinterCalibration('branch', 'counter')).toEqual(defaults);
    expect(loadPrinterCalibration('other', 'office')).toEqual(defaults);
  });
  it('lays out inside the driver area without adding its offset twice', () => {
    const defaults = loadPrinterCalibration('branch', 'counter');
    expect(fitPrinterCalibration(defaults, 80, { paperWidthMm: 80, printableWidthMm: 71, leftMm: 2 })).toEqual({ ...defaults, printableMm: 71, printableLeftMm: 2 });
    expect(fitPrinterCalibration(defaults, 58, { paperWidthMm: 58, printableWidthMm: 58, leftMm: 0 }).printableMm).toBe(48);
    expect(fitPrinterCalibration(defaults, 80, { paperWidthMm: 80, printableWidthMm: 80, leftMm: 0 }).printableMm).toBe(72);
    expect(fitPrinterCalibration(defaults, 58, { paperWidthMm: 58, printableWidthMm: 46, leftMm: 3 }).printableMm).toBe(46);
    expect(fitPrinterCalibration(defaults, 80, { paperWidthMm: 215.9, printableWidthMm: 200, leftMm: 5 })).toEqual(defaults);
  });
  it('round-trips the head dot count at the actual horizontal DPI', () => {
    const defaults = loadPrinterCalibration('branch', 'counter');
    for (const [paper, dots, dpi] of [[58, 378, 203], [58, 420, 203], [58, 384, 203], [80, 576, 203], [80, 832, 300], [58, 360, 180]] as const) {
      const printableWidthMm = dots * 25.4 / dpi;
      const profile = fitPrinterCalibration(defaults, paper, { paperWidthMm: paper, printableWidthMm, leftMm: (paper - printableWidthMm) / 2 });
      expect(Math.round(profile.printableMm! * dpi / 25.4)).toBe(dots);
    }
  });
  it('uses hardware offsets only for the preview and discards obsolete manual offsets', () => {
    const html = '<html><head></head><body>Receipt</body></html>';
    const defaults = loadPrinterCalibration('branch', 'counter');
    localStorage.setItem('store-printer-calibration:["branch","counter"]', JSON.stringify({ top: 8, left: 4, darkerText: false }));
    expect(loadPrinterCalibration('branch', 'counter')).toEqual({ darkerText: false });
    const actual = { ...defaults, printableMm: 71, printableLeftMm: 2 };
    expect(calibratedReceiptHtml(html, actual, true)).toContain('padding-inline:2mm 7mm');
    expect(calibratedReceiptHtml(html, actual)).toContain('width:71mm');
    expect(calibratedReceiptHtml(html, actual)).not.toContain('padding-inline:2mm');
    expect(calibratedReceiptHtml(html, defaults)).toContain('color:#000');
    expect(calibratedReceiptHtml(html, { ...defaults, darkerText: false })).not.toContain('color:#000');
    expect(calibratedReceiptHtml(html)).toBe(html);
  });

  it('spends roll paper on the receipt only, and leaves sheets as designed', () => {
    const html = '<html><head></head><body class="professional"><article class="receipt">Total</article></body></html>';
    const edges = (calibration: Parameters<typeof calibratedReceiptHtml>[1]) => {
      const doc = new DOMParser().parseFromString(calibratedReceiptHtml(html, calibration), 'text/html');
      return doc.getElementById('store-printer-calibration')!.textContent!.match(/body[.\w]* \.receipt \{[^}]*\}/g);
    };
    const defaults = loadPrinterCalibration('branch', 'office');
    const roll = { ...defaults, printableMm: 72 };
    expect(edges(roll)).toEqual(['body .receipt { padding-top:max(0mm, calc(1mm + 0mm)) !important; padding-bottom:2mm !important }']);
    expect(edges({ ...roll, margins: { top: -3, right: 0, bottom: 0, left: 0 } })![0]).toContain('calc(1mm + -3mm)');
    expect(edges(defaults)).toBeNull();
  });
});

it('keeps negative top spacing local while respecting server changes and a local reset', () => {
  const local = { darkerText: false, margins: { top: -3.5, left: 2, right: 1, bottom: 1 } };
  savePrinterCalibration('scope', 'FIT', local);
  const cloud = syncedCalibration(local)!;
  expect(cloud.margins?.top).toBe(0);
  expect(local.margins.top).toBe(-3.5);
  expect(effectiveCalibration('scope', 'FIT', cloud)).toEqual(local);
  expect(effectiveCalibration('scope', 'other', cloud)).toEqual(cloud);
  const updated = { ...local, margins: { ...local.margins, top: 1 } };
  expect(effectiveCalibration('scope', 'FIT', updated)).toEqual(updated);
  savePrinterCalibration('scope', 'FIT', cloud);
  expect(effectiveCalibration('scope', 'FIT', cloud)).toEqual(cloud);
});
