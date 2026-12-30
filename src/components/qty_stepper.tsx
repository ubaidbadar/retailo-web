import { Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { allowsDecimals, type Unit } from '@shared/units';
import { roundQty } from '@shared/quantity';
import IconButton from '../ui/icon_button';
import formatQty from '../utils/format_qty';
import qtyField from '../utils/qty_field';

interface QtyStepperProps {
  itemId: string;
  name: string;
  qty: number;
  unit?: Unit;
  onChange: (itemId: string, qty: number) => void;
}

/** One less, one more, or type the quantity: 40 pipes are typed, not tapped. Measured units take parts, like 2.5. */
export default function QtyStepper({ itemId, name, qty, unit, onChange }: QtyStepperProps) {
  // What is being typed; the quantity itself otherwise.
  const [typed, setTyped] = useState<string | null>(null);
  const removes = qty - 1 <= 0;

  const finish = () => {
    if (typed === null) return;
    const parsed = qtyField.safeParse(typed);
    setTyped(null);
    // Left empty or unreadable: it stays as it was. A product is removed with the bin, not by a slip of the keyboard.
    if (parsed.success && parsed.data > 0 && (allowsDecimals(unit) || Number.isInteger(parsed.data))) onChange(itemId, parsed.data);
  };

  return (
    <div role="group" aria-label={`How many ${name}`} className="inline-flex min-h-9 items-center pointer-fine:min-h-8 rounded-full bg-primary-soft p-0.5 text-primary">
      <IconButton
        type="button"
        icon={removes ? Trash2 : Minus}
        variant="ghost"
        size="sm"
        aria-label={removes ? `Remove ${name}` : `One less ${name}`}
        className="size-11 rounded-full text-primary hover:bg-primary/15 sm:size-8 pointer-fine:size-7"
        onClick={() => onChange(itemId, removes ? 0 : roundQty(qty - 1))}
      />
      <input
        aria-label={`Quantity of ${name}`}
        inputMode={allowsDecimals(unit) ? 'decimal' : 'numeric'}
        className="w-14 pointer-fine:w-10 rounded-small bg-transparent text-center text-sm font-bold tabular-nums text-ink focus:bg-surface"
        value={typed ?? formatQty(qty)}
        onFocus={(event) => {
          setTyped(String(qty));
          const input = event.currentTarget;
          window.setTimeout(() => input.select());
        }}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={finish}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
      <IconButton
        type="button"
        icon={Plus}
        variant="ghost"
        size="sm"
        aria-label={`One more ${name}`}
        className="size-11 rounded-full text-primary hover:bg-primary/15 sm:size-8 pointer-fine:size-7"
        onClick={() => onChange(itemId, roundQty(qty + 1))}
      />
    </div>
  );
}
