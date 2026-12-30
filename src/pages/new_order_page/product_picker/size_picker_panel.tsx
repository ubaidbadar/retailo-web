import { useState } from 'react';
import lineTotal from '@shared/quantity';
import UNITS, { allowsDecimals } from '@shared/units';
import type CartItem from '../../../types/cart_item';
import type MenuItem from '../../../types/menu_item';
import type OverlayProps from '../../../types/overlay_props';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import Swatch from '../../../ui/swatch';
import Modal from '../../../ui/modal';
import colourShade from '../../../utils/colour_shade';
import cartItemOf from '../../../utils/cart_item_of';
import { coloursOf, hasColours } from '../../../utils/colours';
import { bestSize } from '../../../utils/find_products';
import formatQty from '../../../utils/format_qty';
import formatRate from '../../../utils/format_rate';
import formatRs from '../../../utils/format_rs';
import packParts from '../../../utils/pack_parts';
import qtyField from '../../../utils/qty_field';
import SizeButton from './size_button';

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
  const [filter, setFilter] = useState('');
  /** First the colour, alone; then its size and how many. */
  const [choosing, setChoosing] = useState(inColours && !searched);
  const colour = colours.find((entry) => entry.key === colourKey);
  const shade = colour && colourShade(colour.name);
  const options = inColours ? (colour?.sizes ?? []) : product.sizes;
  const [sizeId, setSizeId] = useState(first._id);
  const [typed, setTyped] = useState('1');
  const picked = options.find((entry) => entry._id === sizeId) ?? options[0];
  const long = colours.length > LONG;
  const shown = colours.filter((entry) => entry.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const pick = (key: string) => {
    // Another colour keeps the size that was picked.
    const pack = product.sizes.find((entry) => entry._id === sizeId)?.pack;
    const sizes = colours.find((entry) => entry.key === key)!.sizes;
    setSizeId((sizes.find((entry) => entry.pack === pack) ?? sizes[0]!)._id);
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
        {choosing && inColours ? (
          <>
            {long && (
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
                  const found = colours.find((entry) => typed && entry.code.toLowerCase() === typed) ?? (shown.length === 1 ? shown[0] : undefined);
                  if (found) pick(found.key);
                }}
              />
            )}
            {/* As high as a full list from the start, so the window does not jump while typing. */}
            <ul aria-label="Colours" className={`-mx-5 divide-y divide-border overflow-y-auto sm:-mx-6 ${long ? 'h-[55dvh] border-t border-border sm:h-96' : '-mt-5'}`}>
              {shown.map((entry) => {
                const stock = entry.sizes.filter((size) => size.stock > 0).map((size) => [size.pack && packParts(size.pack).name, formatQty(size.stock)].filter(Boolean).join(' ')).join(' · ');
                return (
                  <li key={entry.key}>
                    <button type="button" onClick={() => pick(entry.key)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-5 py-2 text-start -outline-offset-2 hover:bg-sunken sm:px-6">
                      <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-ink"><Swatch name={entry.name} className="size-6" /><bdi className="truncate">{entry.name}</bdi></span>
                      <span className="shrink-0 text-xs tabular-nums text-muted">{stock}</span>
                    </button>
                  </li>
                );
              })}
              {!shown.length && <li className="px-5 py-4 text-sm text-muted sm:px-6">No colour or code like that.</li>}
            </ul>
          </>
        ) : (
          <>
            {colour && (
              <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-sunken py-1.5 ps-3 pe-1.5 text-ink" style={shade}>
                <span className="min-w-0 truncate font-semibold"><bdi>{colour.name}</bdi></span>
                {colours.length > 1 && <Button type="button" variant="ghost" size="sm" className="text-inherit! underline hover:bg-ink/10!" onClick={() => setChoosing(true)}>Change</Button>}
              </div>
            )}
            {options.length > 1 && (
              <div role="group" aria-label="Size" className="grid max-h-72 grid-cols-[repeat(auto-fit,minmax(4.75rem,1fr))] gap-2 overflow-y-auto p-0.5">
                {options.map((size) => <SizeButton key={size._id} product={product} colour={colour} size={size} title={colour?.name ?? product.name} picked={size._id === picked!._id} onClick={() => setSizeId(size._id)} />)}
              </div>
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
          {options.length === 1 && picked && !product.newItem && <p className="mt-1.5 text-sm text-muted">{formatRate(picked.price)} for one {unit} · {formatQty(picked.stock, product.unit)} in stock</p>}
        </div>
        <Button type="submit" size="lg" disabled={!picked || !qty || !whole}>
          Add{picked && ` · ${formatRs(lineTotal({ price: picked.price, qty }))}`}
        </Button>
          </>
        )}
      </form>
    </Modal>
  );
}
