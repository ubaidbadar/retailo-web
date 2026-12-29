import { useState } from 'react';
import lineTotal from '@shared/quantity';
import UNITS, { allowsDecimals } from '@shared/units';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import type OverlayProps from '../../../types/overlay_props';
import Button from '../../../ui/button';
import Chips from '../../../ui/chips';
import Input from '../../../ui/input';
import Modal from '../../../ui/modal';
import cartItemOf from '../../../utils/cart_item_of';
import { bestSize } from '../../../utils/find_products';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import formatRs from '../../../utils/format_rs';
import qtyField from '../../../utils/qty_field';

interface SizePickerPanelProps extends OverlayProps {
  product: MenuItem;
  /** What was typed: the size it names is picked already. */
  search: string;
  onAdd: (item: CartItem) => void;
}

/** Which size or colour, and how many. Enter adds it. */
export default function SizePickerPanel({ product, search, onAdd, ...overlay }: SizePickerPanelProps) {
  const [sizeId, setSizeId] = useState(() => bestSize(product, search)._id);
  const [typed, setTyped] = useState('1');
  const size = product.sizes.find((entry) => entry._id === sizeId) ?? product.sizes[0]!;
  const parts = allowsDecimals(product.unit);
  const parsed = qtyField.safeParse(typed);
  const qty = parsed.success ? parsed.data : 0;
  const whole = parts || Number.isInteger(qty);
  const unit = UNITS.find((entry) => entry.value === product.unit)?.label.toLowerCase() ?? 'piece';

  const add = () => {
    if (!qty || !whole) return;
    onAdd(cartItemOf(product, size, qty));
    overlay.close();
  };

  return (
    <Modal {...overlay} title={product.name}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          // It opens over the bill's own form, which must not be sent with it.
          event.preventDefault();
          event.stopPropagation();
          add();
        }}
      >
        {product.sizes.length > 1 && (
          <section>
            <h3 className="mb-1 text-sm font-semibold text-ink">Size or colour</h3>
            <Chips name="size" label="Size or colour" wrap options={product.sizes.map((entry) => ({ value: entry._id, label: `${entry.name} · ${formatRate(entry.price)}` }))} value={size._id} onChange={setSizeId} />
          </section>
        )}
        <div>
          <Input
            label={parts ? `How much (${unit})` : 'How many'}
            inputMode={parts ? 'decimal' : 'numeric'}
            autoFocus
            value={typed}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setTyped(event.target.value)}
            error={typed && !parsed.success ? 'Enter a number' : !whole ? 'This is sold whole' : undefined}
          />
          <p className="mt-1.5 text-sm text-muted">
            {formatRate(size.price)} for one {unit}
            {!product.newItem && ` · ${formatQty(size.stock, product.unit)} in stock`}
          </p>
        </div>
        <Button type="submit" size="lg" disabled={!qty || !whole}>
          {`Add · ${formatRs(lineTotal({ price: size.price, qty }))}`}
        </Button>
      </form>
    </Modal>
  );
}
