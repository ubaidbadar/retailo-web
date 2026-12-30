import { useEffect, useEffectEvent, useRef } from 'react';

/** A scanner types a whole code in an instant; nobody types four keys this close together. */
const KEY_GAP_MS = 50;
const SHORTEST_CODE = 4;

const isBox = (target: EventTarget | null): target is HTMLInputElement | HTMLTextAreaElement =>
  target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit', 'file'].includes(target.type));

/** Writes in a box the way typing does, so the form notices. */
export function typeInto(box: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype = box instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(box, value);
  box.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Hears a barcode scanner wherever the focus is. A scanner is a keyboard: it types the code and presses Enter. Left alone,
 * that Enter presses the product tapped last, and the code lands in whatever box was being edited. Here the code goes to
 * `onScan` instead, and the box gets back what it had.
 */
export default function useScanner(onScan: (code: string) => void) {
  const burst = useRef({ code: '', at: 0, box: null as HTMLInputElement | HTMLTextAreaElement | null, had: '' });

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const now = burst.current;
    const fast = event.timeStamp - now.at <= KEY_GAP_MS;

    if ((event.key === 'Enter' || event.key === 'Tab') && fast && now.code.length >= SHORTEST_CODE) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const { code, box, had } = now;
      burst.current = { code: '', at: 0, box: null, had: '' };
      if (box) {
        typeInto(box, had);
        if (!box.hasAttribute('data-search')) box.blur();
      }
      onScan(code);
      return;
    }
    if (event.key === 'Shift') return;
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
      burst.current = { code: '', at: 0, box: null, had: '' };
      return;
    }
    const box = isBox(event.target) ? event.target : null;
    if (fast && now.code) {
      burst.current = { ...now, code: now.code + event.key, at: event.timeStamp };
      // Not a shortcut, and a space in a code must not press the focused button.
      if (!box) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    } else {
      burst.current = { code: event.key, at: event.timeStamp, box, had: box?.value ?? '' };
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    // First in line, before the box, the button and the app's shortcuts.
    window.addEventListener('keydown', listener, true);
    return () => window.removeEventListener('keydown', listener, true);
  }, []);
}
