// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useScanner from './useScanner';

function Counter({ onScan, onTap }: { onScan: (code: string) => void; onTap: () => void }) {
  useScanner(onScan);
  return (
    <>
      <button onClick={onTap}>Door Lock</button>
      <input aria-label="Price" defaultValue="850" />
    </>
  );
}

/** Keys the way a browser reports them; a letter lands in the box unless it was refused. */
function type(target: HTMLElement, text: string, gap: number, start = 1000) {
  [...text, 'Enter'].forEach((key, index) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: start + index * gap });
    const free = target.dispatchEvent(event);
    if (free && key.length === 1 && target instanceof HTMLInputElement) target.value += key;
    if (free && key === 'Enter' && target instanceof HTMLButtonElement) target.click();
  });
}

afterEach(cleanup);

describe('barcode scanner', () => {
  it('hears a code while a product button has the focus, without pressing it again', () => {
    const onScan = vi.fn();
    const onTap = vi.fn();
    render(<Counter onScan={onScan} onTap={onTap} />);
    type(screen.getByRole('button'), '896100000001', 5);
    expect(onScan).toHaveBeenCalledExactlyOnceWith('896100000001');
    expect(onTap).not.toHaveBeenCalled();
  });

  it('gives the box being edited its value back', () => {
    const onScan = vi.fn();
    render(<Counter onScan={onScan} onTap={vi.fn()} />);
    const price = screen.getByLabelText<HTMLInputElement>('Price');
    type(price, '896100000001', 5);
    expect(onScan).toHaveBeenCalledWith('896100000001');
    expect(price.value).toBe('850');
  });

  it('leaves people typing alone', () => {
    const onScan = vi.fn();
    const onTap = vi.fn();
    render(<Counter onScan={onScan} onTap={onTap} />);
    const price = screen.getByLabelText<HTMLInputElement>('Price');
    price.value = '';
    type(price, '12500', 120);
    expect(price.value).toBe('12500');
    type(screen.getByRole('button'), '', 5, 9000);
    expect(onTap).toHaveBeenCalledOnce();
    expect(onScan).not.toHaveBeenCalled();
  });
});
