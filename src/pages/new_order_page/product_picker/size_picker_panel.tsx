import { useState } from 'react';
import lineTotal from '@shared/quantity';
import UNITS, { allowsDecimals } from '@shared/units';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import type MenuSize from '../../../types/menu_size';
import type OverlayProps from '../../../types/overlay_props';
import Button from '../../../ui/button';
import Chips from '../../../ui/chips';
import Input from '../../../ui/input';
import Modal from '../../../ui/modal';
import cartItemOf from '../../../utils/cart_item_of';
import { coloursOf, hasColours } from '../../../utils/colours';
import { bestSize } from '../../../utils/find_products';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import formatRs from '../../../utils/format_rs';
import priceRange from '../../../utils/price_range';
import qtyField from '../../../utils/qty_field';

interface SizePickerPanelProps extends OverlayProps {
  product: MenuItem;
  /** The colour that was searched for, picked already. */
  colour?: string;
  /** The size that was tapped, picked already. */
  sizeId?: string;
  /** What was typed: the size it names is picked already. */
  search: string;
  onAdd: (item: CartItem) => void;
}

/** So many colours get a search box. */
const LONG = 8;

/** Which size or colour, and how many. Enter adds it. A colour is never guessed: it is searched for or tapped. */
export default function SizePickerPanel({ product, colour: searched, sizeId: tapped, search, onAdd, ...overlay }: SizePickerPanelProps) {
  const inColours = hasColours(product);
  const colours = inColours ? coloursOf(product) : [];
  const first = product.sizes.find((entry) => entry._id === tapped) ?? bestSize(product, search);
  const [colourKey, setColourKey] = useState(searched ?? '');
  const [pack, setPack] = useState(first.pack ?? '');
  const [filter, setFilter] = useState('');
  /** A long list is out of the way once a colour is picked. */
  const [choosing, setChoosing] = useState(!searched);
  const colour = colours.find((entry) => entry.key === colourKey);
  const packs = [...new Set((colour?.sizes ?? product.sizes).map((entry) => entry.pack ?? ''))];
  const inPack = (entry: MenuSize) => (entry.pack ?? '') === pack;
  const [sizeId, setSizeId] = useState(first._id);
  const [typed, setTyped] = useState('1');
  const picked = inColours ? (colour?.sizes.find(inPack) ?? colour?.sizes[0]) : (product.sizes.find((entry) => entry._id === sizeId) ?? product.sizes[0]);
  const long = colours.length > LONG;
  const folded = long && !choosing && colour;
  const shown = folded ? [colour] : colours.filter((entry) => entry.key === colourKey || entry.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const pick = (key: string) => {
    setColourKey(key);
    setChoosing(false);
    setFilter('');
  };
  const parts = allowsDecimals(product.unit);
  const parsed = qtyField.safeParse(typed);
  const qty = parsed.success ? parsed.data : 0;
  const whole = parts || Number.isInteger(qty);
  const unit = UNITS.find((entry) => entry.value === product.unit)?.label.toLowerCase() ?? 'piece';

  const add = () => {
    if (!picked || !qty || !whole) return;
    onAdd(cartItemOf(product, picked, qty));
    overlay.close();
  };

  return (
    <Modal {...overlay} title={product.brand && inColours ? `${product.name} · ${product.brand}` : product.name}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          // It opens over the bill's own form, which must not be sent with it.
          event.preventDefault();
          event.stopPropagation();
          add();
        }}
      >
        {inColours && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-ink">Colour or code</h3>
            {long && !folded && (
              <Input
                type="search"
                aria-label="Search colours"
                placeholder="Code or colour"
                autoFocus
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  // Enter picks the only one left, or the exact code.
                  event.preventDefault();
                  const typed = filter.trim().toLowerCase();
                  const fits = colours.filter((entry) => entry.name.toLowerCase().includes(typed));
                  const found = colours.find((entry) => typed && entry.code.toLowerCase() === typed) ?? (fits.length === 1 ? fits[0] : undefined);
                  if (found) pick(found.key);
                }}
              />
            )}
            <div className="flex max-h-44 flex-wrap items-center gap-2 overflow-y-auto p-0.5">
              <Chips name="colour" label="Colour or code" wrap options={shown.map((entry) => ({ value: entry.key, label: entry.name }))} value={colourKey} onChange={pick} />
              {folded && <Button type="button" variant="ghost" size="sm" onClick={() => setChoosing(true)}>Change</Button>}
              {!shown.length && <p className="text-sm text-muted">No colour or code like that.</p>}
            </div>
          </section>
        )}
        {inColours && packs.length > 1 && (
          <section>
            <h3 className="mb-1 text-sm font-semibold text-ink">Size</h3>
            <Chips name="pack" label="Size" wrap options={packs.map((name) => ({ value: name, label: `${name} · ${priceRange((colour?.sizes ?? product.sizes).filter((entry) => (entry.pack ?? '') === name))}` }))} value={pack} onChange={setPack} />
          </section>
        )}
        {!inColours && picked && product.sizes.length > 1 && (
          <section>
            <h3 className="mb-1 text-sm font-semibold text-ink">Size or colour</h3>
            <Chips name="size" label="Size or colour" wrap options={product.sizes.map((entry) => ({ value: entry._id, label: `${entry.name} · ${formatRate(entry.price)}` }))} value={picked._id} onChange={setSizeId} />
          </section>
        )}
        <div>
          <Input
            label={parts ? `How much (${unit})` : 'How many'}
            inputMode={parts ? 'decimal' : 'numeric'}
            autoFocus={!inColours || Boolean(searched) || !long}
            value={typed}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setTyped(event.target.value)}
            error={typed && !parsed.success ? 'Enter a number' : !whole ? 'This is sold whole' : undefined}
          />
          <p className="mt-1.5 text-sm text-muted">
            {picked ? `${formatRate(picked.price)} for one ${unit}${product.newItem ? '' : ` · ${formatQty(picked.stock, product.unit)} in stock`}` : 'Pick a colour to see its price and stock.'}
          </p>
        </div>
        <Button type="submit" size="lg" disabled={!picked || !qty || !whole}>
          {picked ? `Add · ${formatRs(lineTotal({ price: picked.price, qty }))}` : 'Pick a colour'}
        </Button>
      </form>
    </Modal>
  );
}
